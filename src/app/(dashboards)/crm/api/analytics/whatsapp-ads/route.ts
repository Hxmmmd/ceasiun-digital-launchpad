import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { getMarketingMessagesAdInsights } from '@wacrm/lib/whatsapp/meta-api'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'

const SUPPORTED_DAYS = [1, 7, 30, 90] as const
const CACHE_HEADERS = { 'Cache-Control': 'private, no-store' }

function dateOnly(date: Date) {
  return date.toISOString().slice(0, 10)
}

export async function GET(request: Request) {
  try {
    const { accountId, supabase } = await requireRole('agent')
    const rawDays = new URL(request.url).searchParams.get('days')
    const days = rawDays === null ? 7 : Number(rawDays)
    if (!Number.isInteger(days) || !SUPPORTED_DAYS.includes(days as (typeof SUPPORTED_DAYS)[number])) {
      return NextResponse.json({ error: 'Choose a supported analytics date range.' }, { status: 400 })
    }

    const limit = checkRateLimit(`whatsapp-ads-analytics:${accountId}`, RATE_LIMITS.dashboardAnalytics)
    if (!limit.success) return rateLimitResponse(limit)

    const { data: config, error } = await supabase
      .from('whatsapp_config')
      .select('meta_ad_account_id, access_token, status')
      .eq('account_id', accountId)
      .maybeSingle()
    if (error) {
      console.error('[whatsapp-ads-analytics] account config lookup failed:', error.message)
      return NextResponse.json({ status: 'unavailable', days, dataPoints: [] }, { headers: CACHE_HEADERS })
    }
    if (!config || config.status !== 'connected' || !config.access_token) {
      return NextResponse.json({ status: 'not_configured', days, dataPoints: [] }, { headers: CACHE_HEADERS })
    }
    if (!config.meta_ad_account_id) {
      return NextResponse.json({ status: 'not_configured', reason: 'ad_account_id', days, dataPoints: [] }, { headers: CACHE_HEADERS })
    }

    const end = new Date()
    const start = new Date(end)
    start.setUTCDate(start.getUTCDate() - (days - 1))
    try {
      const insightsArgs = {
        adAccountId: config.meta_ad_account_id,
        accessToken: decrypt(config.access_token),
        since: dateOnly(start),
        until: dateOnly(end),
      }
      const [accountResult, campaignResult] = await Promise.allSettled([
        getMarketingMessagesAdInsights({ ...insightsArgs, level: 'account' }),
        getMarketingMessagesAdInsights({ ...insightsArgs, level: 'campaign' }),
      ])
      if (accountResult.status === 'rejected') throw accountResult.reason
      if (campaignResult.status === 'rejected') {
        console.error('[whatsapp-ads-analytics] Meta campaign-level lookup failed:', campaignResult.reason instanceof Error ? campaignResult.reason.message : campaignResult.reason)
      }
      return NextResponse.json({
        status: 'available',
        days,
        generatedAt: end.toISOString(),
        dataPoints: accountResult.value,
        campaigns: campaignResult.status === 'fulfilled' ? campaignResult.value : [],
        campaignStatus: campaignResult.status === 'fulfilled' ? 'available' : 'unavailable',
      }, { headers: CACHE_HEADERS })
    } catch (lookupError) {
      console.error('[whatsapp-ads-analytics] Meta lookup failed:', lookupError instanceof Error ? lookupError.message : lookupError)
      return NextResponse.json({ status: 'unavailable', days, dataPoints: [] }, { headers: CACHE_HEADERS })
    }
  } catch (error) {
    return toErrorResponse(error)
  }
}
