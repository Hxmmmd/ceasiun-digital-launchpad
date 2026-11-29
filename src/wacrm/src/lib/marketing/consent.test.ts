import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  rows: [] as Array<Record<string, unknown>>,
  args: null as unknown,
  createArgs: null as unknown,
  createCount: 1,
}))

vi.mock('@/lib/prisma', () => ({
  prisma: { wacrmMarketingConsent: {
    findMany: vi.fn(async (args: unknown) => { h.args = args; return h.rows }),
    createMany: vi.fn(async (args: unknown) => { h.createArgs = args; return { count: h.createCount } }),
  } },
}))

import {
  hasActiveMarketingConsent,
  isWhatsAppMarketingOptOut,
  loadLatestMarketingConsents,
  recordWhatsAppMarketingOptOut,
} from './consent'

describe('marketing consent ledger', () => {
  beforeEach(() => { h.rows = []; h.args = null; h.createArgs = null; h.createCount = 1 })

  it('uses the newest append-only record per exact contact and channel', async () => {
    h.rows = [
      { contactId: 'c1', channel: 'whatsapp', status: 'revoked', occurredAt: new Date('2026-11-21') },
      { contactId: 'c1', channel: 'whatsapp', status: 'granted', occurredAt: new Date('2026-11-20') },
      { contactId: 'c1', channel: 'instagram', status: 'granted', occurredAt: new Date('2026-11-19') },
    ]

    const latest = await loadLatestMarketingConsents('a1', ['c1', 'c1'])

    expect(h.args).toMatchObject({ where: { accountId: 'a1', contactId: { in: ['c1'] }, purpose: 'marketing' } })
    expect(latest.get('c1:whatsapp')?.status).toBe('revoked')
    expect(latest.get('c1:instagram')?.status).toBe('granted')
  })

  it('requires a recorded grant for that exact channel', async () => {
    h.rows = [{ contactId: 'c1', channel: 'whatsapp', status: 'granted', occurredAt: new Date() }]
    await expect(hasActiveMarketingConsent('a1', 'c1', 'whatsapp')).resolves.toBe(true)
    await expect(hasActiveMarketingConsent('a1', 'c1', 'messenger')).resolves.toBe(false)
    expect(h.args).toMatchObject({ where: { accountId: 'a1' } })
  })

  it.each(['STOP', 'Stop!', ' stop all ', 'UNSUBSCRIBE.', 'Cancel', 'END', 'QUIT', 'Remove'])(
    'recognizes a standalone opt-out command: %s', (text) => {
      expect(isWhatsAppMarketingOptOut(text)).toBe(true)
    },
  )

  it.each(['please stop sending promotions', 'stopwatch', 'cancel my appointment', 'start'])(
    'does not revoke consent for unrelated text: %s', (text) => {
      expect(isWhatsAppMarketingOptOut(text)).toBe(false)
    },
  )

  it('records an idempotent, account/contact scoped WhatsApp revocation', async () => {
    const occurredAt = new Date('2026-11-23T10:00:00Z')
    await expect(recordWhatsAppMarketingOptOut({
      accountId: 'a1', contactId: 'c1', messageId: 'wamid.optout-1', occurredAt,
    })).resolves.toBe(true)

    expect(h.createArgs).toEqual({
      data: [{
        accountId: 'a1', contactId: 'c1', channel: 'whatsapp', purpose: 'marketing',
        status: 'revoked', source: 'whatsapp_inbound_keyword', evidenceRef: 'wamid.optout-1',
        idempotencyKey: 'wamid.optout-1', occurredAt, capturedBy: null,
      }],
      skipDuplicates: true,
    })
  })

  it('treats a duplicate provider message as an already-recorded opt-out', async () => {
    h.createCount = 0
    await expect(recordWhatsAppMarketingOptOut({
      accountId: 'a1', contactId: 'c1', messageId: 'wamid.optout-1', occurredAt: new Date(),
    })).resolves.toBe(false)
  })
})
