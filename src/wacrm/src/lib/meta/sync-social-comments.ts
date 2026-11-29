import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { metaGraphApiBase } from '@wacrm/lib/meta/graph-api'
import { normalizeSocialCommentEvent } from '@wacrm/lib/meta/social-comment'
import { saveSocialComment } from '@wacrm/lib/meta/save-social-comment'
import { prisma } from '@/lib/prisma'

const MAX_POSTS_PER_PAGE = 100
const MAX_COMMENTS_PER_PAGE = 100
const COMMENT_PAGES_PER_RUN = 3
const MAX_ATTEMPTS = 8
const STALE_PROCESSING_MS = 5 * 60 * 1000
const RETRY_BASE_MS = 30 * 1000
const RETRY_MAX_MS = 6 * 60 * 60 * 1000

export class SocialCommentSyncError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'SocialCommentSyncError'
  }
}

type GraphPage<T> = {
  data?: T[]
  paging?: { cursors?: { after?: string }; next?: string }
  error?: { message?: string }
}
type SocialPost = { id: string; permalink?: string; permalink_url?: string; media_type?: string; timestamp?: string; created_time?: string }
type SocialApiComment = {
  id: string
  text?: string
  message?: string
  timestamp?: string
  created_time?: string
  username?: string
  from?: { id?: string; name?: string; username?: string }
  parent_id?: string
  parent?: { id?: string }
  hidden?: boolean
  is_hidden?: boolean
  can_comment?: boolean
  can_reply?: boolean
  can_reply_privately?: boolean
}
type SyncCursor = {
  postsAfter: string | null
  postsPage: SocialPost[]
  postIndex: number
  commentsAfter: string | null
  postsFinished: boolean
}

const INITIAL_CURSOR: SyncCursor = {
  postsAfter: null,
  postsPage: [],
  postIndex: 0,
  commentsAfter: null,
  postsFinished: false,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function cursorFromJson(value: unknown): SyncCursor {
  if (!isRecord(value)) return { ...INITIAL_CURSOR }
  return {
    postsAfter: typeof value.postsAfter === 'string' ? value.postsAfter : null,
    postsPage: Array.isArray(value.postsPage)
      ? value.postsPage.filter((post): post is SocialPost => isRecord(post) && typeof post.id === 'string')
      : [],
    postIndex: Number.isInteger(value.postIndex) && Number(value.postIndex) >= 0 ? Number(value.postIndex) : 0,
    commentsAfter: typeof value.commentsAfter === 'string' ? value.commentsAfter : null,
    postsFinished: value.postsFinished === true,
  }
}

async function readGraph<T>(url: URL, token: string, fetcher: typeof fetch): Promise<T> {
  let response: Response
  try {
    response = await fetcher(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(12_000),
    })
  } catch {
    throw new SocialCommentSyncError('Meta comment history could not be reached. The import will resume automatically.', 502)
  }
  const body = await response.json().catch(() => null) as (T & { error?: { message?: string } }) | null
  if (!response.ok || !body) {
    const retryable = response.status === 429 || response.status >= 500
    const message = body?.error?.message?.slice(0, 240)
    throw new SocialCommentSyncError(
      message || 'Meta could not return comment history. Check connection permissions and try again.',
      retryable ? 502 : response.status >= 400 ? 422 : 502,
    )
  }
  return body
}

function endpoint(base: string, id: string, params: Record<string, string>) {
  const path = id.split('/').map((segment) => encodeURIComponent(segment)).join('/')
  const url = new URL(`${base}/${path}`)
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
  return url
}

function nextCursor(page: GraphPage<unknown>) {
  if (!page.paging?.next) return null
  const fromCursors = page.paging.cursors?.after
  if (fromCursors) return fromCursors
  try {
    return new URL(page.paging.next).searchParams.get('after')
  } catch {
    return null
  }
}

async function getConnection(accountId: string, connectionId: string) {
  const connection = await prisma.wacrmChannelConnection.findFirst({
    where: { id: connectionId, accountId, channel: { in: ['instagram', 'messenger'] } },
    select: {
      id: true, accountId: true, channel: true, platformAccountId: true,
      displayName: true, encryptedAccessToken: true, tokenExpiresAt: true, grantedPermissions: true, status: true,
    },
  })
  if (!connection) throw new SocialCommentSyncError('Connected social account was not found.', 404)
  if (connection.status !== 'connected') throw new SocialCommentSyncError('Reconnect this social account before importing comments.', 409)
  if (connection.tokenExpiresAt && connection.tokenExpiresAt.getTime() <= Date.now()) {
    throw new SocialCommentSyncError('The Meta access token has expired. Reconnect the account before importing comments.', 409)
  }
  const neededPermissions = connection.channel === 'instagram'
    ? ['instagram_business_basic', 'instagram_business_manage_comments']
    : ['pages_read_engagement', 'pages_read_user_content']
  const missing = neededPermissions.filter((permission) => !connection.grantedPermissions.includes(permission))
  if (missing.length) throw new SocialCommentSyncError(`Reconnect with these permissions to import comment history: ${missing.join(', ')}.`, 403)
  return connection
}

function postsEndpoint(base: string, connection: { channel: string; platformAccountId: string }, after: string | null) {
  const params: Record<string, string> = connection.channel === 'instagram'
    ? { fields: 'id,permalink,media_type,timestamp', limit: String(MAX_POSTS_PER_PAGE) }
    : { fields: 'id,permalink_url,created_time,is_published', is_published: 'true', limit: String(MAX_POSTS_PER_PAGE) }
  if (after) params.after = after
  return endpoint(base, connection.channel === 'instagram'
    ? `${connection.platformAccountId}/media`
    : `${connection.platformAccountId}/feed`, params)
}

function commentsEndpoint(base: string, channel: string, post: SocialPost, after: string | null) {
  const fields = channel === 'instagram'
    ? 'id,text,timestamp,username,from,parent_id,hidden,can_comment,can_reply_privately'
    : 'id,message,created_time,from,parent,is_hidden,can_comment,can_reply_privately,permalink_url'
  const params: Record<string, string> = {
    fields,
    limit: String(MAX_COMMENTS_PER_PAGE),
    ...(channel === 'messenger' ? { filter: 'stream' } : {}),
    ...(after ? { after } : {}),
  }
  return endpoint(base, `${post.id}/comments`, params)
}

function normalizeComment(channel: string, post: SocialPost, row: SocialApiComment) {
  return channel === 'instagram'
    ? normalizeSocialCommentEvent('instagram', 'change.comments', {
      field: 'comments',
      value: {
        id: row.id, text: row.text, timestamp: row.timestamp, username: row.username,
        from: row.from ?? (row.username ? { username: row.username } : undefined),
        parent_id: row.parent_id ?? row.parent?.id, hidden: row.hidden,
        verb: row.hidden ? 'hide' : undefined, can_comment: row.can_comment,
        can_reply: row.can_reply, can_reply_privately: row.can_reply_privately,
        media: { id: post.id, permalink: post.permalink, media_product_type: post.media_type },
      },
    })
    : normalizeSocialCommentEvent('messenger', 'change.feed', {
      field: 'feed',
      value: {
        item: 'comment', comment_id: row.id, post_id: post.id, from: row.from,
        message: row.message, created_time: row.created_time,
        parent_id: row.parent_id ?? row.parent?.id, permalink_url: post.permalink_url,
        is_hidden: row.is_hidden, verb: row.is_hidden ? 'hide' : undefined,
        can_comment: row.can_comment, can_reply: row.can_reply,
        can_reply_privately: row.can_reply_privately,
      },
    })
}

function statusShape(job: {
  id: string; status: string; postsChecked: number; commentsImported: number;
  attempts: number; lastError: string | null; startedAt: Date; completedAt: Date | null;
}) {
  return {
    id: job.id, status: job.status, postsChecked: job.postsChecked,
    commentsImported: job.commentsImported, attempts: job.attempts,
    lastError: job.lastError, startedAt: job.startedAt.toISOString(),
    completedAt: job.completedAt?.toISOString() ?? null,
  }
}

/** Return recent selectable media without exposing access tokens. */
export async function listSocialCommentMedia(input: {
  accountId: string
  connectionId: string
  fetcher?: typeof fetch
}) {
  const connection = await getConnection(input.accountId, input.connectionId)
  const base = metaGraphApiBase(connection.channel === 'instagram' ? 'graph.instagram.com' : 'graph.facebook.com')
  const result = await readGraph<GraphPage<SocialPost>>(
    postsEndpoint(base, connection, null), decrypt(connection.encryptedAccessToken), input.fetcher ?? fetch,
  )
  return {
    connection: { id: connection.id, channel: connection.channel, displayName: connection.displayName },
    media: (result.data ?? []).filter((post) => typeof post.id === 'string').map((post) => ({
      id: post.id, permalink: post.permalink ?? post.permalink_url ?? null,
      mediaType: post.media_type ?? null, createdAt: post.timestamp ?? post.created_time ?? null,
    })),
    hasMore: Boolean(result.paging?.next),
  }
}

export async function listConnectedSocialCommentAccounts(accountId: string) {
  return prisma.wacrmChannelConnection.findMany({
    where: { accountId, channel: { in: ['instagram', 'messenger'] }, status: 'connected' },
    select: { id: true, channel: true, displayName: true },
    orderBy: { connectedAt: 'asc' },
  })
}

export async function startSocialCommentSync(input: { accountId: string; connectionId: string }) {
  await getConnection(input.accountId, input.connectionId)
  const existing = await prisma.wacrmSocialCommentSyncJob.findUnique({
    where: { connectionId: input.connectionId },
    select: {
      id: true, accountId: true, status: true, cursorState: true, postsChecked: true,
      commentsImported: true, attempts: true, lastError: true, startedAt: true, completedAt: true,
    },
  })
  if (existing?.accountId === input.accountId && ['pending', 'processing'].includes(existing.status)) {
    return statusShape(existing)
  }
  const canResume = existing?.accountId === input.accountId && existing.status === 'failed'
  const job = await prisma.wacrmSocialCommentSyncJob.upsert({
    where: { connectionId: input.connectionId },
    create: { accountId: input.accountId, connectionId: input.connectionId, cursorState: INITIAL_CURSOR },
    update: canResume
      ? { status: 'pending', attempts: 0, nextAttemptAt: new Date(), processingStartedAt: null, lastError: null, completedAt: null }
      : {
        accountId: input.accountId, status: 'pending', cursorState: INITIAL_CURSOR,
        postsChecked: 0, commentsImported: 0, attempts: 0, nextAttemptAt: new Date(),
        processingStartedAt: null, lastError: null, startedAt: new Date(), completedAt: null,
      },
    select: { id: true, status: true, postsChecked: true, commentsImported: true, attempts: true, lastError: true, startedAt: true, completedAt: true },
  })
  return statusShape(job)
}

export async function getSocialCommentSyncStatus(accountId: string, connectionId: string) {
  const job = await prisma.wacrmSocialCommentSyncJob.findFirst({
    where: { accountId, connectionId },
    select: { id: true, status: true, postsChecked: true, commentsImported: true, attempts: true, lastError: true, startedAt: true, completedAt: true },
  })
  return job ? statusShape(job) : null
}

export async function processSocialCommentSyncJob(jobId: string, now = new Date(), fetcher: typeof fetch = fetch) {
  const claim = await prisma.wacrmSocialCommentSyncJob.updateMany({
    where: { id: jobId, status: 'pending', nextAttemptAt: { lte: now } },
    data: { status: 'processing', processingStartedAt: now, attempts: { increment: 1 } },
  })
  if (claim.count !== 1) return { claimed: false, status: 'pending' }

  const job = await prisma.wacrmSocialCommentSyncJob.findUnique({
    where: { id: jobId },
    select: {
      id: true, accountId: true, connectionId: true, cursorState: true,
      postsChecked: true, commentsImported: true, attempts: true,
    },
  })
  if (!job) return { claimed: true, status: 'failed' }

  try {
    const connection = await getConnection(job.accountId, job.connectionId)
    const token = decrypt(connection.encryptedAccessToken)
    const base = metaGraphApiBase(connection.channel === 'instagram' ? 'graph.instagram.com' : 'graph.facebook.com')
    let cursor = cursorFromJson(job.cursorState)
    let postsChecked = job.postsChecked
    let commentsImported = job.commentsImported
    let commentPages = 0
    let finished = false

    while (commentPages < COMMENT_PAGES_PER_RUN) {
      if (cursor.postIndex >= cursor.postsPage.length) {
        if (cursor.postsFinished) { finished = true; break }
        const postsResult = await readGraph<GraphPage<SocialPost>>(
          postsEndpoint(base, connection, cursor.postsAfter), token, fetcher,
        )
        const nextPostsAfter = nextCursor(postsResult)
        if (postsResult.paging?.next && !nextPostsAfter) {
          throw new SocialCommentSyncError('Meta returned another posts page without a usable cursor. The import will retry safely.', 502)
        }
        cursor = {
          ...cursor,
          postsPage: (postsResult.data ?? []).filter((post) => typeof post.id === 'string'),
          postIndex: 0,
          postsAfter: nextPostsAfter,
          postsFinished: !postsResult.paging?.next,
        }
        postsChecked += cursor.postsPage.length
        if (cursor.postsPage.length === 0) {
          if (cursor.postsFinished) { finished = true; break }
          await prisma.wacrmSocialCommentSyncJob.update({
            where: { id: jobId },
            data: { cursorState: cursor, postsChecked, processingStartedAt: now },
          })
          continue
        }
      }

      const post = cursor.postsPage[cursor.postIndex]
      const commentsResult = await readGraph<GraphPage<SocialApiComment>>(
        commentsEndpoint(base, connection.channel, post, cursor.commentsAfter), token, fetcher,
      )
      const rows = commentsResult.data ?? []
      const nextCommentsAfter = nextCursor(commentsResult)
      if (commentsResult.paging?.next && !nextCommentsAfter) {
        throw new SocialCommentSyncError('Meta returned another comments page without a usable cursor. The import will retry safely.', 502)
      }
      for (const row of rows) {
        if (!row || typeof row.id !== 'string') continue
        const normalized = normalizeComment(connection.channel, post, row)
        if (!normalized) continue
        await saveSocialComment(job.accountId, connection.id, normalized, { updateStatus: false, unreadOnCreate: false })
        commentsImported++
      }
      commentPages++
      if (nextCommentsAfter) {
        cursor = { ...cursor, commentsAfter: nextCommentsAfter }
      } else {
        cursor = { ...cursor, postIndex: cursor.postIndex + 1, commentsAfter: null }
      }
      await prisma.wacrmSocialCommentSyncJob.update({
        where: { id: jobId },
        data: { cursorState: cursor, postsChecked, commentsImported, processingStartedAt: now },
      })
    }

    if (cursor.postIndex >= cursor.postsPage.length && cursor.postsFinished) finished = true
    const status = finished ? 'completed' : 'pending'
    await prisma.wacrmSocialCommentSyncJob.update({
      where: { id: jobId },
      data: {
        status, cursorState: cursor, postsChecked, commentsImported,
        processingStartedAt: null, nextAttemptAt: now, lastError: null,
        completedAt: finished ? now : null,
      },
    })
    return { claimed: true, status, postsChecked, commentsImported }
  } catch (error) {
    const typed = error instanceof SocialCommentSyncError ? error : null
    const retryable = !typed || typed.status >= 500
    const terminal = !retryable || job.attempts >= MAX_ATTEMPTS
    const retryDelay = Math.min(RETRY_BASE_MS * 2 ** Math.max(0, job.attempts - 1), RETRY_MAX_MS)
    await prisma.wacrmSocialCommentSyncJob.update({
      where: { id: jobId },
      data: {
        status: terminal ? 'failed' : 'pending', processingStartedAt: null,
        nextAttemptAt: terminal ? now : new Date(now.getTime() + retryDelay),
        lastError: typed?.message ?? 'Comment history import failed and will retry automatically.',
      },
    })
    console.error('[social-comment-sync] A comment history page failed; its cursor was retained.')
    return { claimed: true, status: terminal ? 'failed' : 'pending' }
  }
}

export async function drainSocialCommentSyncJobs(limit = 1, now = new Date()) {
  await prisma.wacrmSocialCommentSyncJob.updateMany({
    where: { status: 'processing', processingStartedAt: { lt: new Date(now.getTime() - STALE_PROCESSING_MS) } },
    data: { status: 'pending', processingStartedAt: null, nextAttemptAt: now },
  })
  const due = await prisma.wacrmSocialCommentSyncJob.findMany({
    where: { status: 'pending', nextAttemptAt: { lte: now } },
    orderBy: [{ nextAttemptAt: 'asc' }, { startedAt: 'asc' }],
    take: Math.min(Math.max(limit, 1), 2),
    select: { id: true },
  })
  let claimed = 0
  let completed = 0
  for (const row of due) {
    const result = await processSocialCommentSyncJob(row.id, now)
    if (result.claimed) claimed++
    if (result.status === 'completed') completed++
  }
  return { claimed, completed }
}

/** Begin or resume a cursor-persisted history import and run its first bounded batch. */
export async function syncRecentSocialComments(input: { accountId: string; connectionId: string; fetcher?: typeof fetch }) {
  const started = await startSocialCommentSync(input)
  await processSocialCommentSyncJob(started.id, new Date(), input.fetcher ?? fetch)
  return getSocialCommentSyncStatus(input.accountId, input.connectionId)
}
