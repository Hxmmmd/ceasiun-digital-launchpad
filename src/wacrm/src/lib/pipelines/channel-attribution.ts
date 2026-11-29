import type { Deal } from '@wacrm/types'

export const DEAL_SOURCE_CHANNELS = [
  'whatsapp',
  'instagram',
  'messenger',
  'unattributed',
  'unknown',
] as const

export type DealSourceChannel = (typeof DEAL_SOURCE_CHANNELS)[number]

export interface DealChannelMetric {
  channel: DealSourceChannel
  deals: number
  open: number
  won: number
  lost: number
  winRate: number | null
}

export function summarizeDealChannels(
  deals: Pick<Deal, 'conversation_id' | 'conversation_channel' | 'status'>[],
): DealChannelMetric[] {
  const totals = new Map<DealSourceChannel, Omit<DealChannelMetric, 'channel' | 'winRate'>>(
    DEAL_SOURCE_CHANNELS.map((channel) => [channel, { deals: 0, open: 0, won: 0, lost: 0 }]),
  )

  for (const deal of deals) {
    const candidate = deal.conversation_channel
    const channel: DealSourceChannel = DEAL_SOURCE_CHANNELS.includes(candidate as DealSourceChannel)
      ? candidate as DealSourceChannel
      : deal.conversation_id ? 'unknown' : 'unattributed'
    const total = totals.get(channel)!
    total.deals += 1
    if (deal.status === 'won') total.won += 1
    else if (deal.status === 'lost') total.lost += 1
    else total.open += 1
  }

  return DEAL_SOURCE_CHANNELS.map((channel) => {
    const total = totals.get(channel)!
    const closed = total.won + total.lost
    return {
      channel,
      ...total,
      winRate: closed ? Math.round((total.won / closed) * 100) : null,
    }
  })
}
