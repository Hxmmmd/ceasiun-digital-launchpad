import { describe, expect, it } from 'vitest'
import { summarizeDealChannels } from './channel-attribution'

describe('summarizeDealChannels', () => {
  it('attributes deals only to the channel of their exact linked conversation', () => {
    const result = summarizeDealChannels([
      { conversation_id: 'wa-1', conversation_channel: 'whatsapp', status: 'won' },
      { conversation_id: 'ig-1', conversation_channel: 'instagram', status: 'lost' },
      { conversation_id: 'ms-1', conversation_channel: 'messenger', status: 'open' },
      { conversation_id: 'missing-1', conversation_channel: 'unknown', status: 'won' },
      { status: 'open' },
    ])

    expect(result).toEqual([
      { channel: 'whatsapp', deals: 1, open: 0, won: 1, lost: 0, winRate: 100 },
      { channel: 'instagram', deals: 1, open: 0, won: 0, lost: 1, winRate: 0 },
      { channel: 'messenger', deals: 1, open: 1, won: 0, lost: 0, winRate: null },
      { channel: 'unattributed', deals: 1, open: 1, won: 0, lost: 0, winRate: null },
      { channel: 'unknown', deals: 1, open: 0, won: 1, lost: 0, winRate: 100 },
    ])
  })

  it('does not count open deals as closed outcomes when calculating win rate', () => {
    expect(summarizeDealChannels([
      { conversation_channel: 'whatsapp', status: 'open' },
      { conversation_channel: 'whatsapp', status: 'won' },
    ])[0]).toEqual({ channel: 'whatsapp', deals: 2, open: 1, won: 1, lost: 0, winRate: 100 })
  })
})
