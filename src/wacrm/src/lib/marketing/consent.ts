import { prisma } from '@/lib/prisma'

export type ConsentChannel = 'whatsapp' | 'instagram' | 'messenger'
export type ConsentStatus = 'granted' | 'revoked'

const WHATSAPP_MARKETING_OPT_OUT_COMMANDS = new Set([
  'stop',
  'stop all',
  'unsubscribe',
  'cancel',
  'end',
  'quit',
  'remove',
])

/** Match only a standalone customer opt-out command, never a sentence mention. */
export function isWhatsAppMarketingOptOut(text: string): boolean {
  const command = text
    .normalize('NFKC')
    .trim()
    .replace(/[.!?。！？，,;:]+$/u, '')
    .trim()
    .toLocaleLowerCase('en-US')
  return WHATSAPP_MARKETING_OPT_OUT_COMMANDS.has(command)
}

/** Record Meta inbound opt-outs as idempotent, auditable consent events. */
export async function recordWhatsAppMarketingOptOut(input: {
  accountId: string
  contactId: string
  messageId: string
  occurredAt: Date
}): Promise<boolean> {
  const result = await prisma.wacrmMarketingConsent.createMany({
    data: [{
      accountId: input.accountId,
      contactId: input.contactId,
      channel: 'whatsapp',
      purpose: 'marketing',
      status: 'revoked',
      source: 'whatsapp_inbound_keyword',
      evidenceRef: input.messageId,
      idempotencyKey: input.messageId,
      occurredAt: input.occurredAt,
      capturedBy: null,
    }],
    skipDuplicates: true,
  })
  return result.count > 0
}

export interface LatestConsent {
  channel: ConsentChannel
  status: ConsentStatus
  occurredAt: Date
}

export async function loadLatestMarketingConsents(
  accountId: string,
  contactIds: string[],
): Promise<Map<string, LatestConsent>> {
  const ids = [...new Set(contactIds)]
  if (!ids.length) return new Map()

  const rows = await prisma.wacrmMarketingConsent.findMany({
    where: { accountId, contactId: { in: ids }, purpose: 'marketing' },
    select: { contactId: true, channel: true, status: true, occurredAt: true },
    orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }],
  })

  const latest = new Map<string, LatestConsent>()
  for (const row of rows) {
    const key = `${row.contactId}:${row.channel}`
    if (latest.has(key)) continue
    if (!['whatsapp', 'instagram', 'messenger'].includes(row.channel)) continue
    if (row.status !== 'granted' && row.status !== 'revoked') continue
    latest.set(key, {
      channel: row.channel as ConsentChannel,
      status: row.status,
      occurredAt: row.occurredAt,
    })
  }
  return latest
}

export async function hasActiveMarketingConsent(
  accountId: string,
  contactId: string,
  channel: ConsentChannel,
): Promise<boolean> {
  if (!accountId || !contactId) return false
  const latest = await loadLatestMarketingConsents(accountId, [contactId])
  return latest.get(`${contactId}:${channel}`)?.status === 'granted'
}
