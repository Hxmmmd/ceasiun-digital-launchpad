import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  event: null as Record<string, unknown> | null,
  findWhere: null as Record<string, unknown> | null,
  updateArgs: null as Record<string, unknown> | null,
  updateCount: 1,
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmMetaWebhookEvent: {
      findFirst: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.findWhere = args.where
        return h.event
      }),
      updateMany: vi.fn(async (args: Record<string, unknown>) => {
        h.updateArgs = args
        return { count: h.updateCount }
      }),
    },
  },
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: 'account-1', userId: 'admin-1' })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))

vi.mock('@wacrm/lib/rate-limit', () => ({
  checkRateLimit: vi.fn(() => ({ success: true })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'rate limited' }, { status: 429 })),
  RATE_LIMITS: { send: { limit: 10, windowMs: 60_000 } },
}))

import { POST } from './route'

describe('manual Meta webhook retry route', () => {
  beforeEach(() => {
    h.event = { id: 'event-1', status: 'failed', attempts: 8, connection: { status: 'connected', tokenExpiresAt: null } }
    h.findWhere = null
    h.updateArgs = null
    h.updateCount = 1
  })

  it('requeues only a failed event from the current admin account and preserves attempts', async () => {
    const response = await POST(new Request('https://example.test', { method: 'POST' }), { params: Promise.resolve({ id: 'event-1' }) })

    expect(response.status).toBe(202)
    expect(h.findWhere).toEqual({ id: 'event-1', connection: { accountId: 'account-1' } })
    expect(h.updateArgs).toMatchObject({
      where: { id: 'event-1', status: 'failed', attempts: 8 },
      data: {
        status: 'pending',
        manualRetryBaseline: 8,
        manualRetryCount: { increment: 1 },
        lastManualRetryByUserId: 'admin-1',
        processingStartedAt: null,
        processedAt: null,
        lastError: null,
      },
    })
  })

  it('rejects non-failed events, disconnected accounts, and concurrent state changes', async () => {
    h.event = { ...h.event, status: 'pending' }
    expect((await POST(new Request('https://example.test', { method: 'POST' }), { params: Promise.resolve({ id: 'event-1' }) })).status).toBe(409)

    h.event = { id: 'event-1', status: 'failed', attempts: 8, connection: { status: 'disconnected' } }
    expect((await POST(new Request('https://example.test', { method: 'POST' }), { params: Promise.resolve({ id: 'event-1' }) })).status).toBe(409)

    h.event = { id: 'event-1', status: 'failed', attempts: 8, connection: { status: 'connected', tokenExpiresAt: null } }
    h.updateCount = 0
    expect((await POST(new Request('https://example.test', { method: 'POST' }), { params: Promise.resolve({ id: 'event-1' }) })).status).toBe(409)
  })
})
