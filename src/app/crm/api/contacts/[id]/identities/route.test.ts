import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  identity: {
    id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', accountId: 'account-1', channel: 'instagram',
    channelConnectionId: 'connection-1', contactId: 'previous-contact', externalId: 'ig-user-1',
    username: 'casey', displayName: 'Casey', channelConnection: { displayName: 'Brand IG' },
  },
  updates: [] as Array<{ table: string; args: unknown }>,
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: 'account-1', userId: 'agent-1' })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'internal' }, { status: 500 })),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmContacts: { findFirst: vi.fn(async () => ({ id: 'contact-1', userId: 'owner-1' })) },
    wacrmContactIdentity: {
      findFirst: vi.fn(async () => h.identity),
      findMany: vi.fn(async () => [
        { id: 'linked', contactId: '11111111-1111-4111-8111-111111111111', channel: 'messenger' },
        { id: 'available', contactId: 'previous-contact', channel: 'instagram' },
      ]),
      update: vi.fn(async (args: unknown) => { h.updates.push({ table: 'identity', args }); return {} }),
    },
    wacrmSocialComment: {
      updateMany: vi.fn(async (args: unknown) => { h.updates.push({ table: 'comments', args }); return { count: 2 } }),
    },
    wacrmConversations: {
      findMany: vi.fn(async () => [{ id: 'conversation-1' }]),
      updateMany: vi.fn(async (args: unknown) => { h.updates.push({ table: 'conversations', args }); return { count: 1 } }),
    },
    wacrmContactNotes: {
      create: vi.fn(async (args: unknown) => { h.updates.push({ table: 'note', args }); return {} }),
    },
    $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => callback({
      wacrmContactIdentity: { update: async (args: unknown) => { h.updates.push({ table: 'identity', args }); return {} } },
      wacrmSocialComment: { updateMany: async (args: unknown) => { h.updates.push({ table: 'comments', args }); return { count: 2 } } },
      wacrmConversations: {
        findMany: async () => [{ id: 'conversation-1' }],
        updateMany: async (args: unknown) => { h.updates.push({ table: 'conversations', args }); return { count: 1 } },
      },
      wacrmDeals: { updateMany: async (args: unknown) => { h.updates.push({ table: 'deals', args }); return { count: 1 } } },
      wacrmContactNotes: { create: async (args: unknown) => { h.updates.push({ table: 'note', args }); return {} } },
    })),
  },
}))

import { GET, POST } from './route'

const params = Promise.resolve({ id: '11111111-1111-4111-8111-111111111111' })

describe('contact channel identities API', () => {
  beforeEach(() => { h.updates = [] })

  it('lists linked and moveable identities within the authenticated account', async () => {
    const response = await GET(new Request('https://crm.test'), { params })
    const body = await response.json()
    expect(response.status).toBe(200)
    expect(body.linked).toHaveLength(1)
    expect(body.available).toHaveLength(1)
  })

  it('moves only the exact identity, its matching conversations, and comments to the target contact', async () => {
    const response = await POST(new Request('https://crm.test', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identity_id: h.identity.id }),
    }), { params })
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ linked: true, alreadyLinked: false })
    expect(h.updates.find((item) => item.table === 'identity')?.args).toMatchObject({
      where: { id: h.identity.id }, data: { contactId: '11111111-1111-4111-8111-111111111111' },
    })
    expect(h.updates.find((item) => item.table === 'comments')?.args).toMatchObject({
      where: { accountId: 'account-1', channel: 'instagram', channelConnectionId: 'connection-1', authorExternalId: 'ig-user-1' },
    })
    expect(h.updates.find((item) => item.table === 'conversations')?.args).toMatchObject({
      where: { accountId: 'account-1', id: { in: ['conversation-1'] } },
    })
    expect(h.updates.find((item) => item.table === 'deals')?.args).toMatchObject({
      where: { accountId: 'account-1', contactId: 'previous-contact', conversationId: { in: ['conversation-1'] } },
      data: { contactId: '11111111-1111-4111-8111-111111111111' },
    })
    expect(h.updates.find((item) => item.table === 'note')?.args).toMatchObject({
      data: { accountId: 'account-1', contactId: '11111111-1111-4111-8111-111111111111', userId: 'agent-1' },
    })
  })
})
