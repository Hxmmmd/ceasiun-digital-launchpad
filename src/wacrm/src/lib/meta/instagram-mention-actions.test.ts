import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  mention: {
    id: '22222222-2222-4222-8222-222222222222', accountId: 'account-1', connectionId: 'connection-1',
    type: 'comment', externalId: 'comment-1', mediaId: 'media-1', replyStatus: 'open',
    connection: {
      id: 'connection-1', platformAccountId: 'ig-user-1', encryptedAccessToken: 'encrypted',
      tokenExpiresAt: null as Date | null, grantedPermissions: ['instagram_business_manage_comments'], status: 'connected',
    },
  },
  updates: [] as Record<string, unknown>[],
  lookups: [] as Record<string, unknown>[],
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmInstagramMention: {
      findFirst: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.lookups.push(args.where)
        return h.mention
      }),
      updateMany: vi.fn(async (args: { data: Record<string, unknown>; where: Record<string, unknown> }) => {
        h.updates.push(args.data)
        if (args.where.replyStatus === 'open') return { count: h.mention.replyStatus === 'open' ? 1 : 0 }
        return { count: 1 }
      }),
    },
  },
}))
vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: () => 'access-token' }))

import { InstagramMentionActionError, recoverStaleInstagramMentionReplies, replyToInstagramMention } from '@wacrm/lib/meta/instagram-mention-actions'

describe('replyToInstagramMention', () => {
  beforeEach(() => {
    h.mention.replyStatus = 'open'
    h.updates = []
    h.lookups = []
  })

  it('sends comment mentions through the Instagram mentions edge and stores the resulting reply', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input))
      expect(url.pathname).toMatch(/\/ig-user-1\/mentions$/)
      expect(url.searchParams.get('media_id')).toBe('media-1')
      expect(url.searchParams.get('comment_id')).toBe('comment-1')
      expect(url.searchParams.get('message')).toBe('Thanks!')
      return Response.json({ id: 'reply-1' })
    })
    const result = await replyToInstagramMention({
      accountId: 'account-1', mentionId: h.mention.id,
      connectionId: 'connection-1', mentionKey: 'mention-event-1',
      text: ' Thanks! ', fetcher,
    })
    expect(result).toMatchObject({ status: 'completed', replyExternalId: 'reply-1' })
    expect(h.lookups[0]).toMatchObject({
      id: h.mention.id, accountId: 'account-1', connectionId: 'connection-1', mentionKey: 'mention-event-1',
    })
    expect(h.updates).toEqual([
      { replyStatus: 'sending', replyText: 'Thanks!' },
      expect.objectContaining({ replyStatus: 'completed', replyExternalId: 'reply-1' }),
    ])
  })

  it('sends caption mentions without a comment_id', async () => {
    h.mention.type = 'caption'
    h.mention.externalId = 'media-1'
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      expect(new URL(String(input)).searchParams.has('comment_id')).toBe(false)
      return Response.json({ id: 'reply-2' })
    })
    await replyToInstagramMention({ accountId: 'account-1', mentionId: h.mention.id, text: 'Hello', fetcher })
    expect(fetcher).toHaveBeenCalledOnce()
  })

  it('records ambiguous sends as unknown and refuses automatic replay', async () => {
    const result = await replyToInstagramMention({
      accountId: 'account-1', mentionId: h.mention.id, text: 'Hello',
      fetcher: vi.fn(async () => { throw new Error('network lost') }),
    })
    expect(result).toMatchObject({ status: 'unknown', deliveryPending: true })
    h.mention.replyStatus = 'unknown'
    await expect(replyToInstagramMention({ accountId: 'account-1', mentionId: h.mention.id, text: 'Again', fetcher: vi.fn() }))
      .rejects.toMatchObject<Partial<InstagramMentionActionError>>({ status: 409 })
  })

  it('marks interrupted external sends unknown without replaying them', async () => {
    const recovered = await recoverStaleInstagramMentionReplies(new Date('2026-11-21T12:10:00Z'))
    expect(recovered).toBe(1)
    expect(h.updates.at(-1)).toEqual({ replyStatus: 'unknown' })
  })
})
