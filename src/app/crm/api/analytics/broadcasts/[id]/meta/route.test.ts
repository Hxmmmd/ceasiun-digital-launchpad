import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  broadcast: null as Record<string, unknown> | null,
  config: null as Record<string, unknown> | null,
  selectedAccount: '',
  role: vi.fn(),
  findBroadcast: vi.fn(),
  verifyCampaign: vi.fn(),
  insights: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({ prisma: { wacrmBroadcasts: { findFirst: state.findBroadcast } } }))
vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: state.role,
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))
vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: (value: string) => `plain:${value}` }))
vi.mock('@wacrm/lib/whatsapp/meta-api', () => ({
  getMetaCampaignForAdAccount: state.verifyCampaign,
  getMarketingMessagesAdInsights: state.insights,
}))
vi.mock('@wacrm/lib/rate-limit', () => ({
  RATE_LIMITS: { dashboardAnalytics: { limit: 30, windowMs: 60_000 } },
  checkRateLimit: vi.fn(() => ({ success: true, remaining: 29, reset: Date.now() + 60_000, limit: 30 })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'limited' }, { status: 429 })),
}))

import { GET } from './route'

const broadcastId = '11111111-1111-4111-8111-111111111111'
const context = { params: Promise.resolve({ id: broadcastId }) }

function makeRoleContext() {
  return {
    accountId: 'account-1',
    supabase: {
      from: () => {
        const query: Record<string, unknown> = {
          select: () => query,
          eq: (_field: string, value: string) => { state.selectedAccount = value; return query },
          maybeSingle: async () => ({ data: state.config, error: null }),
        }
        return query
      },
    },
  }
}

describe('broadcast Meta campaign insights route', () => {
  beforeEach(() => {
    state.broadcast = { id: broadcastId, metaCampaignId: '987654', metaCampaignName: 'Spring Sale' }
    state.config = { meta_ad_account_id: '123456', access_token: 'encrypted', status: 'connected' }
    state.selectedAccount = ''
    state.role.mockReset().mockImplementation(async () => makeRoleContext())
    state.findBroadcast.mockReset().mockImplementation(async (args: { where: unknown }) => {
      void args
      return state.broadcast
    })
    state.verifyCampaign.mockReset().mockResolvedValue({ id: '987654', name: 'Spring Sale' })
    state.insights.mockReset().mockResolvedValue([{ dateStart: '2026-11-22', marketingMessagesSpend: 7 }])
  })

  it('rechecks campaign ownership and returns only the linked campaign insights', async () => {
    const response = await GET(
      new Request('https://example.test/crm/api/analytics/broadcasts/id/meta?days=7'),
      context,
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(state.role).toHaveBeenCalledWith('agent')
    expect(state.findBroadcast).toHaveBeenCalledWith({
      where: { id: broadcastId, accountId: 'account-1' },
      select: { id: true, metaCampaignId: true, metaCampaignName: true },
    })
    expect(state.selectedAccount).toBe('account-1')
    expect(state.verifyCampaign).toHaveBeenCalledWith({
      campaignId: '987654', adAccountId: '123456', accessToken: 'plain:encrypted',
    })
    expect(state.insights).toHaveBeenCalledWith(expect.objectContaining({ campaignId: '987654', since: expect.any(String), until: expect.any(String) }))
    expect(body).toMatchObject({ status: 'available', days: 7, campaignId: '987654', campaignName: 'Spring Sale', insights: [{ marketingMessagesSpend: 7 }] })
    expect(JSON.stringify(body)).not.toContain('encrypted')
  })

  it('does not query Meta when the account-scoped broadcast has no linked campaign', async () => {
    state.broadcast = { id: broadcastId, metaCampaignId: null, metaCampaignName: null }
    const response = await GET(new Request('https://example.test/crm/api/analytics/broadcasts/id/meta'), context)
    expect(await response.json()).toMatchObject({ status: 'not_linked', campaignId: null, insights: [] })
    expect(state.verifyCampaign).not.toHaveBeenCalled()
    expect(state.insights).not.toHaveBeenCalled()
  })

  it('returns not found when the broadcast is outside the authenticated account', async () => {
    state.broadcast = null
    const response = await GET(new Request('https://example.test/crm/api/analytics/broadcasts/id/meta'), context)
    expect(response.status).toBe(404)
    expect(state.verifyCampaign).not.toHaveBeenCalled()
    expect(state.insights).not.toHaveBeenCalled()
  })
})
