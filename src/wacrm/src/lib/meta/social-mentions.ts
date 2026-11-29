import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { metaGraphApiBase } from '@wacrm/lib/meta/graph-api'

export type InstagramMentionType = 'comment' | 'caption'

export interface InstagramMentionContent {
  type: InstagramMentionType
  externalId: string
  mediaId: string
  text: string
  authorExternalId: string | null
  authorUsername: string | null
  createdAt: Date | null
}

interface GraphMentionResponse {
  mentioned_comment?: {
    id?: string
    text?: string
    timestamp?: string
    from?: { id?: string; username?: string }
    username?: string
  }
  mentioned_media?: {
    id?: string
    caption?: string
    media_type?: string
    timestamp?: string
    owner?: { id?: string; username?: string }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function idValue(value: unknown): string | null {
  return typeof value === 'string' && /^\d{5,40}$/.test(value) ? value : null
}

function parseDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

/** Fetch the content referenced by an Instagram mentions webhook. */
export async function fetchInstagramMentionContent(input: {
  platformAccountId: string
  encryptedAccessToken: string
  payload: unknown
  fetcher?: typeof fetch
}): Promise<InstagramMentionContent | null> {
  if (!isRecord(input.payload) || !isRecord(input.payload.value)) return null
  const value = input.payload.value
  const mediaId = idValue(value.media_id)
  const commentId = idValue(value.comment_id)
  if (!mediaId || !/^\d{5,40}$/.test(input.platformAccountId)) return null
  if (!commentId && !mediaId) return null

  const type: InstagramMentionType = commentId ? 'comment' : 'caption'
  const field = commentId
    ? `mentioned_comment.comment_id(${commentId})`
    : `mentioned_media.media_id(${mediaId}){caption,media_type,timestamp,owner}`
  const url = new URL(`${metaGraphApiBase('graph.instagram.com')}/${input.platformAccountId}`)
  url.searchParams.set('fields', field)

  let response: Response
  try {
    response = await (input.fetcher ?? fetch)(url, {
      headers: { Authorization: `Bearer ${decrypt(input.encryptedAccessToken)}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(12_000),
    })
  } catch {
    throw new Error('Instagram mention content lookup failed.')
  }
  const body = await response.json().catch(() => null) as GraphMentionResponse | null
  if (!response.ok || !body) throw new Error('Instagram mention content lookup failed.')

  if (commentId) {
    const comment = body.mentioned_comment
    if (!comment || comment.id !== commentId || typeof comment.text !== 'string') {
      throw new Error('Instagram mention comment was unavailable.')
    }
    return {
      type,
      externalId: commentId,
      mediaId,
      text: comment.text,
      authorExternalId: idValue(comment.from?.id),
      authorUsername: typeof comment.from?.username === 'string'
        ? comment.from.username
        : typeof comment.username === 'string' ? comment.username : null,
      createdAt: parseDate(comment.timestamp),
    }
  }

  const media = body.mentioned_media
  if (!media || media.id !== mediaId || typeof media.caption !== 'string') {
    throw new Error('Instagram mention media was unavailable.')
  }
  return {
    type,
    externalId: mediaId,
    mediaId,
    text: media.caption,
    authorExternalId: idValue(media.owner?.id),
    authorUsername: typeof media.owner?.username === 'string' ? media.owner.username : null,
    createdAt: parseDate(media.timestamp),
  }
}
