import { afterEach, describe, expect, it, vi } from 'vitest'
import { getMarketingMessagesAdInsights, getMetaCampaignForAdAccount } from './meta-api'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

afterEach(() => vi.unstubAllGlobals())

describe('getMarketingMessagesAdInsights', () => {
  it('requests account-level daily Marketing Messages insights and normalizes finite values', async () => {
    const fetchMock = vi.fn(async (_url: string) => json({
      data: [{
        date_start: '2026-11-01', date_stop: '2026-11-01', account_currency: 'USD', spend: '12.50',
        marketing_messages_spend: '5.25', marketing_messages_delivery_rate: '91.5',
        marketing_messages_read_rate: '72', marketing_messages_link_btn_click_rate: '10',
        marketing_messages_cost_per_delivered: '0.05', marketing_messages_cost_per_link_btn_click: '0.75',
        actions: [{ action_type: 'purchase', value: '2' }, { action_type: 'bad', value: 'NaN' }],
        action_values: [{ action_type: 'purchase', value: '50.5' }],
      }],
    }))
    vi.stubGlobal('fetch', fetchMock)

    const rows = await getMarketingMessagesAdInsights({ adAccountId: '123456', accessToken: 'token', since: '2026-11-01', until: '2026-11-07' })
    const requestUrl = new URL(String(fetchMock.mock.calls[0]?.[0]))

    expect(requestUrl.pathname).toContain('/act_123456/insights')
    expect(requestUrl.searchParams.get('level')).toBe('account')
    expect(requestUrl.searchParams.get('time_increment')).toBe('1')
    expect(JSON.parse(requestUrl.searchParams.get('time_range') ?? '{}')).toEqual({ since: '2026-11-01', until: '2026-11-07' })
    expect(rows[0]).toMatchObject({
      currency: 'USD', spend: 12.5, marketingMessagesSpend: 5.25,
      marketingMessagesDeliveryRate: 91.5, marketingMessagesReadRate: 72,
      marketingMessagesLinkButtonClickRate: 10, marketingMessagesCostPerDelivered: 0.05,
      marketingMessagesCostPerLinkButtonClick: 0.75,
      actions: [{ actionType: 'purchase', value: 2 }, { actionType: 'bad', value: null }],
      actionValues: [{ actionType: 'purchase', value: 50.5 }],
    })
  })

  it('rejects malformed account IDs and reversed or invalid dates before network access', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const base = { accessToken: 'token', since: '2026-11-01', until: '2026-11-07' }
    await expect(getMarketingMessagesAdInsights({ ...base, adAccountId: 'act_123' })).rejects.toThrow(/account ID/)
    await expect(getMarketingMessagesAdInsights({ ...base, adAccountId: '123', since: '2026-11-08' })).rejects.toThrow(/date range/)
    await expect(getMarketingMessagesAdInsights({ ...base, adAccountId: '123', until: '2026-99-99' })).rejects.toThrow(/date range/)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('requests a period-level campaign breakdown with Meta campaign identifiers', async () => {
    const fetchMock = vi.fn(async (_url: string) => json({ data: [{
      campaign_id: 'campaign-1', campaign_name: 'Spring Sale',
      date_start: '2026-11-01', date_stop: '2026-11-07', account_currency: 'USD',
      marketing_messages_spend: '30', marketing_messages_delivery_rate: '90',
    }] }))
    vi.stubGlobal('fetch', fetchMock)

    const rows = await getMarketingMessagesAdInsights({
      adAccountId: '123', accessToken: 'token', since: '2026-11-01', until: '2026-11-07', level: 'campaign',
    })
    const requestUrl = new URL(String(fetchMock.mock.calls[0]?.[0]))

    expect(requestUrl.searchParams.get('level')).toBe('campaign')
    expect(requestUrl.searchParams.has('time_increment')).toBe(false)
    expect(requestUrl.searchParams.get('fields')).toContain('campaign_id,campaign_name')
    expect(rows[0]).toMatchObject({ campaignId: 'campaign-1', campaignName: 'Spring Sale', marketingMessagesSpend: 30 })
  })

  it('loads daily insights directly for the linked campaign ID', async () => {
    const fetchMock = vi.fn(async (_url: string) => json({ data: [{
      date_start: '2026-11-01', date_stop: '2026-11-01', account_currency: 'USD',
      marketing_messages_spend: '17', marketing_messages_delivery_rate: '91',
    }] }))
    vi.stubGlobal('fetch', fetchMock)

    const rows = await getMarketingMessagesAdInsights({
      adAccountId: '123', campaignId: '987654', accessToken: 'token',
      since: '2026-11-01', until: '2026-11-07',
    })
    const requestUrl = new URL(String(fetchMock.mock.calls[0]?.[0]))

    expect(requestUrl.pathname).toMatch(/\/987654\/insights$/)
    expect(requestUrl.searchParams.has('level')).toBe(false)
    expect(requestUrl.searchParams.get('time_increment')).toBe('1')
    expect(rows).toMatchObject([{ campaignId: '987654', marketingMessagesSpend: 17, marketingMessagesDeliveryRate: 91 }])
  })

  it('verifies campaign ownership against the configured ad account', async () => {
    const fetchMock = vi.fn(async (_url: string) => json({ id: '987654', name: 'Spring Sale', account_id: '123' }))
    vi.stubGlobal('fetch', fetchMock)

    await expect(getMetaCampaignForAdAccount({ campaignId: '987654', adAccountId: '123', accessToken: 'token' }))
      .resolves.toEqual({ id: '987654', name: 'Spring Sale' })
    await expect(getMetaCampaignForAdAccount({ campaignId: '987654', adAccountId: '456', accessToken: 'token' }))
      .rejects.toThrow(/does not belong/)
    await expect(getMetaCampaignForAdAccount({ campaignId: 'bad', adAccountId: '123', accessToken: 'token' }))
      .rejects.toThrow(/ID/)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('propagates Meta API failures to the protected route for safe degradation', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ error: { message: 'ads_read required', code: 200 } }, 403)))
    await expect(getMarketingMessagesAdInsights({ adAccountId: '123', accessToken: 'token', since: '2026-11-01', until: '2026-11-01' })).rejects.toThrow()
  })
})
