import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  connection: {
    id: 'connection-1', accountId: 'account-1', channel: 'instagram', platformAccountId: '178000000001',
    displayName: 'Studio IG', encryptedAccessToken: 'encrypted', tokenExpiresAt: null as Date | null,
    grantedPermissions: ['instagram_business_basic', 'instagram_business_manage_comments'], status: 'connected',
  },
  job: null as Record<string, unknown> | null,
  saved: [] as Record<string, unknown>[],
  updates: [] as Record<string, unknown>[],
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmChannelConnection: {
      findFirst: vi.fn(async () => h.connection),
      findMany: vi.fn(async () => [{ id: 'connection-1', channel: 'instagram', displayName: 'Studio IG' }]),
    },
    wacrmSocialCommentSyncJob: {
      findUnique: vi.fn(async (args: { where: Record<string, unknown> }) => {
        if ('connectionId' in args.where && h.job?.connectionId !== args.where.connectionId) return null
        if ('id' in args.where && h.job?.id !== args.where.id) return null
        return h.job
      }),
      findFirst: vi.fn(async () => h.job),
      upsert: vi.fn(async (args: { create: Record<string, unknown>; update: Record<string, unknown> }) => {
        h.job = h.job
          ? { ...h.job, ...args.update }
          : { id: 'sync-1', ...args.create, status: 'pending', postsChecked: 0, commentsImported: 0, attempts: 0, startedAt: new Date('2026-11-21T12:00:00Z'), completedAt: null, lastError: null }
        return h.job
      }),
      updateMany: vi.fn(async (args: { where: Record<string, unknown>; data: Record<string, unknown> }) => {
        if (!h.job || h.job.id !== args.where.id || h.job.status !== args.where.status) return { count: 0 }
        h.job = { ...h.job, ...args.data, attempts: Number(h.job.attempts) + 1 }
        return { count: 1 }
      }),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => {
        if (h.job) h.job = { ...h.job, ...args.data }
        h.updates.push(args.data)
        return h.job
      }),
      findMany: vi.fn(async () => []),
    },
    $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => callback({
      wacrmSocialComment: {
        findUnique: vi.fn(async () => null),
        upsert: vi.fn(async (args: { create: Record<string, unknown> }) => {
          h.saved.push(args.create)
          return { id: `local-${h.saved.length}`, contactId: null }
        }),
        updateMany: vi.fn(async () => ({ count: 0 })),
      },
      wacrmContactIdentity: { findUnique: vi.fn(async () => null) },
    })),
  },
}))

vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: () => 'access-token' }))

import {
  drainSocialCommentSyncJobs,
  listSocialCommentMedia,
  SocialCommentSyncError,
  syncRecentSocialComments,
  processSocialCommentSyncJob,
} from '@wacrm/lib/meta/sync-social-comments'

describe('resumable social comment history sync', () => {
  beforeEach(() => {
    h.connection = {
      id: 'connection-1', accountId: 'account-1', channel: 'instagram', platformAccountId: '178000000001',
      displayName: 'Studio IG', encryptedAccessToken: 'encrypted', tokenExpiresAt: null,
      grantedPermissions: ['instagram_business_basic', 'instagram_business_manage_comments'], status: 'connected',
    }
    h.job = null
    h.saved = []
    h.updates = []
  })

  it('persists post and comment cursors, then completes across bounded runs', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input))
      if (url.pathname.endsWith('/media')) {
        if (url.searchParams.has('after')) return Response.json({ data: [] })
        return Response.json({
          data: ['p1', 'p2', 'p3', 'p4'].map((id) => ({ id, permalink: `https://instagram.com/p/${id}`, media_type: 'FEED' })),
          paging: { next: 'https://graph.instagram.com/next', cursors: { after: 'posts-cursor' } },
        })
      }
      const postId = url.pathname.split('/').at(-2)!
      return Response.json({ data: [{
        id: `comment-${postId}`, text: `Question on ${postId}`, timestamp: '2026-11-21T10:00:00+0000',
        from: { id: '178000000099', username: 'casey' },
      }] })
    })

    const first = await syncRecentSocialComments({ accountId: 'account-1', connectionId: 'connection-1', fetcher })
    expect(first).toMatchObject({ status: 'pending', postsChecked: 4, commentsImported: 3 })
    expect(h.job?.cursorState).toMatchObject({ postsAfter: 'posts-cursor', postIndex: 3 })

    const second = await processSocialCommentSyncJob('sync-1', new Date('2026-11-21T12:01:00Z'), fetcher)
    expect(second).toMatchObject({ status: 'completed', postsChecked: 4, commentsImported: 4 })
    expect(h.saved.map((row) => row.externalCommentId)).toEqual(['comment-p1', 'comment-p2', 'comment-p3', 'comment-p4'])
    expect(h.job?.completedAt).toEqual(new Date('2026-11-21T12:01:00Z'))
  })

  it('lists only media from the requested connected social account', async () => {
    const result = await listSocialCommentMedia({
      accountId: 'account-1', connectionId: 'connection-1',
      fetcher: vi.fn(async () => Response.json({ data: [{ id: 'media-1', permalink: 'https://instagram.com/p/1', media_type: 'IMAGE' }] })),
    })
    expect(result.connection).toEqual({ id: 'connection-1', channel: 'instagram', displayName: 'Studio IG' })
    expect(result.media[0]).toMatchObject({ id: 'media-1', mediaType: 'IMAGE' })
  })

  it('uses the published Facebook Page Feed for Page media selection', async () => {
    h.connection.channel = 'messenger'
    h.connection.grantedPermissions = ['pages_read_engagement', 'pages_read_user_content']
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input))
      expect(url.pathname).toBe('/v27.0/page-1/feed')
      expect(url.searchParams.get('is_published')).toBe('true')
      return Response.json({ data: [{ id: 'page-post-1', permalink_url: 'https://facebook.com/page/posts/1' }] })
    })
    h.connection.platformAccountId = 'page-1'

    const result = await listSocialCommentMedia({ accountId: 'account-1', connectionId: 'connection-1', fetcher })
    expect(result.media).toEqual([expect.objectContaining({ id: 'page-post-1' })])
    expect(fetcher).toHaveBeenCalledOnce()
  })

  it('resumes comment pages using the cursor embedded in Meta next links', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input))
      if (url.pathname.endsWith('/media')) return Response.json({ data: [{ id: 'post-1' }] })
      if (!url.searchParams.has('after')) {
        return Response.json({
          data: [{ id: 'comment-1', text: 'First' }],
          paging: { next: 'https://graph.instagram.com/comments?after=comment-cursor' },
        })
      }
      return Response.json({ data: [{ id: 'comment-2', text: 'Second' }] })
    })

    const result = await syncRecentSocialComments({ accountId: 'account-1', connectionId: 'connection-1', fetcher })
    expect(result).toMatchObject({ status: 'completed', commentsImported: 2 })
    expect(h.saved.map((row) => row.externalCommentId)).toEqual(['comment-1', 'comment-2'])
  })

  it('retries safely if Meta signals another page without a usable cursor', async () => {
    const result = await syncRecentSocialComments({
      accountId: 'account-1', connectionId: 'connection-1',
      fetcher: vi.fn(async (input: RequestInfo | URL) => new URL(String(input)).pathname.endsWith('/media')
        ? Response.json({ data: [{ id: 'post-1' }] })
        : Response.json({ data: [{ id: 'comment-1', text: 'First' }], paging: { next: 'not-a-valid-url' } })),
    })
    expect(result).toMatchObject({ status: 'pending', commentsImported: 0, lastError: expect.stringContaining('without a usable cursor') })
    expect(h.saved).toHaveLength(0)
    expect(h.job?.cursorState).toMatchObject({ postIndex: 0, commentsAfter: null })
  })

  it('retains the durable cursor and schedules retry after a transient Graph failure', async () => {
    const initial = await syncRecentSocialComments({
      accountId: 'account-1', connectionId: 'connection-1',
      fetcher: vi.fn(async () => Response.json({ error: { message: 'busy' } }, { status: 503 })),
    })
    expect(initial).toMatchObject({ status: 'pending', lastError: 'busy' })
    expect(h.job?.cursorState).toMatchObject({ postsPage: [], postIndex: 0 })
    expect(h.job?.nextAttemptAt).toBeInstanceOf(Date)
    expect(await drainSocialCommentSyncJobs()).toEqual({ claimed: 0, completed: 0 })
  })

  it('resumes a terminally failed job from its saved cursor after the account is repaired', async () => {
    h.job = {
      id: 'sync-1', accountId: 'account-1', connectionId: 'connection-1', status: 'failed',
      cursorState: { postsAfter: null, postsPage: [{ id: 'post-remaining' }], postIndex: 0, commentsAfter: null, postsFinished: true },
      postsChecked: 12, commentsImported: 80, attempts: 8, lastError: 'Reconnect and try again.',
      startedAt: new Date('2026-11-21T11:00:00Z'), completedAt: null,
    }
    const fetcher = vi.fn(async () => Response.json({ data: [{ id: 'comment-final', text: 'Final page' }] }))

    const result = await syncRecentSocialComments({ accountId: 'account-1', connectionId: 'connection-1', fetcher })
    expect(result).toMatchObject({ status: 'completed', postsChecked: 12, commentsImported: 81 })
    expect(h.saved.map((row) => row.externalCommentId)).toEqual(['comment-final'])
    expect(h.job?.cursorState).toMatchObject({ postIndex: 1, postsFinished: true })
  })

  it('fails closed when Page history permissions are missing', async () => {
    h.connection.channel = 'messenger'
    h.connection.grantedPermissions = ['pages_read_engagement']
    const fetcher = vi.fn()
    await expect(listSocialCommentMedia({ accountId: 'account-1', connectionId: 'connection-1', fetcher }))
      .rejects.toMatchObject<Partial<SocialCommentSyncError>>({ status: 403, message: expect.stringContaining('pages_read_user_content') })
    expect(fetcher).not.toHaveBeenCalled()
  })
})
