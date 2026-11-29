import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'
import { isOmnichannelMetricDays, loadOmnichannelMetrics } from '@wacrm/lib/dashboard/omnichannel-metrics'

const DEFAULT_DAYS = 7

export async function GET(request: Request) {
  try {
    const { accountId, supabase } = await requireRole('agent')
    const url = new URL(request.url)
    const rawDays = url.searchParams.get('days')
    const days = rawDays === null ? DEFAULT_DAYS : Number(rawDays)
    if (!Number.isInteger(days) || !isOmnichannelMetricDays(days)) {
      return NextResponse.json({ error: 'Choose a supported analytics date range.' }, { status: 400 })
    }
    const limit = checkRateLimit(`omnichannel-analytics:${accountId}`, RATE_LIMITS.dashboardAnalytics)
    if (!limit.success) return rateLimitResponse(limit)
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('user_id, full_name')
      .eq('account_id', accountId)
    if (profilesError) {
      console.error('[omnichannel-analytics] team roster load failed:', profilesError.message)
      return NextResponse.json({ error: 'Could not load employee analytics.' }, { status: 500 })
    }
    const members = (profiles ?? []).flatMap((profile: { user_id?: unknown; full_name?: unknown }) =>
      typeof profile.user_id === 'string'
        ? [{ id: profile.user_id, name: typeof profile.full_name === 'string' ? profile.full_name : '' }]
        : [],
    )
    const metrics = await loadOmnichannelMetrics(accountId, days, new Date(), members)
    return NextResponse.json(metrics, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
