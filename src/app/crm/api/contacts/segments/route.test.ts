import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  accountId: 'account-1',
  rows: [] as Array<Record<string, unknown>>,
  count: 0,
  where: null as unknown,
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: h.accountId })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'internal' }, { status: 500 })),
}))
vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmContacts: {
      count: vi.fn(async (args: { where: unknown }) => { h.where = args.where; return h.count }),
      findMany: vi.fn(async (args: { where: unknown }) => { h.where = args.where; return h.rows }),
    },
  },
}))

import { GET } from './route'

describe('GET /api/contacts/segments', () => {
  beforeEach(() => { h.accountId = 'account-1'; h.rows = []; h.count = 0; h.where = null })

  it('filters by a channel identity or conversation within the active account', async () => {
    const response = await GET(new Request('https://crm.test/crm/api/contacts/segments?channel=instagram'))
    expect(response.status).toBe(200)
    expect(h.where).toMatchObject({
      accountId: 'account-1',
      OR: [
        { channel_identities: { some: { accountId: 'account-1', channel: 'instagram' } } },
        { conversations: { some: { accountId: 'account-1', channel: 'instagram' } } },
      ],
    })
    expect(await response.json()).toEqual({ contacts: [], totalCount: 0 })
  })

  it('combines tag and search filters and serializes linked tags', async () => {
    h.count = 1
    h.rows = [{
      id: 'contact-1', userId: 'user-1', accountId: 'account-1', phone: '+15551234567',
      name: 'Taylor', email: null, company: null, avatarUrl: null,
      createdAt: new Date('2026-11-20T00:00:00Z'), updatedAt: null,
      contact_tags: [{ tags: { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', name: 'VIP', color: '#123456' } }],
    }]
    const response = await GET(new Request('https://crm.test/crm/api/contacts/segments?channel=messenger&search=taylor&tag=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'))
    expect(response.status).toBe(200)
    expect(h.where).toMatchObject({
      accountId: 'account-1',
      contact_tags: { some: { tagId: { in: ['aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'] } } },
      AND: [{ OR: [
        { name: { contains: 'taylor', mode: 'insensitive' } },
        { phone: { contains: 'taylor' } },
        { email: { contains: 'taylor', mode: 'insensitive' } },
      ] }],
    })
    expect(await response.json()).toMatchObject({ totalCount: 1, contacts: [{ id: 'contact-1', tags: [{ id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', name: 'VIP' }] }] })
  })

  it('filters recent activity by channel across messages, social comments, and mentions', async () => {
    const response = await GET(new Request('https://crm.test?channel=instagram&activity=30d'))
    expect(response.status).toBe(200)
    const where = h.where as { AND: Array<Record<string, unknown>> }
    const recent = where.AND[0].OR as Array<Record<string, unknown>>
    expect(recent).toHaveLength(3)
    expect(recent[0]).toMatchObject({ conversations: { some: { accountId: 'account-1', channel: 'instagram' } } })
    expect(recent[1]).toMatchObject({ social_comments: { some: { accountId: 'account-1', channel: 'instagram' } } })
    expect(recent[2]).toMatchObject({ instagram_mentions: { some: { accountId: 'account-1' } } })
  })

  it('filters contacts by an employee assignment across scoped conversations and comments', async () => {
    const response = await GET(new Request('https://crm.test?channel=instagram&assignedTo=agent-2'))
    expect(response.status).toBe(200)
    const where = h.where as { AND: Array<Record<string, unknown>> }
    expect(where.AND[0]).toEqual({
      OR: [
        { conversations: { some: { accountId: 'account-1', channel: 'instagram', assignedAgentId: 'agent-2' } } },
        { social_comments: { some: { accountId: 'account-1', channel: 'instagram', assignedAgentId: 'agent-2' } } },
      ],
    })
  })

  it('supports unassigned-only segmentation and rejects an oversized employee ID', async () => {
    const response = await GET(new Request('https://crm.test?assignedTo=unassigned'))
    expect(response.status).toBe(200)
    const where = h.where as { AND: Array<Record<string, unknown>> }
    expect(where.AND[0]).toEqual({
      OR: [
        { conversations: { some: { accountId: 'account-1', assignedAgentId: null, assignedTeamId: null } } },
        { social_comments: { some: { accountId: 'account-1', assignedAgentId: null } } },
      ],
    })
    expect((await GET(new Request(`https://crm.test?assignedTo=${'a'.repeat(201)}`))).status).toBe(400)
  })

  it('filters by account-scoped pipeline stage and deal lifecycle on the same deal', async () => {
    const response = await GET(new Request('https://crm.test?stageId=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&dealStatus=won'))
    expect(response.status).toBe(200)
    const where = h.where as { AND: Array<Record<string, unknown>> }
    expect(where.AND[0]).toEqual({
      deals: { some: { accountId: 'account-1', stageId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', status: 'won' } },
    })
  })

  it('supports contacts with no pipeline deal and rejects a stage combined with that status', async () => {
    const response = await GET(new Request('https://crm.test?dealStatus=none'))
    expect(response.status).toBe(200)
    expect(h.where).toMatchObject({ AND: [{ deals: { none: { accountId: 'account-1' } } }] })
    expect((await GET(new Request('https://crm.test?stageId=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&dealStatus=none'))).status).toBe(400)
  })

  it('filters campaign membership through the active account broadcast', async () => {
    const response = await GET(new Request('https://crm.test?broadcastId=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'))
    expect(response.status).toBe(200)
    const where = h.where as { AND: Array<Record<string, unknown>> }
    expect(where.AND[0]).toEqual({
      broadcast_recipients: { some: { broadcastId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', broadcasts: { accountId: 'account-1' } } },
    })
    expect((await GET(new Request('https://crm.test?broadcastId=not-a-uuid'))).status).toBe(400)
  })

  it('filters by contact-created date bounds and rejects an inverted range', async () => {
    const response = await GET(new Request('https://crm.test?createdAfter=2026-11-01&createdBefore=2026-11-20'))
    expect(response.status).toBe(200)
    const where = h.where as { AND: Array<Record<string, unknown>> }
    expect(where.AND[0]).toEqual({
      createdAt: { gte: new Date('2026-11-01T00:00:00.000Z'), lte: new Date('2026-11-20T23:59:59.999Z') },
    })
    expect((await GET(new Request('https://crm.test?createdAfter=2026-11-20&createdBefore=2026-11-01'))).status).toBe(400)
  })

  it('can find contacts with no recorded interactions and rejects invalid activity filters', async () => {
    const response = await GET(new Request('https://crm.test?activity=never'))
    expect(response.status).toBe(200)
    const where = h.where as { accountId: string; AND: Array<Record<string, unknown>> }
    expect(where.accountId).toBe('account-1')
    expect(where.AND[0]).toMatchObject({
      conversations: { none: { accountId: 'account-1', lastMessageAt: { not: null } } },
      social_comments: { none: { accountId: 'account-1' } },
      instagram_mentions: { none: { accountId: 'account-1' } },
    })
    expect((await GET(new Request('https://crm.test?channel=instagram&activity=1d'))).status).toBe(400)
  })

  it('rejects unsupported channels, malformed tags, and unsafe page values', async () => {
    expect((await GET(new Request('https://crm.test?channel=email'))).status).toBe(400)
    expect((await GET(new Request('https://crm.test?channel=instagram&tag=vip'))).status).toBe(400)
    expect((await GET(new Request('https://crm.test?channel=instagram&page=-1'))).status).toBe(400)
  })
})
