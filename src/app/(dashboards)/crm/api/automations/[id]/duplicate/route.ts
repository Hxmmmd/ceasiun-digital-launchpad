import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { getT } from '@wacrm/lib/i18n/translate'
import { prisma } from '@/lib/prisma'
import { captureAutomationVersionInTransaction } from '@wacrm/lib/automations/versions'
import type { Prisma } from '../../../../../../../../generated/prisma/client'

const t = getT('Api')

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  // Duplicating creates a new automation row — a write. Enforce `agent`
  // (the service-role client below bypasses the agent-gated
  // automations_insert RLS).
  let accountId: string
  let userId: string
  try {
    const ctx = await requireRole('agent')
    accountId = ctx.accountId
    userId = ctx.userId
  } catch (err) {
    return toErrorResponse(err)
  }

  // Match on `account_id`, not `user_id` — see the tenancy note in the
  // sibling [id]/route.ts (GHSA-xvrq-88hg-44q6). `user_id` records the
  // author and survives removal from the account, so scoping the source
  // row by it let an ex-member clone an automation straight back into
  // the account they no longer belong to.
  try {
    const result = await prisma.$transaction(async (tx) => {
      const original = await tx.wacrmAutomations.findFirst({
        where: { id, accountId },
      })
      if (!original) return null

      const copy = await tx.wacrmAutomations.create({
        data: {
          userId,
          accountId,
          name: t('automations.copyName', { name: original.name }),
          description: original.description,
          triggerType: original.triggerType,
          triggerConfig: original.triggerConfig as Prisma.InputJsonValue,
          isActive: false,
        },
      })

      const steps = await tx.wacrmAutomationSteps.findMany({
        where: { automationId: original.id },
        orderBy: [{ parentStepId: 'asc' }, { position: 'asc' }, { id: 'asc' }],
        select: { id: true, parentStepId: true, branch: true, stepType: true, stepConfig: true, position: true },
      })
      if (steps.length > 0) {
        const idMap = new Map(steps.map((step) => [step.id, crypto.randomUUID()]))
        await tx.wacrmAutomationSteps.createMany({
          data: steps.map((step) => ({
            id: idMap.get(step.id)!,
            automationId: copy.id,
            parentStepId: step.parentStepId ? idMap.get(step.parentStepId) ?? null : null,
            branch: step.branch,
            stepType: step.stepType,
            stepConfig: step.stepConfig as Prisma.InputJsonValue,
            position: step.position,
          })),
        })
      }

      const version = await captureAutomationVersionInTransaction(tx, {
        accountId,
        automationId: copy.id,
        actorUserId: userId,
        changeType: 'initial',
      })
      return { automation: copy, version }
    })
    if (!result) return NextResponse.json({ error: t('common.notFound') }, { status: 404 })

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
    const message = err instanceof Error ? err.message : t('automations.copyFailed')
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
