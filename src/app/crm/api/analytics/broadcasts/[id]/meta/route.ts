import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { getMarketingMessagesAdInsights, getMetaCampaignForAdAccount } from '@wacrm/lib/whatsapp/meta-api'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const SUPPORTED_DAYS = [7, 30, 90] as const

function dateOnly(date: Date) {
  return date.toISOString().slice(0, 10)
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId, supabase } = await requireRole('agent')
    const { id } = await params
    if (!UUID.test(id)) return NextResponse.json({ error: 'Invalid broadcast ID.' }, { status: 400 })

    const rawDays = new URL(request.url).searchParams.get('days')
    const days = rawDays === null ? 30 : Number(rawDays)
    if (!Number.isInteger(days) || !SUPPORTED_DAYS.includes(days as (typeof SUPPORTED_DAYS)[number])) {
      return NextResponse.json({ error: 'Choose a supported analytics date range.' }, { status: 400 })
    }

    const limit = checkRateLimit(`broadcast-meta-insights:${accountId}`, RATE_LIMITS.dashboardAnalytics)
    if (!limit.success) return rateLimitResponse(limit)

    const broadcast = await prisma.wacrmBroadcasts.findFirst({
      where: { id, accountId },
      select: { id: true, metaCampaignId: true, metaCampaignName: true },
    })
    if (!broadcast) return NextResponse.json({ error: 'Broadcast not found.' }, { status: 404 })
    if (!broadcast.metaCampaignId) {
      return NextResponse.json({ status: 'not_linked', days, campaignId: null, campaignName: null, insights: [] }, { headers: { 'Cache-Control': 'private, no-store' } })
    }

    const { data: config, error: configError } = await supabase
      .from('whatsapp_config')
      .select('meta_ad_account_id, access_token, status')
      .eq('account_id', accountId)
      .maybeSingle()
    if (configError) {
      console.error('[broadcast-meta-insights] account config lookup failed:', configError.message)
      return NextResponse.json({ status: 'unavailable', days, campaignId: broadcast.metaCampaignId, campaignName: broadcast.metaCampaignName, insights: [] }, { headers: { 'Cache-Control': 'private, no-store' } })
    }
    if (!config || config.status !== 'connected' || !config.access_token || !config.meta_ad_account_id) {
      return NextResponse.json({ status: 'not_configured', days, campaignId: broadcast.metaCampaignId, campaignName: broadcast.metaCampaignName, insights: [] }, { headers: { 'Cache-Control': 'private, no-store' } })
    }

    const end = new Date()
    const start = new Date(end)
    start.setUTCDate(start.getUTCDate() - (days - 1))
    try {
      const accessToken = decrypt(config.access_token)
      const campaign = await getMetaCampaignForAdAccount({
        campaignId: broadcast.metaCampaignId,
        adAccountId: config.meta_ad_account_id,
        accessToken,
      })
      const allCampaignInsights = await getMarketingMessagesAdInsights({
        adAccountId: config.meta_ad_account_id,
        accessToken,
        since: dateOnly(start),
        until: dateOnly(end),
        campaignId: campaign.id,
      })
      return NextResponse.json({
        status: 'available',
        days,
        campaignId: campaign.id,
        campaignName: campaign.name,
        insights: allCampaignInsights,
      }, { headers: { 'Cache-Control': 'private, no-store' } })
    } catch (error) {
      console.error('[broadcast-meta-insights] Meta lookup failed:', error instanceof Error ? error.message : error)
      return NextResponse.json({ status: 'unavailable', days, campaignId: broadcast.metaCampaignId, campaignName: broadcast.metaCampaignName, insights: [] }, { headers: { 'Cache-Control': 'private, no-store' } })
    }
  } catch (error) {
    return toErrorResponse(error)
  }
}
