import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { getWabaMarketingMessagesAnalytics } from '@wacrm/lib/whatsapp/meta-api'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'

const SUPPORTED_DAYS = [1, 7, 30, 90] as const
const CACHE_HEADERS = { 'Cache-Control': 'private, no-store' }

export async function GET(request: Request) {
  try {
    const { accountId, supabase } = await requireRole('agent')
    const rawDays = new URL(request.url).searchParams.get('days')
    const days = rawDays === null ? 7 : Number(rawDays)
    if (!Number.isInteger(days) || !SUPPORTED_DAYS.includes(days as (typeof SUPPORTED_DAYS)[number])) {
      return NextResponse.json({ error: 'Choose a supported analytics date range.' }, { status: 400 })
    }

    const limit = checkRateLimit(`whatsapp-marketing-analytics:${accountId}`, RATE_LIMITS.dashboardAnalytics)
    if (!limit.success) return rateLimitResponse(limit)

    const { data: config, error } = await supabase
      .from('whatsapp_config')
      .select('waba_id, access_token, status')
      .eq('account_id', accountId)
      .maybeSingle()
    if (error) {
      console.error('[whatsapp-marketing-analytics] account config lookup failed:', error.message)
      return NextResponse.json({ status: 'unavailable', days, currency: null, dataPoints: [] }, { headers: CACHE_HEADERS })
    }
    if (!config || config.status !== 'connected' || !config.waba_id || !config.access_token) {
      return NextResponse.json({ status: 'not_configured', days, currency: null, dataPoints: [] }, { headers: CACHE_HEADERS })
    }

    const now = new Date()
    const end = Math.floor(now.getTime() / 1000)
    const start = end - days * 24 * 60 * 60
    try {
      const analytics = await getWabaMarketingMessagesAnalytics({
        wabaId: config.waba_id,
        accessToken: decrypt(config.access_token),
        start,
        end,
      })
      return NextResponse.json({
        status: 'available',
        days,
        generatedAt: now.toISOString(),
        currency: analytics.currency,
        dataPoints: analytics.dataPoints,
      }, { headers: CACHE_HEADERS })
    } catch (lookupError) {
      console.error('[whatsapp-marketing-analytics] Meta lookup failed:', lookupError instanceof Error ? lookupError.message : lookupError)
      return NextResponse.json({ status: 'unavailable', days, currency: null, dataPoints: [] }, { headers: CACHE_HEADERS })
    }
  } catch (error) {
    return toErrorResponse(error)
  }
}
