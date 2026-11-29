import { describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  conversation: null as Record<string, unknown> | null,
  connection: null as Record<string, unknown> | null,
  lastInbound: null as Record<string, unknown> | null,
  identities: [] as Array<{ externalId: string }>,
  existingMessage: null as Record<string, unknown> | null,
  failedMessages: [] as unknown[],
  reauthUpdates: [] as unknown[],
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmConversations: { findFirst: vi.fn(async () => h.conversation) },
    wacrmChannelConnection: {
      findFirst: vi.fn(async () => h.connection),
      updateMany: vi.fn(async (args: unknown) => { h.reauthUpdates.push(args); return { count: 1 } }),
    },
    wacrmMessages: {
      findFirst: vi.fn(async () => h.lastInbound),
      findUnique: vi.fn(async () => h.existingMessage),
      create: vi.fn(async () => ({ id: 'pending-1', status: 'sending' })),
      update: vi.fn(async (args: unknown) => { h.failedMessages.push(args); return {} }),
    },
    wacrmContactIdentity: { findMany: vi.fn(async () => h.identities) },
  },
}))
vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: () => 'access-token' }))

import { prisma } from '@/lib/prisma'
import { buildMetaMediaMessage, isMetaAccessTokenRejected, MetaTextSendError, resolveSocialConversationRecipient, sendMetaMediaMessage, sendMetaTextMessage } from '@wacrm/lib/meta/send-text'

describe('isMetaAccessTokenRejected', () => {
  it('recognizes explicit invalid-token errors without mistaking other API failures', () => {
    expect(isMetaAccessTokenRejected({ error: { code: 190 } })).toBe(true)
    expect(isMetaAccessTokenRejected({ error: { code: '190' } })).toBe(true)
    expect(isMetaAccessTokenRejected({ error: { code: 10 } })).toBe(false)
    expect(isMetaAccessTokenRejected({ message_id: 'm-1' })).toBe(false)
  })
})

describe('resolveSocialConversationRecipient', () => {
  it('uses the exact customer identity seen in the conversation thread', () => {
    expect(resolveSocialConversationRecipient('customer-2', [
      { externalId: 'customer-1' },
      { externalId: 'customer-2' },
    ])).toBe('customer-2')
  })

  it('falls back only when exactly one identity is linked and refuses ambiguity', () => {
    expect(resolveSocialConversationRecipient(null, [{ externalId: 'customer-1' }])).toBe('customer-1')
    expect(resolveSocialConversationRecipient(null, [{ externalId: 'customer-1' }, { externalId: 'customer-2' }])).toBeNull()
    expect(resolveSocialConversationRecipient('unlinked-customer', [{ externalId: 'customer-1' }])).toBeNull()
  })
})

describe('buildMetaMediaMessage', () => {
  it('builds reusable Meta attachment payloads with optional captions', () => {
    expect(buildMetaMediaMessage('image', 'https://ceasiun.com/media/image.jpg', 'Hello')).toEqual({
      text: 'Hello',
      attachment: {
        type: 'image',
        payload: { url: 'https://ceasiun.com/media/image.jpg', is_reusable: true },
      },
    })
    expect(buildMetaMediaMessage('document', 'https://ceasiun.com/media/brief.pdf')).toEqual({
      attachment: {
        type: 'file',
        payload: { url: 'https://ceasiun.com/media/brief.pdf', is_reusable: true },
      },
    })
  })
})

describe('sendMetaTextMessage validation', () => {
  it('rejects blank messages before making database or Meta requests', async () => {
    await expect(sendMetaTextMessage({
      accountId: 'account-1', userId: 'agent-1', conversationId: 'conversation-1',
      clientMessageId: 'client-1', text: '  ',
    })).rejects.toMatchObject({ name: 'MetaTextSendError', status: 400 })
    expect(prisma.wacrmConversations.findFirst).not.toHaveBeenCalled()
  })

  it('enforces the social API UTF-8 byte limit before database access', async () => {
    const oversized = '🙂'.repeat(251)
    await expect(sendMetaTextMessage({
      accountId: 'account-1', userId: 'agent-1', conversationId: 'conversation-1',
      clientMessageId: 'client-2', text: oversized,
    })).rejects.toBeInstanceOf(MetaTextSendError)
    expect(prisma.wacrmConversations.findFirst).not.toHaveBeenCalled()
  })

  it('rejects attachment paths outside the authenticated account', async () => {
    await expect(sendMetaMediaMessage({
      accountId: 'account-1', userId: 'agent-1', conversationId: 'conversation-1',
      clientMessageId: 'client-3', kind: 'image', path: 'account-other/private/image.jpg',
    })).rejects.toMatchObject({ name: 'MetaTextSendError', status: 403 })
    expect(prisma.wacrmConversations.findFirst).not.toHaveBeenCalled()
  })
})

describe('sendMetaTextMessage token recovery', () => {
  it('marks an early Meta token revocation as requiring reconnection', async () => {
    const now = new Date('2026-11-23T12:00:00.000Z')
    h.conversation = {
      id: 'conversation-1', channel: 'messenger', contactId: 'contact-1',
      channelConnectionId: 'connection-1', lastInboundAt: new Date(now.getTime() - 60_000),
      metaAdMessagingWindowStartedAt: null, aiAutoreplyDisabled: false,
      metaThreadControlStatus: null,
    }
    h.connection = {
      id: 'connection-1', channel: 'messenger', platformAccountId: '123456789',
      encryptedAccessToken: 'encrypted', tokenExpiresAt: null,
      grantedPermissions: ['pages_messaging'],
    }
    h.lastInbound = { senderId: 'customer-1' }
    h.identities = [{ externalId: 'customer-1' }]
    h.existingMessage = null
    h.failedMessages = []
    h.reauthUpdates = []

    await expect(sendMetaTextMessage({
      accountId: 'account-1', userId: 'agent-1', conversationId: 'conversation-1',
      clientMessageId: 'client-token-revoked', text: 'Hello', now,
      fetcher: vi.fn(async () => new Response(JSON.stringify({ error: { code: 190 } }), { status: 401 })),
    })).rejects.toMatchObject({
      name: 'MetaTextSendError',
      status: 409,
      message: expect.stringContaining('Reconnect this account'),
    })

    expect(h.failedMessages).toEqual([{
      where: { id: 'pending-1' },
      data: { status: 'failed' },
    }])
    expect(h.reauthUpdates).toHaveLength(1)
    expect(h.reauthUpdates[0]).toMatchObject({
      where: { id: 'connection-1', accountId: 'account-1', status: 'connected' },
      data: { status: 'reauth_required' },
    })
  })
})
