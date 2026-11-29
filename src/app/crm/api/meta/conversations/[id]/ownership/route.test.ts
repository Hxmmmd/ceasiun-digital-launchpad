import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ refresh: vi.fn(async () => ({ supported: true, status: 'owned', checkedAt: '2026-11-21T12:00:00.000Z' })) }))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: 'account-1' })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))
vi.mock('@wacrm/lib/rate-limit', () => ({
  RATE_LIMITS: { metaOwnership: { limit: 3, windowMs: 60_000 } },
  checkRateLimit: vi.fn(() => ({ success: true, remaining: 2, reset: Date.now() + 60_000, limit: 3 })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'limited' }, { status: 429 })),
}))
vi.mock('@wacrm/lib/meta/refresh-conversation-ownership', () => ({
  MetaOwnershipRefreshError: class extends Error { status = 404 },
  refreshMessengerConversationOwnership: h.refresh,
}))

import { POST } from './route'

describe('POST conversation ownership refresh route', () => {
  beforeEach(() => h.refresh.mockClear())

  it('refreshes a thread only within the authenticated workspace', async () => {
    const response = await POST(new Request('https://example.test', { method: 'POST' }), {
      params: Promise.resolve({ id: '22222222-2222-4222-8222-222222222222' }),
    })
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ supported: true, status: 'owned' })
    expect(h.refresh).toHaveBeenCalledWith({ accountId: 'account-1', conversationId: '22222222-2222-4222-8222-222222222222' })
  })

  it('rejects invalid conversation IDs before reaching the Meta refresh', async () => {
    const response = await POST(new Request('https://example.test', { method: 'POST' }), {
      params: Promise.resolve({ id: 'not-a-uuid' }),
    })
    expect(response.status).toBe(400)
    expect(h.refresh).not.toHaveBeenCalled()
  })
})
