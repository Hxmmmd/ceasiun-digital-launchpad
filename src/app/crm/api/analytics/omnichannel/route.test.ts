import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  load: vi.fn(async () => ({ generatedAt: '2026-11-21T12:00:00.000Z', periodStart: '2026-11-14T12:00:00.000Z', days: 7, channels: [] })),
  profiles: [{ user_id: 'agent-1', full_name: 'Alex Agent' }] as Array<{ user_id: string; full_name: string }>,
  profileAccountId: '' as string,
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({
    accountId: 'account-1',
    supabase: {
      from: () => ({
        select: () => ({ eq: async (_field: string, value: string) => {
          h.profileAccountId = value
          return { data: h.profiles, error: null }
        } }),
      }),
    },
  })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))
vi.mock('@wacrm/lib/rate-limit', () => ({
  RATE_LIMITS: { dashboardAnalytics: { limit: 30, windowMs: 60_000 } },
  checkRateLimit: vi.fn(() => ({ success: true, remaining: 29, reset: Date.now() + 60_000, limit: 30 })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'limited' }, { status: 429 })),
}))
vi.mock('@wacrm/lib/dashboard/omnichannel-metrics', () => ({
  isOmnichannelMetricDays: (days: number) => [1, 7, 30, 90].includes(days),
  loadOmnichannelMetrics: h.load,
}))

import { GET } from './route'

describe('omnichannel analytics route', () => {
  beforeEach(() => { h.load.mockClear(); h.profileAccountId = ''; h.profiles = [{ user_id: 'agent-1', full_name: 'Alex Agent' }] })

  it('loads metrics for the authenticated account and requested date range', async () => {
    const response = await GET(new Request('https://example.test/crm/api/analytics/omnichannel?days=30'))
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ days: 7 })
    expect(h.profileAccountId).toBe('account-1')
    expect(h.load).toHaveBeenCalledWith('account-1', 30, expect.any(Date), [{ id: 'agent-1', name: 'Alex Agent' }])
  })

  it('rejects unsupported date ranges without loading metrics', async () => {
    const response = await GET(new Request('https://example.test/crm/api/analytics/omnichannel?days=365'))
    expect(response.status).toBe(400)
    expect(h.load).not.toHaveBeenCalled()
  })
})
