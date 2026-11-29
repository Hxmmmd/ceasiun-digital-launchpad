import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { getMetaCampaignForAdAccount } from '@wacrm/lib/whatsapp/meta-api'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { accountId, userId, supabase } = await requireRole('agent')
    const { id } = await params
    if (!UUID.test(id)) return NextResponse.json({ error: 'Invalid broadcast ID.' }, { status: 400 })

    const limit = checkRateLimit(`broadcast-meta-campaign:${accountId}`, RATE_LIMITS.dashboardAnalytics)
    if (!limit.success) return rateLimitResponse(limit)

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Provide a valid JSON request body.' }, { status: 400 })
    }
    if (!body || typeof body !== 'object' || !('campaign_id' in body)) {
      return NextResponse.json({ error: 'Provide a Meta campaign ID or null to remove the link.' }, { status: 400 })
    }
    const campaignId = (body as { campaign_id?: unknown }).campaign_id
    if (campaignId !== null && (typeof campaignId !== 'string' || !/^\d{1,32}$/.test(campaignId))) {
      return NextResponse.json({ error: 'Enter a valid numeric Meta campaign ID.' }, { status: 400 })
    }

    const broadcast = await prisma.wacrmBroadcasts.findFirst({
      where: { id, accountId },
      select: { id: true },
    })
    if (!broadcast) return NextResponse.json({ error: 'Broadcast not found.' }, { status: 404 })

    if (campaignId === null) {
      const updated = await prisma.wacrmBroadcasts.updateMany({
        where: { id, accountId },
        data: { metaCampaignId: null, metaCampaignName: null, metaCampaignLinkedAt: null, metaCampaignLinkedBy: null },
      })
      if (updated.count !== 1) return NextResponse.json({ error: 'Broadcast not found.' }, { status: 404 })
      return NextResponse.json({ campaign_id: null, campaign_name: null, linked_at: null })
    }

    const { data: config, error: configError } = await supabase
      .from('whatsapp_config')
      .select('meta_ad_account_id, access_token, status')
      .eq('account_id', accountId)
      .maybeSingle()
    if (configError) {
      console.error('[broadcast-meta-campaign] account config lookup failed:', configError.message)
      return NextResponse.json({ error: 'Could not verify the connected Meta ad account.' }, { status: 503 })
    }
    if (!config || config.status !== 'connected' || !config.access_token || !config.meta_ad_account_id) {
      return NextResponse.json({ error: 'Connect WhatsApp and configure its Meta ad account before linking a campaign.' }, { status: 409 })
    }

    let campaign: { id: string; name: string }
    try {
      campaign = await getMetaCampaignForAdAccount({
        campaignId,
        adAccountId: config.meta_ad_account_id,
        accessToken: decrypt(config.access_token),
      })
    } catch (error) {
      if (error instanceof Error && error.message.includes('does not belong')) {
        return NextResponse.json({ error: 'That campaign does not belong to this account’s configured Meta ad account.' }, { status: 422 })
      }
      console.error('[broadcast-meta-campaign] Meta campaign lookup failed:', error instanceof Error ? error.message : error)
      return NextResponse.json({ error: 'Meta could not verify that campaign. Check the ID and ads_read access, then try again.' }, { status: 503 })
    }

    const linkedAt = new Date()
    const updated = await prisma.wacrmBroadcasts.updateMany({
      where: { id, accountId },
      data: {
        metaCampaignId: campaign.id,
        metaCampaignName: campaign.name,
        metaCampaignLinkedAt: linkedAt,
        metaCampaignLinkedBy: userId,
      },
    })
    if (updated.count !== 1) return NextResponse.json({ error: 'Broadcast not found.' }, { status: 404 })

    return NextResponse.json({ campaign_id: campaign.id, campaign_name: campaign.name, linked_at: linkedAt.toISOString() })
  } catch (error) {
    return toErrorResponse(error)
  }
}
