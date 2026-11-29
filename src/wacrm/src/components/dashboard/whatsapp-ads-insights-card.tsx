'use client'

import { useEffect, useState } from 'react'
import { getEnglish, getEnglishFormatter } from '@wacrm/lib/i18n/translate'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wacrm/components/ui/card'
import { Skeleton } from './skeleton'

type AdInsight = {
  campaignId: string | null
  campaignName: string | null
  dateStart: string
  currency: string | null
  spend: number | null
  marketingMessagesSpend: number | null
  marketingMessagesDeliveryRate: number | null
  marketingMessagesReadRate: number | null
  marketingMessagesLinkButtonClickRate: number | null
  marketingMessagesCostPerDelivered: number | null
  marketingMessagesCostPerLinkButtonClick: number | null
  actions: Array<{ actionType: string; value: number | null }>
  actionValues: Array<{ actionType: string; value: number | null }>
}

type InsightsResponse = {
  status: 'available' | 'not_configured' | 'unavailable'
  days: number
  dataPoints: AdInsight[]
  campaigns?: AdInsight[]
  campaignStatus?: 'available' | 'unavailable'
}

export function WhatsAppAdsInsightsCard({ days }: { days: number }) {
  const t = getEnglish('Dashboard.overview.whatsappAdsInsights')
  const format = getEnglishFormatter()
  const [data, setData] = useState<InsightsResponse | null>(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let alive = true
    fetch(`/crm/api/analytics/whatsapp-ads?days=${days}`, { cache: 'no-store' })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(payload.error ?? 'Could not load ad insights.')
        if (alive) { setData(payload as InsightsResponse); setFailed(false) }
      })
      .catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [days, retry])

  const sum = (pick: (point: AdInsight) => number | null) => {
    const values = data?.dataPoints.map(pick).filter((v): v is number => v !== null) ?? []
    return values.length ? values.reduce((a, b) => a + b, 0) : null
  }
  const avg = (pick: (point: AdInsight) => number | null) => {
    const values = data?.dataPoints.map(pick).filter((v): v is number => v !== null) ?? []
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null
  }
  const actionTotals = new Map<string, { count: number | null; value: number | null }>()
  for (const point of data?.dataPoints ?? []) {
    for (const action of point.actions) {
      const current = actionTotals.get(action.actionType) ?? { count: null, value: null }
      actionTotals.set(action.actionType, {
        count: current.count === null ? action.value : action.value === null ? current.count : current.count + action.value,
        value: current.value,
      })
    }
    for (const action of point.actionValues) {
      const current = actionTotals.get(action.actionType) ?? { count: null, value: null }
      actionTotals.set(action.actionType, {
        count: current.count,
        value: current.value === null ? action.value : action.value === null ? current.value : current.value + action.value,
      })
    }
  }
  const reportedActions = [...actionTotals.entries()]
    .sort((left, right) => (right[1].count ?? -1) - (left[1].count ?? -1) || (right[1].value ?? -1) - (left[1].value ?? -1))
    .slice(0, 10)
  const campaigns = [...(data?.campaigns ?? [])]
    .filter((campaign) => campaign.campaignId !== null && (
      campaign.marketingMessagesSpend !== null ||
      campaign.marketingMessagesDeliveryRate !== null ||
      campaign.marketingMessagesReadRate !== null ||
      campaign.marketingMessagesLinkButtonClickRate !== null
    ))
    .sort((left, right) => (right.marketingMessagesSpend ?? -1) - (left.marketingMessagesSpend ?? -1))
  const currency = data?.dataPoints.find((point) => point.currency)?.currency ?? null
  const money = (value: number | null) => {
    if (value === null) return t('notAvailable')
    try { return currency ? new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(value) : format.number(value) }
    catch { return `${format.number(value)} ${currency}` }
  }
  const percent = (value: number | null) => value === null ? t('notAvailable') : `${format.number(value)}%`

  return <Card>
    <CardHeader><CardTitle>{t('title')}</CardTitle><CardDescription>{t('description', { days })}</CardDescription></CardHeader>
    <CardContent>
      {failed && data && <p className="mb-3 text-xs text-amber-700">{t('refreshFailed')}</p>}
      {failed && !data ? <div className="flex min-h-24 flex-col items-center justify-center gap-2 text-center"><p className="text-sm text-muted-foreground">{t('loadFailed')}</p><button type="button" onClick={() => setRetry((value) => value + 1)} className="text-sm font-medium text-primary hover:underline">{t('retry')}</button></div>
        : !data ? <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>
        : data.status !== 'available' ? <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">{data.status === 'not_configured' ? t('notConfigured') : t('unavailable')}</p>
        : <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Metric label={t('spend')} value={money(sum((p) => p.marketingMessagesSpend))} />
            <Metric label={t('deliveryRate')} value={percent(avg((p) => p.marketingMessagesDeliveryRate))} />
            <Metric label={t('readRate')} value={percent(avg((p) => p.marketingMessagesReadRate))} />
            <Metric label={t('clickRate')} value={percent(avg((p) => p.marketingMessagesLinkButtonClickRate))} />
            <Metric label={t('costPerDelivered')} value={money(avg((p) => p.marketingMessagesCostPerDelivered))} />
            <Metric label={t('costPerClick')} value={money(avg((p) => p.marketingMessagesCostPerLinkButtonClick))} />
          </div>
          {data.dataPoints.length === 0 && <p className="text-sm text-muted-foreground">{t('empty')}</p>}
          {reportedActions.length > 0 && <div className="mb-4 overflow-x-auto rounded-lg border border-border">
            <div className="border-b border-border px-3 py-2 text-sm font-medium">{t('actionsTitle')}</div>
            <table className="w-full min-w-[360px] text-left text-xs">
              <thead className="bg-muted/50 text-muted-foreground"><tr>
                <th className="px-3 py-2 font-medium">{t('actionType')}</th>
                <th className="px-3 py-2 text-right font-medium">{t('actionCount')}</th>
                <th className="px-3 py-2 text-right font-medium">{t('actionValue')}</th>
              </tr></thead>
              <tbody>{reportedActions.map(([actionType, totals]) => <tr key={actionType} className="border-t border-border">
                <th scope="row" className="px-3 py-2 font-medium text-foreground">{actionType.replace(/_/g, ' ')}</th>
                <td className="px-3 py-2 text-right tabular-nums">{totals.count === null ? t('notAvailable') : format.number(totals.count)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{money(totals.value)}</td>
              </tr>)}</tbody>
            </table>
          </div>}
          {data.campaignStatus === 'unavailable'
            ? <p className="mb-3 text-xs text-muted-foreground">{t('campaignsUnavailable')}</p>
            : campaigns.length === 0
              ? <p className="mb-3 text-xs text-muted-foreground">{t('campaignsEmpty')}</p>
              : <div className="mb-4 overflow-x-auto rounded-lg border border-border">
              <div className="border-b border-border px-3 py-2 text-sm font-medium">{t('campaignsTitle')}</div>
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead className="bg-muted/50 text-muted-foreground"><tr>
                  <th className="px-3 py-2 font-medium">{t('campaign')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('spend')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('deliveryRate')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('readRate')}</th>
                  <th className="px-3 py-2 text-right font-medium">{t('clickRate')}</th>
                </tr></thead>
                <tbody>{campaigns.map((campaign) => <tr key={campaign.campaignId} className="border-t border-border">
                  <th scope="row" className="px-3 py-2 font-medium text-foreground">{campaign.campaignName || campaign.campaignId}</th>
                  <td className="px-3 py-2 text-right tabular-nums">{money(campaign.marketingMessagesSpend)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{percent(campaign.marketingMessagesDeliveryRate)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{percent(campaign.marketingMessagesReadRate)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{percent(campaign.marketingMessagesLinkButtonClickRate)}</td>
                </tr>)}</tbody>
              </table>
              </div>}
          <p className="text-xs text-muted-foreground">{t('scopeNote')}</p>
        </>}
    </CardContent>
  </Card>
}

function Metric({ label, value }: { label: string; value: string }) {
  return <dl className="rounded-lg border border-border bg-muted/20 p-3"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-lg font-semibold tabular-nums text-foreground">{value}</dd></dl>
}
