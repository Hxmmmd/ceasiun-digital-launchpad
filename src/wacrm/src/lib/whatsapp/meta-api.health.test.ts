import { afterEach, describe, expect, it, vi } from 'vitest'
import { getPhoneNumberHealth, getWabaMarketingMessagesAnalytics, getWabaMarketingMessagesStatus } from './meta-api'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('getPhoneNumberHealth', () => {
  it('asks for the messaging limit in its own request', async () => {
    const fetchMock = vi.fn(async (url: string) =>
      url.includes('whatsapp_business_manager_messaging_limit')
        ? json({ id: 'pn', whatsapp_business_manager_messaging_limit: 'TIER_2K' })
        : json({ id: 'pn', display_phone_number: '+1 555', quality_rating: 'GREEN' }),
    )
    vi.stubGlobal('fetch', fetchMock)
    const health = await getPhoneNumberHealth({ phoneNumberId: 'pn', accessToken: 'tok' })
    expect(health).toMatchObject({
      quality_rating: 'GREEN',
      whatsapp_business_manager_messaging_limit: 'TIER_2K',
    })
    const qualityUrl = fetchMock.mock.calls.map(([u]) => u).find((u) => u.includes('quality_rating'))
    expect(qualityUrl).not.toContain('whatsapp_business_manager_messaging_limit')
  })

  it('keeps the quality rating when Meta rejects the limit field', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('whatsapp_business_manager_messaging_limit')
          ? json({ error: { message: 'Tried accessing nonexisting field', code: 100 } }, 400)
          : json({ id: 'pn', quality_rating: 'YELLOW' }),
      ),
    )
    const health = await getPhoneNumberHealth({ phoneNumberId: 'pn', accessToken: 'tok' })
    expect(health.quality_rating).toBe('YELLOW')
    expect(health.whatsapp_business_manager_messaging_limit).toBeUndefined()
  })

  it('still throws when the main lookup fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ error: { message: 'bad token', code: 190 } }, 401)))
    await expect(getPhoneNumberHealth({ phoneNumberId: 'pn', accessToken: 'tok' })).rejects.toThrow()
  })
})

describe('getWabaMarketingMessagesStatus', () => {
  it('reads only the documented WABA eligibility and onboarding fields', async () => {
    const fetchMock = vi.fn(async (_url: string) => json({
      id: 'waba-1',
      marketing_messages_onboarding_status: 'ELIGIBLE',
    }))
    vi.stubGlobal('fetch', fetchMock)

    const status = await getWabaMarketingMessagesStatus({ wabaId: 'waba-1', accessToken: 'tok' })

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/waba-1?fields=marketing_messages_onboarding_status'),
      { headers: { Authorization: 'Bearer tok' } },
    )
    expect(status).toEqual({
      id: 'waba-1',
      marketing_messages_onboarding_status: 'ELIGIBLE',
    })
  })

  it('preserves Meta API failures for the health route to degrade gracefully', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ error: { message: 'permission missing', code: 200 } }, 403)))
    await expect(getWabaMarketingMessagesStatus({ wabaId: 'waba-1', accessToken: 'tok' })).rejects.toThrow('permission missing')
  })
})

describe('getWabaMarketingMessagesAnalytics', () => {
  it('requests only Marketing Lite daily conversation and cost metrics and normalizes the response', async () => {
    const fetchMock = vi.fn(async (_url: string) => json({
      currency: 'USD',
      conversation_analytics: {
        data: [{
          data_points: [
            { start: 200, end: 300, conversation: '7', cost: '1.25', conversation_category: 'MARKETING_LITE' },
            { start: 100, end: 200, conversation: 3, cost: 0.5, conversation_category: 'MARKETING_LITE' },
            { start: 300, end: 400, conversation: 99, cost: 9, conversation_category: 'UTILITY' },
          ],
        }],
      },
    }))
    vi.stubGlobal('fetch', fetchMock)

    const analytics = await getWabaMarketingMessagesAnalytics({
      wabaId: 'waba-1',
      accessToken: 'tok',
      start: 100,
      end: 400,
    })

    const requestUrl = new URL(fetchMock.mock.calls[0]![0])
    const requestedFields = requestUrl.searchParams.get('fields') ?? ''
    expect(requestedFields).toContain('conversation_analytics.start(100).end(400).granularity(DAILY)')
    expect(requestedFields).toContain('conversation_categories(["MARKETING_LITE"])')
    expect(analytics).toEqual({
      currency: 'USD',
      dataPoints: [
        { start: 100, end: 200, conversations: 3, cost: 0.5 },
        { start: 200, end: 300, conversations: 7, cost: 1.25 },
      ],
    })
  })

  it('rejects invalid ranges before calling Meta', async () => {
    const fetchMock = vi.fn(async () => json({}))
    vi.stubGlobal('fetch', fetchMock)
    await expect(getWabaMarketingMessagesAnalytics({
      wabaId: 'waba-1', accessToken: 'tok', start: 10, end: 10,
    })).rejects.toThrow('Invalid WhatsApp analytics time range')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('preserves Meta API errors so the dashboard can report unavailable insights', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ error: { message: 'ads insights access missing', code: 200 } }, 403)))
    await expect(getWabaMarketingMessagesAnalytics({
      wabaId: 'waba-1', accessToken: 'tok', start: 100, end: 200,
    })).rejects.toThrow('ads insights access missing')
  })
})
