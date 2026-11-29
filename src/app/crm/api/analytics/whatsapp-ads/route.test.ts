import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  config: null as Record<string, unknown> | null,
  configError: null as { message: string } | null,
  selectedAccount: '',
  insights: vi.fn(),
  role: vi.fn(),
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: state.role,
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))
vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: (value: string) => `plain:${value}` }))
vi.mock('@wacrm/lib/whatsapp/meta-api', () => ({ getMarketingMessagesAdInsights: state.insights }))
vi.mock('@wacrm/lib/rate-limit', () => ({
  RATE_LIMITS: { dashboardAnalytics: { limit: 30, windowMs: 60_000 } },
  checkRateLimit: vi.fn(() => ({ success: true, remaining: 29, reset: Date.now() + 60_000, limit: 30 })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'limited' }, { status: 429 })),
}))

import { GET } from './route'

beforeEach(() => {
  state.config = null
  state.configError = null
  state.selectedAccount = ''
  state.insights.mockReset()
  state.role.mockImplementation(async () => ({
    accountId: 'account-1',
    supabase: {
      from: () => {
        const query: Record<string, unknown> = {
          select: () => query,
          eq: (_field: string, value: string) => { state.selectedAccount = value; return query },
          maybeSingle: async () => ({ data: state.config, error: state.configError }),
        }
        return query
      },
    },
  }))
})

describe('WhatsApp Ads Insights route', () => {
  it('requires agent access and returns account-scoped insights without secrets', async () => {
    state.config = { meta_ad_account_id: '123456', access_token: 'encrypted', status: 'connected' }
    state.insights.mockResolvedValue([{ dateStart: '2026-11-01', spend: 8 }])

    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-ads?days=7'))
    const body = await response.json()

    expect(state.role).toHaveBeenCalledWith('agent')
    expect(state.selectedAccount).toBe('account-1')
    expect(body).toMatchObject({ status: 'available', days: 7, dataPoints: [{ spend: 8 }], campaigns: [{ spend: 8 }], campaignStatus: 'available' })
    expect(JSON.stringify(body)).not.toContain('encrypted')
    expect(state.insights).toHaveBeenCalledWith(expect.objectContaining({ adAccountId: '123456', accessToken: 'plain:encrypted' }))
    expect(state.insights).toHaveBeenCalledWith(expect.objectContaining({ level: 'campaign' }))
    expect(response.headers.get('Cache-Control')).toBe('private, no-store')
  })

  it('rejects unsupported ranges before reading Meta', async () => {
    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-ads?days=365'))
    expect(response.status).toBe(400)
    expect(state.insights).not.toHaveBeenCalled()
  })

  it('reports a missing ad account ID as not configured', async () => {
    state.config = { meta_ad_account_id: null, access_token: 'encrypted', status: 'connected' }
    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-ads'))
    expect(await response.json()).toMatchObject({ status: 'not_configured', reason: 'ad_account_id' })
    expect(state.insights).not.toHaveBeenCalled()
  })

  it('degrades Meta permission failures to a safe unavailable state', async () => {
    state.config = { meta_ad_account_id: '123456', access_token: 'encrypted', status: 'connected' }
    state.insights.mockRejectedValue(new Error('permission denied'))
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-ads'))
    expect(await response.json()).toMatchObject({ status: 'unavailable', dataPoints: [] })
  })

  it('keeps account totals available when Meta rejects only campaign-level reporting', async () => {
    state.config = { meta_ad_account_id: '123456', access_token: 'encrypted', status: 'connected' }
    state.insights.mockImplementation(async (args: { level: 'account' | 'campaign' }) => {
      if (args.level === 'campaign') throw new Error('campaign permission unavailable')
      return [{ dateStart: '2026-11-01', marketingMessagesSpend: 3 }]
    })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const response = await GET(new Request('https://example.test/crm/api/analytics/whatsapp-ads'))
    expect(await response.json()).toMatchObject({
      status: 'available',
      dataPoints: [{ marketingMessagesSpend: 3 }],
      campaigns: [],
      campaignStatus: 'unavailable',
    })
  })
})
