'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Facebook, Instagram, MessageCircle } from 'lucide-react'
import { getEnglish, getEnglishFormatter } from '@wacrm/lib/i18n/translate'
import { responseTargetRate } from '@wacrm/lib/dashboard/metric-format'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@wacrm/components/ui/card'
import { buttonVariants } from '@wacrm/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@wacrm/components/ui/select'
import { Skeleton } from './skeleton'
import type { OmnichannelMetrics, MetricChannel } from '@wacrm/lib/dashboard/omnichannel-metrics'

const CHANNEL_ICONS = { whatsapp: MessageCircle, instagram: Instagram, messenger: Facebook } as const

export function OmnichannelActivityCard({ days }: { days: number }) {
  const t = getEnglish('Dashboard.overview.omnichannel')
  const format = getEnglishFormatter()
  const [data, setData] = useState<OmnichannelMetrics | null>(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const [selectedChannel, setSelectedChannel] = useState<'all' | MetricChannel>('all')
  const [selectedEmployee, setSelectedEmployee] = useState('all')
  const [selectedTeam, setSelectedTeam] = useState('all')
  const [selectedCampaign, setSelectedCampaign] = useState('all')

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const response = await fetch(`/crm/api/analytics/omnichannel?days=${days}`, { cache: 'no-store' })
        const payload = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(payload.error ?? 'Could not load channel analytics.')
        if (!alive) return
        setData(payload as OmnichannelMetrics)
        setFailed(false)
      } catch {
        if (alive) setFailed(true)
      }
    }
    void load()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void load()
    }, 60_000)
    return () => { alive = false; window.clearInterval(timer) }
  }, [days, retry])

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>
          {t('description', { days })}
          {data && <span className="ml-2">{t('responseTarget', { minutes: data.responseTargetMinutes })}</span>}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data && <div className="mb-4 flex flex-wrap gap-3">
          <label className="grid gap-1 text-xs text-muted-foreground">
            {t('filterChannel')}
            <select aria-label={t('filterChannel')} value={selectedChannel} onChange={(event) => setSelectedChannel(event.target.value as 'all' | MetricChannel)} className="h-8 min-w-36 rounded-md border border-input bg-background px-2 text-foreground">
              <option value="all">{t('allChannels')}</option>
              {data.channels.map((item) => <option key={item.channel} value={item.channel}>{t(`channels.${item.channel}`)}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            {t('filterEmployee')}
            <select aria-label={t('filterEmployee')} value={selectedEmployee} onChange={(event) => setSelectedEmployee(event.target.value)} className="h-8 min-w-48 rounded-md border border-input bg-background px-2 text-foreground">
              <option value="all">{t('allEmployees')}</option>
              {data.employees.map((employee) => <option key={employee.employeeId} value={employee.employeeId}>{employee.name}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            {t('filterTeam')}
            <select aria-label={t('filterTeam')} value={selectedTeam} onChange={(event) => setSelectedTeam(event.target.value)} className="h-8 min-w-48 rounded-md border border-input bg-background px-2 text-foreground">
              <option value="all">{t('allTeams')}</option>
              {data.teams.map((team) => <option key={team.teamId} value={team.teamId}>{team.name}</option>)}
            </select>
          </label>
        </div>}
        {failed && data && <p className="mb-3 text-xs text-amber-700 dark:text-amber-400">{t('refreshFailed')}</p>}
        {failed && !data ? (
          <div className="flex min-h-28 flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm text-muted-foreground">{t('loadFailed')}</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)} className="text-sm font-medium text-primary hover:underline">
              {t('retry')}
            </button>
          </div>
        ) : !data ? (
          <div className="grid gap-3 md:grid-cols-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-36" />)}</div>
        ) : (
          <>
            <div className="grid gap-3 md:grid-cols-3">
              {data.channels.filter((channel) => selectedChannel === 'all' || selectedChannel === channel.channel).map((channel) => <ChannelPanel key={channel.channel} channel={channel.channel} values={channel} responseTargetMinutes={data.responseTargetMinutes} formatNumber={format.number} t={t} />)}
            </div>
            <CampaignPerformance
              values={data.campaigns}
              rows={data.campaignRows}
              selectedCampaign={selectedCampaign}
              onSelectCampaign={setSelectedCampaign}
              days={days}
              formatNumber={format.number}
              t={t}
            />
            <section className="mt-5">
              <h3 className="mb-2 text-sm font-semibold">{t('teamPerformance')}</h3>
              <p className="mb-3 text-xs text-muted-foreground">{t('teamPerformanceDescription')}</p>
              {data.teams.filter((team) => selectedTeam === 'all' || team.teamId === selectedTeam).length === 0
                ? <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">{t('noTeams')}</p>
                : <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full min-w-[440px] text-left text-xs">
                    <thead className="bg-muted/50 text-muted-foreground"><tr>
                      <th className="px-3 py-2 font-medium">{t('team')}</th>
                      <th className="px-3 py-2 text-right font-medium">{t('teamOpenAssigned')}</th>
                      {(['whatsapp', 'instagram', 'messenger'] as const).map((channel) => <th key={channel} className="px-3 py-2 text-right font-medium">{t(`channels.${channel}`)}</th>)}
                    </tr></thead>
                    <tbody>{data.teams.filter((team) => selectedTeam === 'all' || team.teamId === selectedTeam).map((team) => <tr key={team.teamId} className="border-t border-border">
                      <th scope="row" className="px-3 py-2 font-medium text-foreground">{team.name}</th>
                      <td className="px-3 py-2 text-right tabular-nums">{format.number(team.openAssignedConversations)}</td>
                      {(['whatsapp', 'instagram', 'messenger'] as const).map((channel) => <td key={channel} className="px-3 py-2 text-right tabular-nums">{format.number(team.channels.find((item) => item.channel === channel)?.openAssignedConversations ?? 0)}</td>)}
                    </tr>)}</tbody>
                  </table>
                </div>}
            </section>
            <section className="mt-5">
              <h3 className="mb-2 text-sm font-semibold">{t('employeePerformance')}</h3>
              <p className="mb-3 text-xs text-muted-foreground">{t('employeePerformanceDescription', { days })}</p>
              {data.employees.length === 0 ? <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">{t('noEmployees')}</p> : <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[620px] text-left text-xs">
                  <thead className="bg-muted/50 text-muted-foreground"><tr>
                    <th className="px-3 py-2 font-medium">{t('employee')}</th>
                    <th className="px-3 py-2 text-right font-medium">{t('openAssignedConversations')}</th>
                    <th className="px-3 py-2 text-right font-medium">{t('outgoingMessages')}</th>
                    <th className="px-3 py-2 text-right font-medium">{t('averageFirstHumanResponse')}</th>
                    <th className="px-3 py-2 text-right font-medium">{t('responsesWithinTarget')}</th>
                    <th className="px-3 py-2 text-right font-medium">{t('averageResolutionTime')}</th>
                  </tr></thead>
                  <tbody>{data.employees.filter((employee) => selectedEmployee === 'all' || employee.employeeId === selectedEmployee).map((employee) => {
                    const channels = selectedChannel === 'all' ? employee.channels : employee.channels.filter((channel) => channel.channel === selectedChannel)
                    const openAssignedConversations = channels.reduce((sum, channel) => sum + channel.openAssignedConversations, 0)
                    const successfulOutgoingMessages = channels.reduce((sum, channel) => sum + channel.successfulOutgoingMessages, 0)
                    const responseTotal = channels.reduce((sum, channel) => sum + (channel.averageFirstResponseSeconds ?? 0) * channel.firstResponses, 0)
                    const responseCount = channels.reduce((sum, channel) => sum + channel.firstResponses, 0)
                    const averageResponseSeconds = responseCount ? Math.round(responseTotal / responseCount) : null
                    const withinTargetCount = channels.reduce((sum, channel) => sum + channel.firstResponsesWithinTarget, 0)
                    const targetRate = responseTargetRate(withinTargetCount, responseCount)
                    const resolutionTotal = channels.reduce((sum, channel) => sum + (channel.averageResolutionSeconds ?? 0) * channel.resolvedConversations, 0)
                    const resolutionCount = channels.reduce((sum, channel) => sum + channel.resolvedConversations, 0)
                    const averageResolutionSeconds = resolutionCount ? Math.round(resolutionTotal / resolutionCount) : null
                    return <tr key={employee.employeeId} className="border-t border-border">
                      <th scope="row" className="px-3 py-2 font-medium text-foreground">{employee.name}</th>
                      <td className="px-3 py-2 text-right tabular-nums">{format.number(openAssignedConversations)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{format.number(successfulOutgoingMessages)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {averageResponseSeconds === null ? t('noResponseData') : formatDuration(averageResponseSeconds)}
                        <span className="ml-1 text-muted-foreground">({t('responseCount', { count: responseCount })})</span>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {targetRate === null ? t('noResponseData') : `${targetRate}%`}
                        <span className="ml-1 text-muted-foreground">({t('responseTargetDetail', { within: withinTargetCount, total: responseCount, minutes: data.responseTargetMinutes })})</span>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {averageResolutionSeconds === null ? t('noResolutionData') : formatDuration(averageResolutionSeconds)}
                        <span className="ml-1 text-muted-foreground">({t('resolutionCount', { count: resolutionCount })})</span>
                      </td>
                    </tr>
                  })}</tbody>
                </table>
              </div>}
            </section>
          </>
        )}
      </CardContent>
    </Card>
  )
}

function ChannelPanel({
  channel,
  values,
  responseTargetMinutes,
  formatNumber,
  t,
}: {
  channel: MetricChannel
  values: NonNullable<OmnichannelMetrics['channels'][number]>
  responseTargetMinutes: number
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
  t: ReturnType<typeof getEnglish>
}) {
  const Icon = CHANNEL_ICONS[channel]
  const targetRate = responseTargetRate(values.firstResponsesWithinTarget, values.firstResponses)
  return (
    <section className="rounded-lg border border-border bg-muted/20 p-3">
      <div className="mb-3 flex items-center gap-2 font-medium">
        <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
        <h3>{t(`channels.${channel}`)}</h3>
      </div>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        <Metric label={t('openConversations')} value={formatNumber(values.openConversations)} />
        <Metric label={t('incomingMessages')} value={formatNumber(values.incomingMessages)} />
        <Metric label={t('outgoingMessages')} value={formatNumber(values.outgoingMessages)} />
        <Metric label={t('resolvedConversations')} value={formatNumber(values.resolvedConversations)} />
        <Metric
          label={t('averageFirstHumanResponse')}
          value={values.averageFirstResponseSeconds === null ? t('noResponseData') : formatDuration(values.averageFirstResponseSeconds)}
          detail={t('responseCount', { count: values.firstResponses })}
        />
        <Metric
          label={t('responsesWithinTarget')}
          value={targetRate === null ? t('noResponseData') : `${targetRate}%`}
          detail={t('responseTargetDetail', { within: values.firstResponsesWithinTarget, total: values.firstResponses, minutes: responseTargetMinutes })}
        />
        <Metric
          label={t('averageResolutionTime')}
          value={values.averageResolutionSeconds === null ? t('noResolutionData') : formatDuration(values.averageResolutionSeconds)}
          detail={t('resolutionCount', { count: values.resolvedConversations })}
        />
        {channel !== 'whatsapp' && <>
          <Metric label={t('commentsReceived')} value={formatNumber(values.commentsReceived)} />
          <Metric label={t('commentRepliesSent')} value={formatNumber(values.commentRepliesSent)} />
        </>}
      </dl>
    </section>
  )
}

function CampaignPerformance({
  values,
  rows,
  selectedCampaign,
  onSelectCampaign,
  days,
  formatNumber,
  t,
}: {
  values: OmnichannelMetrics['campaigns']
  rows: OmnichannelMetrics['campaignRows']
  selectedCampaign: string
  onSelectCampaign: (id: string) => void
  days: number
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
  t: ReturnType<typeof getEnglish>
}) {
  const selectedRow = rows.find((row) => row.campaignId === selectedCampaign)
  const displayValues = selectedRow ?? values
  const percent = (value: number, total: number) =>
    total > 0 ? `${Math.round((value / total) * 100)}%` : t('noCampaignData')
  return (
    <section className="mt-5 rounded-lg border border-border p-3">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold">{t('campaignPerformance')}</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{t('campaignPeriod', { days })}</span>
          {rows.length > 0 && <Select value={selectedRow ? selectedCampaign : 'all'} onValueChange={(value) => onSelectCampaign(value ?? 'all')}>
            <SelectTrigger size="sm" className="max-w-52" aria-label={t('filterCampaign')}>
              <SelectValue>{selectedRow?.campaignName ?? t('allCampaigns')}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('allCampaigns')}</SelectItem>
              {rows.map((row) => <SelectItem key={row.campaignId} value={row.campaignId}>{row.campaignName}</SelectItem>)}
            </SelectContent>
          </Select>}
        </div>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">
        {t('campaignTotalsNote')}
      </p>
      {selectedRow && <Link href={`/crm/broadcasts/${selectedRow.campaignId}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
        {t('openCampaignDetails')}
      </Link>}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs sm:grid-cols-4 lg:grid-cols-7">
        <Metric label={t('campaignCount')} value={formatNumber(displayValues.campaigns)} />
        <Metric label={t('campaignRecipients')} value={formatNumber(displayValues.recipients)} />
        <Metric label={t('campaignSent')} value={formatNumber(displayValues.sent)} />
        <Metric label={t('campaignDelivered')} value={formatNumber(displayValues.delivered)} detail={percent(displayValues.delivered, displayValues.sent)} />
        <Metric label={t('campaignRead')} value={formatNumber(displayValues.read)} detail={percent(displayValues.read, displayValues.delivered)} />
        <Metric label={t('campaignReplied')} value={formatNumber(displayValues.replied)} detail={percent(displayValues.replied, displayValues.delivered)} />
        <Metric label={t('campaignFailed')} value={formatNumber(displayValues.failed)} />
      </dl>
    </section>
  )
}

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.round((seconds % 3600) / 60)
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`
}

function Metric({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return <div><dt className="text-muted-foreground">{label}</dt><dd className="mt-0.5 font-semibold tabular-nums">{value}</dd>{detail && <dd className="text-[10px] text-muted-foreground">{detail}</dd>}</div>
}
