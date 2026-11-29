import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  config: null as Record<string, unknown> | null,
  selectedAccount: '',
  role: vi.fn(),
  findBroadcast: vi.fn(),
  updateBroadcast: vi.fn(),
  verifyCampaign: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: { wacrmBroadcasts: { findFirst: state.findBroadcast, updateMany: state.updateBroadcast } },
}))
vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: state.role,
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))
vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: (value: string) => `plain:${value}` }))
vi.mock('@wacrm/lib/whatsapp/meta-api', () => ({ getMetaCampaignForAdAccount: state.verifyCampaign }))
vi.mock('@wacrm/lib/rate-limit', () => ({
  RATE_LIMITS: { dashboardAnalytics: { limit: 30, windowMs: 60_000 } },
  checkRateLimit: vi.fn(() => ({ success: true, remaining: 29, reset: Date.now() + 60_000, limit: 30 })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'limited' }, { status: 429 })),
}))

import { PATCH } from './route'

const broadcastId = '11111111-1111-4111-8111-111111111111'
const context = { params: Promise.resolve({ id: broadcastId }) }

function makeRoleContext() {
  return {
    accountId: 'account-1',
    userId: 'agent-1',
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

describe('broadcast Meta campaign link route', () => {
  beforeEach(() => {
    state.config = { meta_ad_account_id: '123456', access_token: 'encrypted', status: 'connected' }
    state.selectedAccount = ''
    state.role.mockReset().mockImplementation(async () => makeRoleContext())
    state.findBroadcast.mockReset().mockResolvedValue({ id: broadcastId })
    state.updateBroadcast.mockReset().mockResolvedValue({ count: 1 })
    state.verifyCampaign.mockReset().mockResolvedValue({ id: '987654', name: 'Spring Sale' })
  })

  it('verifies the campaign and stores the association under the authenticated account', async () => {
    const response = await PATCH(
      new Request('https://example.test/crm/api/whatsapp/broadcast/id/meta-campaign', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ campaign_id: '987654' }),
      }),
      context,
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ campaign_id: '987654', campaign_name: 'Spring Sale' })
    expect(state.role).toHaveBeenCalledWith('agent')
    expect(state.selectedAccount).toBe('account-1')
    expect(state.findBroadcast).toHaveBeenCalledWith({ where: { id: broadcastId, accountId: 'account-1' }, select: { id: true } })
    expect(state.verifyCampaign).toHaveBeenCalledWith({ campaignId: '987654', adAccountId: '123456', accessToken: 'plain:encrypted' })
    expect(state.updateBroadcast).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: broadcastId, accountId: 'account-1' },
      data: expect.objectContaining({ metaCampaignId: '987654', metaCampaignName: 'Spring Sale', metaCampaignLinkedBy: 'agent-1' }),
    }))
  })

  it('does not update a broadcast outside the authenticated account', async () => {
    state.findBroadcast.mockResolvedValue(null)
    const response = await PATCH(
      new Request('https://example.test/crm/api/whatsapp/broadcast/id/meta-campaign', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ campaign_id: '987654' }),
      }),
      context,
    )
    expect(response.status).toBe(404)
    expect(state.verifyCampaign).not.toHaveBeenCalled()
    expect(state.updateBroadcast).not.toHaveBeenCalled()
  })

  it('allows an agent to remove a saved association', async () => {
    const response = await PATCH(
      new Request('https://example.test/crm/api/whatsapp/broadcast/id/meta-campaign', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ campaign_id: null }),
      }),
      context,
    )
    expect(response.status).toBe(200)
    expect(state.verifyCampaign).not.toHaveBeenCalled()
    expect(state.updateBroadcast).toHaveBeenCalledWith({
      where: { id: broadcastId, accountId: 'account-1' },
      data: { metaCampaignId: null, metaCampaignName: null, metaCampaignLinkedAt: null, metaCampaignLinkedBy: null },
    })
  })

  it('rejects a campaign that Meta says belongs to another ad account', async () => {
    state.verifyCampaign.mockRejectedValue(new Error('Meta campaign does not belong to the configured ad account'))
    const response = await PATCH(
      new Request('https://example.test/crm/api/whatsapp/broadcast/id/meta-campaign', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ campaign_id: '987654' }),
      }),
      context,
    )
    expect(response.status).toBe(422)
    expect(state.updateBroadcast).not.toHaveBeenCalled()
  })
})
