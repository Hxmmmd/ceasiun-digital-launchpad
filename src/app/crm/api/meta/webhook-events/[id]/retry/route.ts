import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId, userId } = await requireRole('admin')
    const limit = checkRateLimit(`meta-webhook-retry:${userId}`, RATE_LIMITS.send)
    if (!limit.success) return rateLimitResponse(limit)

    const eventId = (await params).id
    const event = await prisma.wacrmMetaWebhookEvent.findFirst({
      where: { id: eventId, connection: { accountId } },
      select: {
        id: true,
        status: true,
        attempts: true,
        connection: { select: { status: true, tokenExpiresAt: true } },
      },
    })
    if (!event) return NextResponse.json({ error: 'Webhook event was not found.' }, { status: 404 })
    if (event.status !== 'failed') {
      return NextResponse.json({ error: 'Only failed webhook events can be retried.' }, { status: 409 })
    }
    if (event.connection.status !== 'connected' || (event.connection.tokenExpiresAt && event.connection.tokenExpiresAt <= new Date())) {
      return NextResponse.json({ error: 'Reconnect this Meta account before retrying its event.' }, { status: 409 })
    }

    const now = new Date()
    const updated = await prisma.wacrmMetaWebhookEvent.updateMany({
      where: { id: event.id, status: 'failed', attempts: event.attempts },
      data: {
        status: 'pending',
        manualRetryBaseline: event.attempts,
        manualRetryCount: { increment: 1 },
        lastManualRetryAt: now,
        lastManualRetryByUserId: userId,
        processingStartedAt: null,
        nextAttemptAt: now,
        processedAt: null,
        lastError: null,
      },
    })
    if (updated.count !== 1) {
      return NextResponse.json({ error: 'This event changed before it could be retried.' }, { status: 409 })
    }
    return NextResponse.json({ queued: true }, { status: 202, headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
