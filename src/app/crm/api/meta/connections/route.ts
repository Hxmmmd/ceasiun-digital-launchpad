import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { CHANNEL_CAPABILITIES, type CrmChannel } from '@wacrm/lib/channels/capabilities'
import { getMetaOAuthSetup } from '@wacrm/lib/meta/oauth-config'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

function tokenStatus(expiresAt: Date | null) {
  if (!expiresAt) return 'unknown'
  const remaining = expiresAt.getTime() - Date.now()
  if (remaining <= 0) return 'expired'
  if (remaining <= 7 * 24 * 60 * 60 * 1000) return 'expiring_soon'
  return 'valid'
}

export async function GET() {
  try {
    const { accountId } = await requireRole('admin')
    const [connections, whatsapp] = await Promise.all([
      prisma.wacrmChannelConnection.findMany({
        where: { accountId, channel: { in: ['instagram', 'messenger'] } },
        select: {
          id: true,
          channel: true,
          platformAccountId: true,
          displayName: true,
          grantedPermissions: true,
          status: true,
          tokenExpiresAt: true,
          connectedAt: true,
          lastHealthCheckAt: true,
          lastWebhookAt: true,
          connectionMetadata: true,
          updatedAt: true,
          webhookEvents: {
            where: { status: 'failed' },
            orderBy: { receivedAt: 'desc' },
            take: 5,
            select: {
              id: true,
              eventType: true,
              attempts: true,
              manualRetryCount: true,
              receivedAt: true,
            },
          },
        },
        orderBy: { connectedAt: 'desc' },
      }),
      prisma.wacrmWhatsappConfig.findUnique({
        where: { accountId },
        select: {
          id: true,
          phoneNumberId: true,
          wabaId: true,
          status: true,
          connectedAt: true,
          updatedAt: true,
        },
      }),
    ])
    const webhookRows = connections.length
      ? await prisma.wacrmMetaWebhookEvent.groupBy({
        by: ['connectionId', 'status'],
        where: { connectionId: { in: connections.map((connection) => connection.id) } },
        _count: { _all: true },
        _min: { receivedAt: true, processingStartedAt: true },
      })
      : []
    const webhookHealthByConnection = new Map<string, {
      pending: number
      processing: number
      failed: number
      oldestPendingAt: Date | null
      oldestProcessingAt: Date | null
    }>()
    for (const row of webhookRows) {
      const health = webhookHealthByConnection.get(row.connectionId) ?? {
        pending: 0,
        processing: 0,
        failed: 0,
        oldestPendingAt: null,
        oldestProcessingAt: null,
      }
      const count = row._count._all
      if (row.status === 'pending') {
        health.pending = count
        health.oldestPendingAt = row._min.receivedAt
      } else if (row.status === 'processing') {
        health.processing = count
        health.oldestProcessingAt = row._min.processingStartedAt
      } else if (row.status === 'failed') {
        health.failed = count
      }
      webhookHealthByConnection.set(row.connectionId, health)
    }

    const channels = await Promise.all((['whatsapp', 'instagram', 'messenger'] as const).map(async (channel) => {
      const items = channel === 'whatsapp'
        ? whatsapp ? [{
          id: whatsapp.id,
          channel,
          platformAccountId: whatsapp.phoneNumberId,
          displayName: whatsapp.phoneNumberId,
          grantedPermissions: [] as string[],
          status: whatsapp.status,
          tokenExpiresAt: null,
          connectedAt: whatsapp.connectedAt,
          lastHealthCheckAt: null,
          lastWebhookAt: null,
          updatedAt: whatsapp.updatedAt,
          connectionMetadata: { wabaId: whatsapp.wabaId },
          webhookEvents: [] as Array<{ id: string; eventType: string; attempts: number; manualRetryCount: number; receivedAt: Date }>,
        }] : []
        : connections.filter((item) => item.channel === channel)
      const capability = CHANNEL_CAPABILITIES[channel]
      return {
        channel,
        label: capability.label,
        capabilities: capability,
        setup: channel === 'whatsapp' ? null : await getMetaOAuthSetup(channel, accountId),
        connections: items.map((item) => ({
          id: item.id,
          channel: item.channel as CrmChannel,
          platformAccountId: item.platformAccountId,
          displayName: item.displayName,
          status: item.status,
          grantedPermissions: item.grantedPermissions,
          missingPermissions: item.grantedPermissions.length === 0 && channel === 'whatsapp'
            ? []
            : capability.requiredPermissions.filter((permission) => !item.grantedPermissions.includes(permission)),
          tokenStatus: tokenStatus(item.tokenExpiresAt),
          tokenExpiresAt: item.tokenExpiresAt?.toISOString() ?? null,
          connectedAt: item.connectedAt?.toISOString() ?? null,
          lastHealthCheckAt: item.lastHealthCheckAt?.toISOString() ?? null,
          lastWebhookAt: item.lastWebhookAt?.toISOString() ?? null,
          webhookHealth: channel === 'whatsapp' ? null : (() => {
            const health = webhookHealthByConnection.get(item.id)
            return {
              pending: health?.pending ?? 0,
              processing: health?.processing ?? 0,
              failed: health?.failed ?? 0,
              oldestPendingAt: health?.oldestPendingAt?.toISOString() ?? null,
              oldestProcessingAt: health?.oldestProcessingAt?.toISOString() ?? null,
            }
          })(),
          recentWebhookFailures: channel === 'whatsapp' ? [] : item.webhookEvents.map((event) => ({
            id: event.id,
            eventType: event.eventType,
            attempts: event.attempts,
            manualRetryCount: event.manualRetryCount,
            receivedAt: event.receivedAt.toISOString(),
          })),
          metadata: channel === 'instagram'
            ? { accountType: (item.connectionMetadata as Record<string, unknown>)?.accountType ?? null }
            : channel === 'messenger'
              ? { pageTasks: (item.connectionMetadata as Record<string, unknown>)?.pageTasks ?? [] }
              : item.connectionMetadata,
          updatedAt: item.updatedAt?.toISOString() ?? null,
        })),
      }
    }))
    return NextResponse.json({ channels }, {
      headers: { 'Cache-Control': 'private, no-store' },
    })
  } catch (error) {
    return toErrorResponse(error)
  }
}
