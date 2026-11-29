import type { SocialMetaChannel } from '@wacrm/lib/meta/oauth-config'

export interface NormalizedSocialComment {
  channel: SocialMetaChannel
  verb: string | null
  externalCommentId: string
  mediaId: string
  mediaUrl: string | null
  mediaType: string | null
  parentExternalCommentId: string | null
  authorExternalId: string | null
  authorUsername: string | null
  authorName: string | null
  text: string
  status: 'open' | 'hidden' | 'deleted'
  canReply: boolean | null
  canPrivateReply: boolean | null
  externalCreatedAt: Date | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function stringValue(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function parseTimestamp(value: unknown): Date | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(value < 10_000_000_000 ? value * 1000 : value)
    return Number.isNaN(date.getTime()) ? null : date
  }
  const string = stringValue(value)
  if (!string) return null
  const numeric = Number(string)
  const date = new Date(Number.isFinite(numeric) ? (numeric < 10_000_000_000 ? numeric * 1000 : numeric) : string)
  return Number.isNaN(date.getTime()) ? null : date
}

/** Normalize only comment-shaped Instagram comment or Facebook Page Feed changes. */
export function normalizeSocialCommentEvent(
  channel: SocialMetaChannel,
  eventType: string,
  payload: unknown,
): NormalizedSocialComment | null {
  if (!isRecord(payload) || !isRecord(payload.value)) return null
  const value = payload.value
  const field = stringValue(payload.field) ?? eventType.replace(/^change\./, '')
  let externalCommentId: string | null = null
  let mediaId: string | null = null
  let author: Record<string, unknown> = {}
  let text: string | null = null
  let parentExternalCommentId: string | null = null
  let mediaUrl: string | null = null
  let mediaType: string | null = null
  let timestamp: unknown
  let verb: string | null = null

  if (channel === 'instagram' && (field === 'comments' || field === 'live_comments')) {
    externalCommentId = stringValue(value.id)
    const media = isRecord(value.media) ? value.media : {}
    mediaId = stringValue(media.id)
    author = isRecord(value.from) ? value.from : {}
    text = stringValue(value.text)
    parentExternalCommentId = stringValue(value.parent_id ?? value.parent_comment_id)
    mediaUrl = stringValue(media.permalink ?? media.media_url)
    mediaType = stringValue(media.media_product_type ?? media.media_type)
    timestamp = value.timestamp ?? value.created_time
    verb = value.is_deleted === true ? 'delete' : stringValue(value.verb) ?? 'add'
  } else if (channel === 'messenger' && field === 'feed' && value.item === 'comment') {
    externalCommentId = stringValue(value.comment_id ?? value.id)
    mediaId = stringValue(value.post_id ?? value.photo_id ?? value.video_id ?? value.item_id)
    author = isRecord(value.from) ? value.from : {}
    text = stringValue(value.message ?? value.text)
    parentExternalCommentId = stringValue(value.parent_id)
    mediaUrl = stringValue(value.permalink_url ?? value.link)
    mediaType = stringValue(value.media_type ?? value.item)
    timestamp = value.created_time ?? value.timestamp
    verb = stringValue(value.verb)
  } else {
    return null
  }

  if (!externalCommentId || !mediaId) return null
  const isDeleted = verb === 'delete' || verb === 'remove'
  const isHidden = verb === 'hide'
  return {
    channel,
    verb,
    externalCommentId,
    mediaId,
    mediaUrl,
    mediaType,
    parentExternalCommentId,
    authorExternalId: stringValue(author.id),
    authorUsername: stringValue(author.username),
    authorName: stringValue(author.name),
    text: isDeleted ? '' : (text ?? ''),
    status: isDeleted ? 'deleted' : isHidden ? 'hidden' : 'open',
    canReply: typeof value.can_comment === 'boolean'
      ? value.can_comment
      : typeof value.can_reply === 'boolean' ? value.can_reply : null,
    canPrivateReply: typeof value.can_reply_privately === 'boolean'
      ? value.can_reply_privately
      : channel === 'instagram' ? field !== 'live_comments' : null,
    externalCreatedAt: parseTimestamp(timestamp),
  }
}
