import { NextResponse } from 'next/server'
import { Prisma } from '../../../../../../../../generated/prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'
import { getT } from '@wacrm/lib/i18n/translate'

const t = getT('Api')

type Params = { params: Promise<{ conversationId: string }> }

/**
 * POST /api/ai/autoreply/[conversationId]  (agent+)
 *
 * Toggle the AI auto-reply bot for one conversation from the inbox — the
 * "Take over" / "Resume AI" banner.
 *
 * Body: { paused: boolean, assign_to_me?: boolean }
 *   - paused: true  → pause the bot here (a human is taking over). When
 *                     `assign_to_me` is set, also assign the thread to the
 *                     caller (the usual "Take over" flow). Assignment
 *                     fires the `on_conversation_assigned` trigger.
 *   - paused: false → hand the thread back to the bot: clear the pause,
 *                     reset the per-conversation reply count so it gets
 *                     fresh slots, and clear the handoff note. If the
 *                     caller currently owns the thread, unassign it too so
 *                     the bot isn't blocked by the "human owns this" gate.
 *
 * The conversation lookup and activity note use the RLS-scoped SSR client.
 * Conversation changes use the same account boundary in Prisma so actor
 * context and the assignment event are recorded in one transaction.
 */
export async function POST(request: Request, { params }: Params) {
  try {
    const { supabase, accountId, userId } = await requireRole('agent')

    // Reuse the send bucket: this is a cheap per-user inbox action and
    // toggling it in a tight loop has no legitimate use.
    const limit = checkRateLimit(`ai-takeover:${userId}`, RATE_LIMITS.send)
    if (!limit.success) return rateLimitResponse(limit)

    const { conversationId } = await params
    const body = await request.json().catch(() => null)
    if (!body || typeof body.paused !== 'boolean') {
      return NextResponse.json(
        { error: t('ai.pausedRequired') },
        { status: 400 },
      )
    }
    const paused = body.paused as boolean
    const assignToMe = body.assign_to_me === true

    // Confirm the conversation is in the caller's account before writing.
    const { data: conv, error: convErr } = await supabase
      .from('conversations')
      .select('id, contact_id')
      .eq('id', conversationId)
      .eq('account_id', accountId)
      .maybeSingle()
    if (convErr) {
      console.error('[ai/autoreply] conversation lookup error:', convErr)
      return NextResponse.json(
        { error: t('common.failedToLoadConversation') },
        { status: 500 },
      )
    }
    if (!conv) {
      return NextResponse.json({ error: t('common.conversationNotFound') }, { status: 404 })
    }

    const update: Record<string, unknown> = { aiAutoreplyDisabled: paused, updatedAt: new Date() }

    if (paused) {
      if (assignToMe) {
        update.assignedAgentId = userId
        update.assignedTeamId = null
      }
    } else {
      // Resuming hands the thread *back to the bot*. Clear the pause and
      // the handoff note, and — crucially — release ANY assignment, not
      // just the caller's own: the auto-reply eligibility gate stands
      // down whenever a human is assigned, so leaving a stale assignee
      // (e.g. the agent a prior handoff routed to) would silently keep
      // the bot muted and make "Resume AI" a no-op. This is the explicit
      // choice to let the bot own the thread again.
      update.assignedAgentId = null
      update.assignedTeamId = null
      // Give the bot a fresh reply budget on this thread. This is a
      // deliberate, manual, rate-limited action (not automatable), so it
      // can't be used to bypass the per-conversation cap at scale — it's
      // a human choosing to re-engage the assistant.
      update.aiReplyCount = 0
      update.aiHandoffSummary = null
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw(Prisma.sql`SELECT set_config('app.actor_user_id', ${userId}, true)`)
      return tx.wacrmConversations.updateMany({
        where: { id: conversationId, accountId },
        data: update,
      })
    })
    if (updated.count !== 1) {
      return NextResponse.json({ error: t('common.conversationNotFound') }, { status: 404 })
    }

    const { error: noteErr } = await supabase.from('contact_notes').insert({
      contact_id: conv.contact_id,
      account_id: accountId,
      user_id: userId,
      note_text: paused
        ? 'Human takeover started; automated replies paused for this conversation.'
        : 'Human takeover ended; automated replies resumed for this conversation.',
    })
    if (noteErr) {
      console.error('[ai/autoreply] takeover activity note could not be recorded:', noteErr)
    }

    return NextResponse.json({ success: true, paused, activity_recorded: !noteErr })
  } catch (err) {
    return toErrorResponse(err)
  }
}
