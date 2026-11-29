import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  conversation: {
    id: '22222222-2222-4222-8222-222222222222', accountId: 'account-1', contactId: 'contact-1',
    channelConnectionId: 'connection-1', metaThreadControlStatus: 'unknown',
  },
  connection: {
    id: 'connection-1', platformAccountId: 'page-1', encryptedAccessToken: 'encrypted',
    tokenExpiresAt: null as Date | null,
    grantedPermissions: ['pages_messaging', 'pages_manage_metadata', 'pages_read_engagement'],
    connectionMetadata: { pageTasks: ['MESSAGING'] },
  },
  inbound: { senderId: 'customer-1' as string | null },
  identities: [{ externalId: 'customer-1' }],
  updates: [] as Record<string, unknown>[],
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmConversations: {
      findFirst: vi.fn(async () => h.conversation),
      updateMany: vi.fn(async (args: { data: Record<string, unknown> }) => { h.updates.push(args.data); return { count: 1 } }),
    },
    wacrmChannelConnection: { findFirst: vi.fn(async () => h.connection) },
    wacrmMessages: { findFirst: vi.fn(async () => h.inbound) },
    wacrmContactIdentity: { findMany: vi.fn(async () => h.identities) },
  },
}))
vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: () => 'access-token' }))

import { MetaOwnershipRefreshError, refreshMessengerConversationOwnership } from '@wacrm/lib/meta/refresh-conversation-ownership'

describe('refreshMessengerConversationOwnership', () => {
  beforeEach(() => {
    h.conversation.metaThreadControlStatus = 'unknown'
    h.connection.grantedPermissions = ['pages_messaging', 'pages_manage_metadata', 'pages_read_engagement']
    h.connection.connectionMetadata = { pageTasks: ['MESSAGING'] }
    h.inbound = { senderId: 'customer-1' }
    h.identities = [{ externalId: 'customer-1' }]
    h.updates = []
  })

  it('queries only the exact Messenger customer and updates confirmed ownership', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input))
      expect(url.pathname).toMatch(/\/page-1\/conversations$/)
      expect(url.searchParams.get('platform')).toBe('MESSENGER')
      expect(url.searchParams.get('user_id')).toBe('customer-1')
      expect(init?.headers).toMatchObject({ Authorization: 'Bearer access-token' })
      return Response.json({ data: [{ id: 'meta-thread-1', is_owner: true }] })
    })
    const result = await refreshMessengerConversationOwnership({
      accountId: 'account-1', conversationId: h.conversation.id, fetcher,
    })
    expect(result).toMatchObject({ supported: true, status: 'owned' })
    expect(h.updates).toEqual([expect.objectContaining({ metaThreadControlStatus: 'owned' })])
  })

  it('stores a confirmed non-owner state and never invents an owner app id', async () => {
    const result = await refreshMessengerConversationOwnership({
      accountId: 'account-1', conversationId: h.conversation.id,
      fetcher: vi.fn(async () => Response.json({ data: [{ id: 'meta-thread-1', is_owner: false }] })),
    })
    expect(result).toMatchObject({ supported: true, status: 'not_owned' })
    expect(h.updates[0]).toEqual({ metaThreadControlStatus: 'not_owned', metaThreadOwnerAppId: null })
  })

  it('leaves routing state unchanged when Meta does not return is_owner', async () => {
    const result = await refreshMessengerConversationOwnership({
      accountId: 'account-1', conversationId: h.conversation.id,
      fetcher: vi.fn(async () => Response.json({ data: [{ id: 'meta-thread-1' }] })),
    })
    expect(result).toMatchObject({ supported: false, status: 'unknown' })
    expect(h.updates).toHaveLength(0)
  })

  it('clears stale ownership confirmation if Meta rejects the routing permission check', async () => {
    await expect(refreshMessengerConversationOwnership({
      accountId: 'account-1', conversationId: h.conversation.id,
      fetcher: vi.fn(async () => Response.json({ error: { message: 'permission denied' } }, { status: 403 })),
    })).rejects.toMatchObject({ status: 403 })
    expect(h.updates).toEqual([{ metaThreadControlStatus: 'unknown', metaThreadOwnerAppId: null }])
  })

  it('does not query Meta when the exact customer identity is ambiguous', async () => {
    h.identities = [{ externalId: 'customer-1' }, { externalId: 'customer-2' }]
    h.inbound = { senderId: 'unlinked-customer' }
    const fetcher = vi.fn()
    const result = await refreshMessengerConversationOwnership({
      accountId: 'account-1', conversationId: h.conversation.id, fetcher,
    })
    expect(result).toMatchObject({ supported: false })
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('fails when the local conversation does not belong to this workspace', async () => {
    const { prisma } = await import('@/lib/prisma')
    vi.mocked(prisma.wacrmConversations.findFirst).mockResolvedValueOnce(null as never)
    await expect(refreshMessengerConversationOwnership({ accountId: 'wrong-account', conversationId: h.conversation.id }))
      .rejects.toBeInstanceOf(MetaOwnershipRefreshError)
  })
})
