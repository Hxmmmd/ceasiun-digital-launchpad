'use client'

import { useEffect, useState } from 'react'
import { getEnglish, getEnglishFormatter } from '@wacrm/lib/i18n/translate'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wacrm/components/ui/card'
import { Skeleton } from './skeleton'

interface MarketingInsights {
  status: 'available' | 'not_configured' | 'unavailable'
  days: number
  currency: string | null
  dataPoints: Array<{
    start: number
    end: number
    conversations: number | null
    cost: number | null
  }>
}

export function WhatsAppMarketingInsightsCard({ days }: { days: number }) {
  const t = getEnglish('Dashboard.overview.whatsappMarketingInsights')
  const format = getEnglishFormatter()
  const [data, setData] = useState<MarketingInsights | null>(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const response = await fetch(`/crm/api/analytics/whatsapp-marketing?days=${days}`, { cache: 'no-store' })
        const payload = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(payload.error ?? 'Could not load WhatsApp marketing insights.')
        if (!alive) return
        setData(payload as MarketingInsights)
        setFailed(false)
      } catch {
        if (alive) setFailed(true)
      }
    }
    void load()
    return () => { alive = false }
  }, [days, retry])

  const totalConversations = data?.dataPoints.reduce((sum, point) => sum + (point.conversations ?? 0), 0) ?? 0
  const costs = data?.dataPoints.map((point) => point.cost).filter((cost): cost is number => cost !== null) ?? []
  const totalCost = costs.length ? costs.reduce((sum, cost) => sum + cost, 0) : null

  function formatCost(cost: number | null) {
    if (cost === null) return t('notAvailable')
    if (!data?.currency) return format.number(cost)
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: data.currency }).format(cost)
    } catch {
      return `${format.number(cost)} ${data.currency}`
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t('description', { days })}</CardDescription>
      </CardHeader>
      <CardContent>
        {failed && data && <p className="mb-3 text-xs text-amber-700 dark:text-amber-400">{t('refreshFailed')}</p>}
        {failed && !data ? (
          <div className="flex min-h-24 flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm text-muted-foreground">{t('loadFailed')}</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)} className="text-sm font-medium text-primary hover:underline">{t('retry')}</button>
          </div>
        ) : !data ? (
          <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-20" /><Skeleton className="h-20" /></div>
        ) : data.status === 'not_configured' ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">{t('notConfigured')}</p>
        ) : data.status === 'unavailable' ? (
          <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">{t('unavailable')}</p>
        ) : (
          <>
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
              <Metric label={t('conversations')} value={format.number(totalConversations)} />
              <Metric label={t('cost', { currency: data.currency ?? '' })} value={formatCost(totalCost)} />
            </div>
            {data.dataPoints.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t('empty')}</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[360px] text-left text-xs">
                  <thead className="bg-muted/50 text-muted-foreground"><tr>
                    <th className="px-3 py-2 font-medium">{t('day')}</th>
                    <th className="px-3 py-2 text-right font-medium">{t('conversations')}</th>
                    <th className="px-3 py-2 text-right font-medium">{t('cost', { currency: data.currency ?? '' })}</th>
                  </tr></thead>
                  <tbody>{data.dataPoints.map((point) => <tr key={point.start} className="border-t border-border">
                    <th scope="row" className="px-3 py-2 font-medium text-foreground">{new Date(point.start * 1000).toLocaleDateString()}</th>
                    <td className="px-3 py-2 text-right tabular-nums">{point.conversations === null ? t('notAvailable') : format.number(point.conversations)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatCost(point.cost)}</td>
                  </tr>)}</tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs text-muted-foreground">{t('scopeNote')}</p>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return <dl className="rounded-lg border border-border bg-muted/20 p-3">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="mt-1 text-lg font-semibold tabular-nums text-foreground">{value}</dd>
  </dl>
}
