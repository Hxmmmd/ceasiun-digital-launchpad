import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { runAutomationsForTrigger } from '@wacrm/lib/automations/engine'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'
import type { AutomationTriggerType } from '@wacrm/types'

/**
 * Manual trigger for testing or for external integrations that want
 * to fire automations. Auth is required — we resolve the caller's
 * account_id and dispatch over the account's automations.
 */
export async function POST(request: Request) {
  // Firing automations sends outbound WhatsApp — a write action. Require
  // at least `agent`; a viewer must not be able to trigger sends.
  let accountId: string
  let userId: string
  try {
    const ctx = await requireRole('agent')
    accountId = ctx.accountId
    userId = ctx.userId
  } catch (err) {
    return toErrorResponse(err)
  }

  const limit = checkRateLimit(`automation-trigger:${userId}`, RATE_LIMITS.automationTrigger)
  if (!limit.success) return rateLimitResponse(limit)

  const body = await request.json().catch(() => null)
  if (!body?.trigger_type) {
    return NextResponse.json({ error: 'trigger_type required' }, { status: 400 })
  }
  if (body.trigger_type === 'social_comment_received' || body.trigger_type === 'social_mention_received') {
    return NextResponse.json(
      { error: 'Social comment and mention triggers are dispatched only by verified Meta webhooks.' },
      { status: 400 },
    )
  }
  if (body.context?.channel || body.context?.dispatch_key) {
    return NextResponse.json(
      { error: 'Channel and event keys are supplied only by verified inbound webhooks.' },
      { status: 400 },
    )
  }

  await runAutomationsForTrigger({
    accountId,
    triggerType: body.trigger_type as AutomationTriggerType,
    contactId: body.contact_id ?? null,
    context: body.context ?? {},
  })

  return NextResponse.json({ ok: true })
}
