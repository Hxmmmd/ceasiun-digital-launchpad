import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { RATE_LIMITS, checkRateLimit, rateLimitResponse } from '@wacrm/lib/rate-limit'
import { getSocialCommentSyncStatus, SocialCommentSyncError, syncRecentSocialComments } from '@wacrm/lib/meta/sync-social-comments'

export const maxDuration = 60

export async function GET(request: Request) {
  try {
    const { accountId } = await requireRole('admin')
    const connectionId = new URL(request.url).searchParams.get('connection_id')
    if (!connectionId || !/^[0-9a-f-]{36}$/i.test(connectionId)) {
      return NextResponse.json({ error: 'Select a connected Instagram or Facebook Page account.' }, { status: 400 })
    }
    const status = await getSocialCommentSyncStatus(accountId, connectionId)
    return NextResponse.json({ sync: status }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}

export async function POST(request: Request) {
  try {
    const { accountId } = await requireRole('admin')
    const body = await request.json().catch(() => null) as { connection_id?: unknown } | null
    if (!body || typeof body.connection_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.connection_id)) {
      return NextResponse.json({ error: 'Select a connected Instagram or Facebook Page account.' }, { status: 400 })
    }
    const limit = checkRateLimit(`comment-sync:${accountId}:${body.connection_id}`, RATE_LIMITS.commentSync)
    if (!limit.success) return rateLimitResponse(limit)

    const sync = await syncRecentSocialComments({ accountId, connectionId: body.connection_id })
    return NextResponse.json({ sync }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    if (error instanceof SocialCommentSyncError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    return toErrorResponse(error)
  }
}
