import { NextResponse } from 'next/server'
import { createWacrmTeamClient, WacrmTeamIdentityError } from '@/lib/wacrm-team-identity.server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { supabaseAdmin } from '@wacrm/lib/automations/admin-client'
import { getTemplate } from '@wacrm/lib/automations/templates'
import { replaceStepsInTransaction, type BuilderStepInput } from '@wacrm/lib/automations/steps-tree'
import {
  validateStepsForActivation,
  validateTriggerForActivation,
} from '@wacrm/lib/automations/validate'
import { getT } from '@wacrm/lib/i18n/translate'
import { prisma } from '@/lib/prisma'
import { captureAutomationVersionInTransaction } from '@wacrm/lib/automations/versions'
import type { Prisma } from '../../../../../../generated/prisma/client'

const t = getT('Api')

export async function GET() {
  try {
    const { supabase, identity } = await createWacrmTeamClient()
    const { data, error } = await supabase
      .from('automations')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const automations = data ?? []
    const automationIds: string[] = automations.map((automation: { id: string }) => automation.id)
    const since = new Date()
    since.setDate(since.getDate() - 30)
    const groupedLogs = automationIds.length > 0
      ? await prisma.wacrmAutomationLogs.groupBy({
          by: ['automationId', 'status'],
          where: {
            accountId: identity.accountId,
            automationId: { in: automationIds },
            createdAt: { gte: since },
          },
          _count: { _all: true },
        })
      : []

    const outcomesByAutomation = new Map<string, Record<string, number>>()
    for (const row of groupedLogs) {
      const outcomes = outcomesByAutomation.get(row.automationId) ?? {}
      outcomes[row.status] = row._count._all
      outcomesByAutomation.set(row.automationId, outcomes)
    }

    const performance: {
      automationId: string
      total: number
      successful: number
      partial: number
      failed: number
      other: number
      successRatePercent: number | null
    }[] = automations.map((automation: { id: string }) => {
      const outcomes = outcomesByAutomation.get(automation.id) ?? {}
      const total = Object.values(outcomes).reduce((sum, count) => sum + count, 0)
      const successful = outcomes.success ?? 0
      return {
        automationId: automation.id,
        total,
        successful,
        partial: outcomes.partial ?? 0,
        failed: outcomes.failed ?? 0,
        other: total - successful - (outcomes.partial ?? 0) - (outcomes.failed ?? 0),
        successRatePercent: total > 0 ? Math.round((successful / total) * 100) : null,
      }
    })
    const summary = performance.reduce((total, automation) => ({
      total: total.total + automation.total,
      successful: total.successful + automation.successful,
      partial: total.partial + automation.partial,
      failed: total.failed + automation.failed,
      other: total.other + automation.other,
    }), { total: 0, successful: 0, partial: 0, failed: 0, other: 0 })

    return NextResponse.json({
      automations,
      analytics: {
        rangeDays: 30,
        ...summary,
        successRatePercent: summary.total > 0
          ? Math.round((summary.successful / summary.total) * 100)
          : null,
        automations: performance,
      },
    })
  } catch (error) {
    if (error instanceof WacrmTeamIdentityError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    throw error
  }
}

export async function POST(request: Request) {
  // Creating an automation is a write — the RLS automations_insert policy
  // requires `agent`, but this route inserts via the service-role client
  // which bypasses RLS, so the role must be enforced here.
  try {
    await requireRole('agent')
  } catch (err) {
    return toErrorResponse(err)
  }

  let teamClient
  try {
    teamClient = await createWacrmTeamClient()
  } catch (error) {
    if (error instanceof WacrmTeamIdentityError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    throw error
  }
  const { accountId } = teamClient.identity
  const user = teamClient.user

  const body = await request.json().catch(() => null)
  if (!body) return NextResponse.json({ error: t('common.invalidJson') }, { status: 400 })

  const { name, description, trigger_type, trigger_config, is_active, steps, template } = body

  let effectiveSteps: BuilderStepInput[] | undefined = steps
  let effectiveName = name
  let effectiveDescription = description
  let effectiveTriggerType = trigger_type
  let effectiveTriggerConfig = trigger_config

  if (template && (!steps || steps.length === 0)) {
    const tpl = getTemplate(template)
    if (tpl) {
      effectiveName = effectiveName ?? tpl.name
      effectiveDescription = effectiveDescription ?? tpl.description
      effectiveTriggerType = effectiveTriggerType ?? tpl.trigger_type
      effectiveTriggerConfig = effectiveTriggerConfig ?? tpl.trigger_config
      effectiveSteps = tpl.steps as unknown as BuilderStepInput[]
    }
  }

  if (!effectiveName || !effectiveTriggerType) {
    return NextResponse.json(
      { error: t('automations.nameTriggerRequired') },
      { status: 400 },
    )
  }

  // Block activation of a clearly broken automation up-front instead of
  // letting every trigger silently produce a failed log row. Drafts
  // (is_active=false) are allowed to be incomplete so users can save
  // progress mid-build.
  if (is_active) {
    const issues = [
      ...validateTriggerForActivation(effectiveTriggerType, effectiveTriggerConfig ?? {}),
      ...validateStepsForActivation(
        (effectiveSteps ?? []) as unknown as { step_type: string; step_config: Record<string, unknown> }[],
        Array.isArray((effectiveTriggerConfig as Record<string, unknown> | undefined)?.channels)
          ? (effectiveTriggerConfig as Record<string, unknown>).channels as string[]
          : ['whatsapp'],
        effectiveTriggerType,
      ),
    ]
    if (issues.length > 0) {
      return NextResponse.json(
        { error: t('automations.invalidActivateConfig'), issues },
        { status: 400 },
      )
    }
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const automation = await tx.wacrmAutomations.create({
        data: {
          userId: user.id,
          accountId,
          name: effectiveName,
          description: (effectiveDescription ?? null) as string | null,
          triggerType: effectiveTriggerType,
          triggerConfig: (effectiveTriggerConfig ?? {}) as Prisma.InputJsonValue,
          isActive: !!is_active,
        },
      })
      await replaceStepsInTransaction(tx, automation.id, (effectiveSteps ?? []) as BuilderStepInput[])
      const version = await captureAutomationVersionInTransaction(tx, {
        accountId,
        automationId: automation.id,
        actorUserId: user.id,
        changeType: 'initial',
      })
      return { automation, version }
    })
    const { automation } = result
    return NextResponse.json({
      automation: {
        id: automation.id,
        user_id: automation.userId,
        account_id: automation.accountId,
        name: automation.name,
        description: automation.description,
        trigger_type: automation.triggerType,
        trigger_config: automation.triggerConfig,
        is_active: automation.isActive,
        execution_count: automation.executionCount,
        last_executed_at: automation.lastExecutedAt,
        created_at: automation.createdAt,
        updated_at: automation.updatedAt,
      },
      version: result.version,
    }, { status: 201 })
  } catch (err) {
    const message = err instanceof Error ? err.message : t('common.insertFailed')
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
