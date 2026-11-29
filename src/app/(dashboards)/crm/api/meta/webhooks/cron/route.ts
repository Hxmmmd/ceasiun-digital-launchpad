import { timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import { drainSocialCommentWebhookEvents } from '@wacrm/lib/meta/process-social-comments'
import { drainSocialMessageWebhookEvents } from '@wacrm/lib/meta/process-social-messages'
import { recoverStaleSocialCommentActions } from '@wacrm/lib/meta/comment-actions'
import { drainSocialCommentSyncJobs } from '@wacrm/lib/meta/sync-social-comments'
import { recoverStaleInstagramMentionReplies } from '@wacrm/lib/meta/instagram-mention-actions'
import { refreshInstagramAccessTokens } from '@wacrm/lib/meta/refresh-instagram-tokens'

export const maxDuration = 60

export async function GET(request: Request) {
  const expected = process.env.AUTOMATION_CRON_SECRET
  if (!expected) {
    return NextResponse.json({ error: 'Webhook processing cron is not configured.' }, { status: 503 })
  }
  const supplied = request.headers.get('x-cron-secret') ?? ''
  const suppliedBytes = Buffer.from(supplied)
  const expectedBytes = Buffer.from(expected)
  if (suppliedBytes.length !== expectedBytes.length || !timingSafeEqual(suppliedBytes, expectedBytes)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 })
  }

  try {
    const [comments, messages, recoveredActions, commentSync, recoveredMentions, instagramTokens] = await Promise.all([
      drainSocialCommentWebhookEvents(),
      drainSocialMessageWebhookEvents(),
      recoverStaleSocialCommentActions(),
      drainSocialCommentSyncJobs(),
      recoverStaleInstagramMentionReplies(),
      refreshInstagramAccessTokens(),
    ])
    return NextResponse.json({ comments, messages, recoveredActions, commentSync, recoveredMentions, instagramTokens }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    console.error('[meta-webhook-cron] Failed to drain the social comment queue.')
    return NextResponse.json({ error: 'Webhook event drain failed.' }, { status: 500 })
  }
}
