import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'
import {
  performSocialCommentAction,
  SocialCommentActionError,
  type SocialCommentAction,
} from '@wacrm/lib/meta/comment-actions'

const ACTIONS = new Set<SocialCommentAction>(['reply', 'private_reply', 'hide', 'unhide', 'delete', 'resolve', 'disable_comments', 'enable_comments'])

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const body = await request.json().catch(() => null)
    const action = body?.action as SocialCommentAction
    if (!ACTIONS.has(action)) {
      return NextResponse.json({ error: 'Unsupported comment action.' }, { status: 400 })
    }
    const { accountId, userId } = await requireRole(
      action === 'disable_comments' || action === 'enable_comments' ? 'admin' : 'agent',
    )
    const limit = checkRateLimit(`meta-comment:${userId}`, RATE_LIMITS.send)
    if (!limit.success) return rateLimitResponse(limit)
    if (action === 'private_reply') {
      const privateReplyLimit = checkRateLimit(`meta-private-reply:${accountId}`, RATE_LIMITS.privateReply)
      if (!privateReplyLimit.success) return rateLimitResponse(privateReplyLimit)
    }
    const result = await performSocialCommentAction({
      accountId,
      userId,
      commentId: (await params).id,
      clientActionId: typeof body?.client_action_id === 'string' ? body.client_action_id : '',
      action,
      text: typeof body?.text === 'string' ? body.text : undefined,
    })
    return NextResponse.json({
      success: true,
      status: result.action.status,
      duplicate: result.duplicate,
    }, { status: result.deliveryPending ? 202 : 200 })
  } catch (error) {
    if (error instanceof SocialCommentActionError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    return toErrorResponse(error)
  }
}
