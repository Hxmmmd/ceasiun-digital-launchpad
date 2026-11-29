import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'
import { InstagramMentionActionError, replyToInstagramMention } from '@wacrm/lib/meta/instagram-mention-actions'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId, userId } = await requireRole('agent')
    const { id } = await params
    if (!UUID.test(id)) return NextResponse.json({ error: 'Invalid mention.' }, { status: 400 })
    const limit = checkRateLimit(`instagram-mention-reply:${accountId}:${userId}`, RATE_LIMITS.send)
    if (!limit.success) return rateLimitResponse(limit)
    const body = await request.json().catch(() => null) as { text?: unknown } | null
    if (typeof body?.text !== 'string') return NextResponse.json({ error: 'A reply is required.' }, { status: 400 })
    const result = await replyToInstagramMention({ accountId, mentionId: id, text: body.text })
    return NextResponse.json(result, { status: result.deliveryPending ? 202 : 200, headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    if (error instanceof InstagramMentionActionError) return NextResponse.json({ error: error.message }, { status: error.status })
    return toErrorResponse(error)
  }
}
