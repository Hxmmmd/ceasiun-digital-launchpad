import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'
import { MetaOwnershipRefreshError, refreshMessengerConversationOwnership } from '@wacrm/lib/meta/refresh-conversation-ownership'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId } = await requireRole('agent')
    const { id } = await params
    if (!UUID.test(id)) return NextResponse.json({ error: 'Invalid conversation.' }, { status: 400 })
    const limit = checkRateLimit(`meta-ownership:${accountId}:${id}`, RATE_LIMITS.metaOwnership)
    if (!limit.success) return rateLimitResponse(limit)
    const result = await refreshMessengerConversationOwnership({ accountId, conversationId: id })
    return NextResponse.json(result, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    if (error instanceof MetaOwnershipRefreshError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    return toErrorResponse(error)
  }
}
