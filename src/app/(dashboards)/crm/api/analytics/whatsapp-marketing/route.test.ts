import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  config: null as Record<string, unknown> | null,
  configError: null as { message: string } | null,
  analytics: vi.fn(),
  selectedAccount: '' as string,
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({
    accountId: 'account-1',
    supabase: {
      from: () => {
        const query: Record<string, unknown> = {
          select: () => query,
          eq: (_field: string, value: string) => { h.selectedAccount = value; return query },
          maybeSingle: async () => ({ data: h.config, error: h.configError }),
        }
        return query
      },
    },
  })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))
vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: (value: string) => `plain:${value}` }))
vi.mock('@wacrm/lib/whatsapp/meta-api', () => ({
  getWabaMarketingMessagesAnalytics: h.analytics,
}))
vi.mock('@wacrm/lib/rate-limit', () => ({
  RATE_LIMITS: { dashboardAnalytics: { limit: 30, windowMs: 60_000 } },
  checkRateLimit: vi.fn(() => ({ success: true, remaining: 29, reset: Date.now() + 60_000, limit: 30 })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'limited' }, { status: 429 })),
}))

import { GET } from './route'

beforeEach(() => {
  h.config = null
  h.configError = null
  h.analytics.mockReset()
  h.selectedAccount = ''
})

describe('WhatsApp Marketing Messages analytics route', () => {
  it('loads date-bounded analytics with the account WABA and decrypted server token', async () => {
    h.config = { waba_id: 'waba-1', access_token: 'encrypted-token', status: 'connected' }
    h.analytics.mockResolvedValue({
      currency: 'USD',
      dataPoints: [{ start: 100, end: 200, conversations: 4, cost: 1.5 }],
    })

    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-marketing?days=30'))
    const result = await response.json()

    expect(response.status).toBe(200)
    expect(result).toMatchObject({ status: 'available', days: 30, currency: 'USD', dataPoints: [{ conversations: 4, cost: 1.5 }] })
    expect(h.selectedAccount).toBe('account-1')
    expect(h.analytics).toHaveBeenCalledWith(expect.objectContaining({ wabaId: 'waba-1', accessToken: 'plain:encrypted-token' }))
    const args = h.analytics.mock.calls[0][0]
    expect(args.end - args.start).toBe(30 * 24 * 60 * 60)
    expect(response.headers.get('Cache-Control')).toBe('private, no-store')
  })

  it('rejects unsupported ranges without calling Meta', async () => {
    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-marketing?days=365'))
    expect(response.status).toBe(400)
    expect(h.analytics).not.toHaveBeenCalled()
  })

  it('reports missing WABA setup without exposing configuration', async () => {
    h.config = { waba_id: null, access_token: 'encrypted-token', status: 'connected' }
    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-marketing'))
    expect(await response.json()).toMatchObject({ status: 'not_configured', dataPoints: [] })
    expect(h.analytics).not.toHaveBeenCalled()
  })

  it('does not query Meta for a disconnected WhatsApp account', async () => {
    h.config = { waba_id: 'waba-1', access_token: 'encrypted-token', status: 'disconnected' }
    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-marketing'))
    expect(await response.json()).toMatchObject({ status: 'not_configured', dataPoints: [] })
    expect(h.analytics).not.toHaveBeenCalled()
  })

  it('degrades Meta permission failures to a safe unavailable state', async () => {
    h.config = { waba_id: 'waba-1', access_token: 'encrypted-token', status: 'connected' }
    h.analytics.mockRejectedValue(new Error('permission denied'))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-marketing'))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ status: 'unavailable', dataPoints: [] })
  })
})
