import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  comment: {
    id: 'local-comment-1', accountId: 'account-1', channel: 'instagram',
    channelConnectionId: 'connection-1', externalCommentId: '178123456789',
    mediaId: '178987654321', mediaUrl: 'https://instagram.com/p/test', mediaType: 'FEED',
    parentCommentId: null, parentExternalCommentId: null, contactId: 'contact-1',
    authorExternalId: 'customer-1', authorUsername: 'casey', authorName: null,
    text: 'Price?', status: 'open', canReply: true, canPrivateReply: true, privateReplySentAt: null, externalCreatedAt: new Date('2026-11-20T10:00:00Z'),
    channelConnection: {
      id: 'connection-1', accountId: 'account-1', channel: 'instagram', platformAccountId: '178000000001',
      displayName: 'Ceasiun IG', encryptedAccessToken: 'encrypted', tokenExpiresAt: null,
      grantedPermissions: ['instagram_business_manage_comments'], status: 'connected',
    },
  } as Record<string, unknown>,
  actionStatus: 'processing',
  createFailsDuplicate: false,
  fetchCalls: [] as { url: string; init?: RequestInit }[],
  commentUpdates: [] as Record<string, unknown>[],
  replyCreates: [] as Record<string, unknown>[],
  actionUpdates: [] as Record<string, unknown>[],
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmSocialComment: {
      findFirst: vi.fn(async () => h.comment),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => {
        h.commentUpdates.push(args.data)
        return { ...h.comment, ...args.data }
      }),
      updateMany: vi.fn(async (args: { data: Record<string, unknown> }) => {
        h.commentUpdates.push(args.data)
        return { count: 1 }
      }),
      upsert: vi.fn(async (args: { create: Record<string, unknown> }) => {
        h.replyCreates.push(args.create)
        return { id: 'local-reply-1' }
      }),
    },
    wacrmSocialCommentAction: {
      create: vi.fn(async () => {
        if (h.createFailsDuplicate) throw { code: 'P2002' }
        return { id: 'action-1', status: h.actionStatus }
      }),
      findUnique: vi.fn(async () => ({ id: 'action-1', status: h.actionStatus })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => {
        h.actionUpdates.push(args.data)
        return { id: 'action-1', ...args.data }
      }),
      updateMany: vi.fn(async () => ({ count: 2 })),
    },
    $transaction: vi.fn(async (input: unknown) => Array.isArray(input)
      ? Promise.all(input as Promise<unknown>[])
      : (input as (tx: unknown) => Promise<unknown>)({
        wacrmSocialComment: {
          update: vi.fn(async (args: { data: Record<string, unknown> }) => {
            h.commentUpdates.push(args.data)
            return { id: 'local-comment-1', ...args.data }
          }),
          upsert: vi.fn(async (args: { create: Record<string, unknown> }) => {
            h.replyCreates.push(args.create)
            return { id: 'local-reply-1' }
          }),
        },
        wacrmSocialCommentAction: {
          update: vi.fn(async (args: { data: Record<string, unknown> }) => {
            h.actionUpdates.push(args.data)
            return { id: 'action-1', ...args.data }
          }),
        },
      })),
  },
}))

vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: () => 'token-secret' }))

import { performSocialCommentAction, recoverStaleSocialCommentActions } from '@wacrm/lib/meta/comment-actions'

const base = {
  accountId: 'account-1', userId: 'agent-1', commentId: 'local-comment-1',
  clientActionId: '123e4567-e89b-42d3-a456-426614174000',
}

describe('performSocialCommentAction', () => {
  beforeEach(() => {
    h.comment = {
      id: 'local-comment-1', accountId: 'account-1', channel: 'instagram',
      channelConnectionId: 'connection-1', externalCommentId: '178123456789',
      mediaId: '178987654321', mediaUrl: 'https://instagram.com/p/test', mediaType: 'FEED',
      parentCommentId: null, parentExternalCommentId: null, contactId: 'contact-1',
      authorExternalId: 'customer-1', authorUsername: 'casey', authorName: null,
      text: 'Price?', status: 'open', canReply: true, canPrivateReply: true, privateReplySentAt: null, externalCreatedAt: new Date('2026-11-20T10:00:00Z'),
      channelConnection: {
        id: 'connection-1', accountId: 'account-1', channel: 'instagram', platformAccountId: '178000000001',
        displayName: 'Ceasiun IG', encryptedAccessToken: 'encrypted', tokenExpiresAt: null,
        grantedPermissions: ['instagram_business_manage_comments'], status: 'connected',
      },
    }
    h.actionStatus = 'processing'
    h.createFailsDuplicate = false
    h.fetchCalls = []
    h.commentUpdates = []
    h.replyCreates = []
    h.actionUpdates = []
  })

  it('posts an Instagram public reply and stores it as a child comment', async () => {
    const result = await performSocialCommentAction({
      ...base, action: 'reply', text: 'Please send us a DM.',
      fetcher: async (url, init) => {
        h.fetchCalls.push({ url: String(url), init })
        return new Response(JSON.stringify({ id: '178555555555' }), { status: 200 })
      },
    })
    expect(result.deliveryPending).toBe(false)
    expect(h.fetchCalls[0].url).toBe('https://graph.instagram.com/v27.0/178123456789/replies')
    expect(h.fetchCalls[0].init?.headers).toMatchObject({ Authorization: 'Bearer token-secret' })
    expect(JSON.parse(String(h.fetchCalls[0].init?.body))).toEqual({ message: 'Please send us a DM.' })
    expect(h.replyCreates[0]).toMatchObject({
      externalCommentId: '178555555555', parentCommentId: 'local-comment-1',
      parentExternalCommentId: '178123456789', contactId: 'contact-1',
    })
    expect(h.actionUpdates.at(-1)).toMatchObject({ status: 'completed', externalId: '178555555555' })
  })

  it('sends one Instagram private reply using the comment ID and reserves eligibility first', async () => {
    const now = new Date('2026-11-21T11:00:00Z')
    h.comment.channelConnection = {
      ...h.comment.channelConnection as object,
      grantedPermissions: ['instagram_business_manage_messages'],
    }
    const result = await performSocialCommentAction({
      ...base, action: 'private_reply', text: 'Thanks for your comment.', now,
      fetcher: async (url, init) => {
        h.fetchCalls.push({ url: String(url), init })
        return new Response(JSON.stringify({ recipient_id: 'customer-1', message_id: 'ig-message-1' }), { status: 200 })
      },
    })
    expect(result.deliveryPending).toBe(false)
    expect(h.commentUpdates[0]).toMatchObject({ privateReplySentAt: now, canPrivateReply: false })
    expect(h.fetchCalls[0].url).toBe('https://graph.instagram.com/v27.0/178000000001/messages')
    expect(JSON.parse(String(h.fetchCalls[0].init?.body))).toEqual({
      recipient: { comment_id: '178123456789' },
      message: { text: 'Thanks for your comment.' },
    })
    expect(h.replyCreates).toHaveLength(0)
    expect(h.actionUpdates.at(-1)).toMatchObject({ status: 'completed', externalId: 'ig-message-1' })
  })

  it('blocks Instagram private replies at the seven-day boundary', async () => {
    const now = new Date('2026-11-21T10:00:00Z')
    h.comment.externalCreatedAt = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    h.comment.channelConnection = {
      ...h.comment.channelConnection as object,
      grantedPermissions: ['instagram_business_manage_messages'],
    }
    await expect(performSocialCommentAction({
      ...base, action: 'private_reply', text: 'Thanks.', now,
      fetcher: async () => { throw new Error('must not send after eligibility window') },
    })).rejects.toMatchObject({ name: 'SocialCommentActionError', status: 422 })
    expect(h.commentUpdates).toHaveLength(0)
    expect(h.actionUpdates.at(-1)).toMatchObject({ status: 'failed' })
  })

  it('does not send a second private reply after a reservation exists', async () => {
    h.comment.privateReplySentAt = new Date('2026-11-21T09:00:00Z')
    h.comment.channelConnection = {
      ...h.comment.channelConnection as object,
      grantedPermissions: ['instagram_business_manage_messages'],
    }
    await expect(performSocialCommentAction({
      ...base, action: 'private_reply', text: 'Another message.', now: new Date('2026-11-21T11:00:00Z'),
      fetcher: async () => { throw new Error('must not send twice') },
    })).rejects.toMatchObject({ name: 'SocialCommentActionError', status: 409 })
    expect(h.fetchCalls).toHaveLength(0)
    expect(h.actionUpdates.at(-1)).toMatchObject({ status: 'failed' })
  })

  it('sends a Messenger private reply through the Page Messages recipient comment_id', async () => {
    h.comment.channel = 'messenger'
    h.comment.canPrivateReply = null
    h.comment.channelConnection = {
      ...h.comment.channelConnection as object,
      channel: 'messenger',
      platformAccountId: '12345678901',
      grantedPermissions: ['pages_messaging'],
    }
    await performSocialCommentAction({
      ...base, action: 'private_reply', text: 'Thanks for your comment.',
      fetcher: async (url, init) => {
        h.fetchCalls.push({ url: String(url), init })
        return new Response(JSON.stringify({ message_id: 'fb-private-message-1', recipient_id: 'customer-1' }), { status: 200 })
      },
    })
    expect(h.fetchCalls).toHaveLength(1)
    expect(h.fetchCalls[0].url).toBe('https://graph.facebook.com/v27.0/12345678901/messages')
    expect(JSON.parse(String(h.fetchCalls[0].init?.body))).toEqual({
      recipient: { comment_id: '178123456789' },
      message: { text: 'Thanks for your comment.' },
    })
    expect(h.actionUpdates.at(-1)).toMatchObject({ status: 'completed', externalId: 'fb-private-message-1' })
  })

  it('uses the Facebook Page hide field and records successful moderation', async () => {
    h.comment.channel = 'messenger'
    h.comment.channelConnection = {
      id: 'connection-1', accountId: 'account-1', channel: 'messenger', platformAccountId: '12345678901',
      displayName: 'Ceasiun Page', encryptedAccessToken: 'encrypted', tokenExpiresAt: null,
      grantedPermissions: ['pages_manage_engagement'], status: 'connected',
    }
    await performSocialCommentAction({
      ...base, action: 'hide',
      fetcher: async (url, init) => {
        h.fetchCalls.push({ url: String(url), init })
        return new Response(JSON.stringify({ success: true }), { status: 200 })
      },
    })
    expect(h.fetchCalls[0].url).toBe('https://graph.facebook.com/v27.0/178123456789')
    expect(JSON.parse(String(h.fetchCalls[0].init?.body))).toEqual({ is_hidden: true })
    expect(h.commentUpdates[0]).toMatchObject({ status: 'hidden' })
  })

  it('disables comments on supported Instagram media through the media endpoint', async () => {
    await performSocialCommentAction({
      ...base, action: 'disable_comments',
      fetcher: async (url, init) => {
        h.fetchCalls.push({ url: String(url), init })
        return Response.json({ success: true })
      },
    })
    expect(h.fetchCalls[0].url).toBe('https://graph.instagram.com/v27.0/178987654321')
    expect(JSON.parse(String(h.fetchCalls[0].init?.body))).toEqual({ comment_enabled: false })
    expect(h.actionUpdates.at(-1)).toMatchObject({ status: 'completed' })
  })

  it('refuses Instagram media controls when the media type is unknown or Live', async () => {
    h.comment.mediaType = 'LIVE'
    await expect(performSocialCommentAction({ ...base, action: 'disable_comments' }))
      .rejects.toMatchObject({ name: 'SocialCommentActionError', status: 422 })
    expect(h.fetchCalls).toHaveLength(0)
  })

  it('keeps an ambiguous action pending and never replays the same action key', async () => {
    const first = await performSocialCommentAction({
      ...base, action: 'reply', text: 'Hello',
      fetcher: async () => { throw new Error('socket closed after request') },
    })
    expect(first.deliveryPending).toBe(true)
    h.createFailsDuplicate = true
    const duplicate = await performSocialCommentAction({
      ...base, action: 'reply', text: 'Hello',
      fetcher: async () => { throw new Error('must not resend') },
    })
    expect(duplicate.duplicate).toBe(true)
    expect(duplicate.deliveryPending).toBe(true)
  })
})

describe('recoverStaleSocialCommentActions', () => {
  it('marks interrupted actions unknown without resending them', async () => {
    const now = new Date('2026-11-21T12:00:00Z')
    await expect(recoverStaleSocialCommentActions(now)).resolves.toBe(2)
    const updateMany = vi.mocked((await import('@/lib/prisma')).prisma.wacrmSocialCommentAction.updateMany)
    expect(updateMany).toHaveBeenCalledWith({
      where: { status: { in: ['processing', 'pending'] }, updatedAt: { lt: new Date('2026-11-21T11:55:00Z') } },
      data: { status: 'unknown', updatedAt: now },
    })
  })
})
