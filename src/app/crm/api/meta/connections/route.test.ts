import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  connectionWhere: null as Record<string, unknown> | null,
  eventWhere: null as Record<string, unknown> | null,
  rows: [] as Array<Record<string, unknown>>,
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmChannelConnection: {
      findMany: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.connectionWhere = args.where
        return h.rows
      }),
    },
    wacrmWhatsappConfig: { findUnique: vi.fn(async () => null) },
    wacrmMetaAppConfig: { findUnique: vi.fn(async () => null) },
    wacrmMetaWebhookEvent: {
      groupBy: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.eventWhere = args.where
        return [
          {
            connectionId: 'connection-1', status: 'pending', _count: { _all: 3 },
            _min: { receivedAt: new Date('2026-11-22T10:00:00.000Z'), processingStartedAt: null },
          },
          {
            connectionId: 'connection-1', status: 'processing', _count: { _all: 1 },
            _min: { receivedAt: new Date('2026-11-22T10:10:00.000Z'), processingStartedAt: new Date('2026-11-22T10:11:00.000Z') },
          },
          {
            connectionId: 'connection-1', status: 'failed', _count: { _all: 2 },
            _min: { receivedAt: new Date('2026-11-22T09:00:00.000Z'), processingStartedAt: null },
          },
        ]
      }),
    },
  },
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: 'account-1' })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))

import { GET } from './route'

describe('Meta connection health route', () => {
  beforeEach(() => {
    h.connectionWhere = null
    h.eventWhere = null
    h.rows = [{
      id: 'connection-1', accountId: 'account-1', channel: 'instagram', platformAccountId: '123456789',
      displayName: 'Business account', grantedPermissions: [], status: 'connected', tokenExpiresAt: null,
      connectedAt: new Date('2026-11-22T08:00:00.000Z'), lastHealthCheckAt: null, lastWebhookAt: null,
      connectionMetadata: {}, updatedAt: new Date('2026-11-22T08:00:00.000Z'),
      webhookEvents: [],
    }]
  })

  it('returns account-connection webhook queue counts without event payloads', async () => {
    const response = await GET()
    const payload = await response.json()
    const instagram = payload.channels.find((channel: { channel: string }) => channel.channel === 'instagram')

    expect(response.status).toBe(200)
    expect(h.connectionWhere).toMatchObject({ accountId: 'account-1', channel: { in: ['instagram', 'messenger'] } })
    expect(h.eventWhere).toEqual({ connectionId: { in: ['connection-1'] } })
    expect(instagram.connections[0].webhookHealth).toEqual({
      pending: 3,
      processing: 1,
      failed: 2,
      oldestPendingAt: '2026-11-22T10:00:00.000Z',
      oldestProcessingAt: '2026-11-22T10:11:00.000Z',
    })
    expect(JSON.stringify(payload)).not.toContain('encryptedPayload')
  })

  it('does not query events when no social accounts are connected', async () => {
    h.rows = []
    const response = await GET()
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload.channels.every((channel: { connections: unknown[] }) => channel.connections.length === 0)).toBe(true)
    expect(h.eventWhere).toBeNull()
  })
})
