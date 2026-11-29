import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { getMetaGraphApiVersion, metaGraphApiBase } from '@wacrm/lib/meta/graph-api'
import { prisma } from '@/lib/prisma'

export type SocialCommentAction = 'reply' | 'private_reply' | 'hide' | 'unhide' | 'delete' | 'resolve' | 'disable_comments' | 'enable_comments'

export class SocialCommentActionError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'SocialCommentActionError'
  }
}

function isUniqueViolation(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
}

const STALE_COMMENT_ACTION_MS = 5 * 60 * 1000

/** Mark interrupted actions as unknown without replaying an external side effect. */
export async function recoverStaleSocialCommentActions(now = new Date()) {
  const staleBefore = new Date(now.getTime() - STALE_COMMENT_ACTION_MS)
  const result = await prisma.wacrmSocialCommentAction.updateMany({
    where: { status: { in: ['processing', 'pending'] }, updatedAt: { lt: staleBefore } },
    data: { status: 'unknown', updatedAt: now },
  })
  return result.count
}

export async function performSocialCommentAction(input: {
  accountId: string
  userId: string
  commentId: string
  clientActionId: string
  action: SocialCommentAction
  text?: string
  now?: Date
  fetcher?: typeof fetch
}) {
  const now = input.now ?? new Date()
  const text = input.text?.trim() ?? ''
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(input.clientActionId)) {
    throw new SocialCommentActionError('A valid action key is required.', 400)
  }
  if (!['reply', 'private_reply', 'hide', 'unhide', 'delete', 'resolve', 'disable_comments', 'enable_comments'].includes(input.action)) {
    throw new SocialCommentActionError('This comment action is not supported.', 400)
  }
  if ((input.action === 'reply' || input.action === 'private_reply') && (!text || Buffer.byteLength(text, 'utf8') > (input.action === 'reply' ? 2000 : 1000))) {
    throw new SocialCommentActionError(input.action === 'private_reply'
      ? 'Enter a private reply of up to 1,000 UTF-8 bytes.'
      : 'Enter a public reply of up to 2,000 UTF-8 bytes.', 400)
  }

  const comment = await prisma.wacrmSocialComment.findFirst({
    where: { id: input.commentId, accountId: input.accountId },
    select: {
      id: true,
      accountId: true,
      channel: true,
      channelConnectionId: true,
      externalCommentId: true,
      mediaId: true,
      mediaUrl: true,
      mediaType: true,
      parentCommentId: true,
      parentExternalCommentId: true,
      contactId: true,
      authorExternalId: true,
      authorUsername: true,
      authorName: true,
      text: true,
      status: true,
      canReply: true,
      canPrivateReply: true,
      privateReplySentAt: true,
      externalCreatedAt: true,
      channelConnection: {
        select: {
          id: true,
          accountId: true,
          channel: true,
          platformAccountId: true,
          displayName: true,
          encryptedAccessToken: true,
          tokenExpiresAt: true,
          grantedPermissions: true,
          status: true,
        },
      },
    },
  })
  if (!comment) throw new SocialCommentActionError('Comment was not found in this workspace.', 404)

  const data = {
    accountId: input.accountId,
    actorUserId: input.userId,
    commentId: comment.id,
    clientActionId: input.clientActionId,
    action: input.action,
    text: input.action === 'reply' || input.action === 'private_reply' ? text : null,
    status: 'processing',
    createdAt: now,
    updatedAt: now,
  }
  let actionRecord
  try {
    actionRecord = await prisma.wacrmSocialCommentAction.create({ data })
  } catch (error) {
    if (!isUniqueViolation(error)) throw error
    actionRecord = await prisma.wacrmSocialCommentAction.findUnique({
      where: {
        commentId_clientActionId: {
          commentId: comment.id,
          clientActionId: input.clientActionId,
        },
      },
    })
    if (!actionRecord) throw error
    return {
      action: actionRecord,
      duplicate: true,
      deliveryPending: actionRecord.status === 'processing' || actionRecord.status === 'pending',
    }
  }

  if (input.action === 'resolve') {
    const [savedComment, savedAction] = await prisma.$transaction([
      prisma.wacrmSocialComment.update({ where: { id: comment.id }, data: { status: 'resolved', readAt: now } }),
      prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'completed' } }),
    ])
    return { action: savedAction, comment: savedComment, duplicate: false, deliveryPending: false }
  }

  const connection = comment.channelConnection
  if (!connection || connection.accountId !== input.accountId || connection.status !== 'connected' || connection.channel !== comment.channel) {
    await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
    throw new SocialCommentActionError('This comment is not linked to an active channel connection.', 409)
  }
  if (input.action === 'disable_comments' || input.action === 'enable_comments') {
    if (comment.channel !== 'instagram') {
      await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
      throw new SocialCommentActionError('Media-level comment controls are supported here only for Instagram.', 422)
    }
    if (typeof comment.mediaId !== 'string' || !/^\d{5,40}$/.test(comment.mediaId)) {
      await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
      throw new SocialCommentActionError('The platform media ID is invalid.', 409)
    }
    if (!comment.mediaType || /live/i.test(comment.mediaType)) {
      await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
      throw new SocialCommentActionError('Instagram does not support changing comments on Live media.', 422)
    }
  }
  const requiredPermission = input.action === 'private_reply'
    ? comment.channel === 'instagram' ? 'instagram_business_manage_messages' : 'pages_messaging'
    : comment.channel === 'instagram' ? 'instagram_business_manage_comments' : 'pages_manage_engagement'
  if (!connection.grantedPermissions.includes(requiredPermission)) {
    await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
    throw new SocialCommentActionError('The connected account is missing comment-management permission.', 403)
  }
  if (connection.tokenExpiresAt && connection.tokenExpiresAt <= now) {
    await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
    throw new SocialCommentActionError('The channel access token has expired. Reconnect this account.', 409)
  }
  if (!/^\d{5,40}$/.test(comment.externalCommentId)) {
    await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
    throw new SocialCommentActionError('The platform comment ID is invalid.', 409)
  }
  if (input.action === 'reply' && comment.canReply === false) {
    await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
    throw new SocialCommentActionError('The platform marked this comment as not replyable.', 422)
  }

  if (input.action === 'private_reply' && comment.privateReplySentAt) {
    await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
    throw new SocialCommentActionError('A private reply has already been attempted for this comment.', 409)
  }

  if (input.action === 'private_reply' && comment.channel === 'instagram' && comment.canPrivateReply !== true) {
    await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
    throw new SocialCommentActionError('Private replies are unavailable for this Instagram comment type.', 422)
  }

  if (input.action === 'private_reply' && comment.channel === 'instagram') {
    if (!comment.externalCreatedAt || now.getTime() - comment.externalCreatedAt.getTime() >= 7 * 24 * 60 * 60 * 1000) {
      await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
      throw new SocialCommentActionError('Instagram private replies must be sent within 7 days of the comment.', 422)
    }
  }

  if (input.action === 'private_reply') {
    const reserved = await prisma.wacrmSocialComment.updateMany({
      where: { id: comment.id, accountId: input.accountId, privateReplySentAt: null },
      data: { privateReplySentAt: now, canPrivateReply: false, readAt: now },
    })
    if (reserved.count !== 1) {
      await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
      throw new SocialCommentActionError('A private reply has already been attempted for this comment.', 409)
    }
  }

  const host = comment.channel === 'instagram' ? 'graph.instagram.com' : 'graph.facebook.com'
  let endpoint = `${metaGraphApiBase(host, getMetaGraphApiVersion())}/${comment.externalCommentId}`
  let method: 'POST' | 'DELETE' = 'POST'
  let requestBody: Record<string, unknown> = {}
  if (input.action === 'disable_comments' || input.action === 'enable_comments') {
    endpoint = `${metaGraphApiBase(host, getMetaGraphApiVersion())}/${comment.mediaId}`
    requestBody = { comment_enabled: input.action === 'enable_comments' }
  } else if (input.action === 'reply') {
    endpoint += comment.channel === 'instagram' ? '/replies' : '/comments'
    requestBody = { message: text }
  } else if (input.action === 'private_reply') {
    endpoint = `${metaGraphApiBase(host, getMetaGraphApiVersion())}/${connection.platformAccountId}/messages`
    requestBody = { recipient: { comment_id: comment.externalCommentId }, message: { text } }
  } else if (input.action === 'hide' || input.action === 'unhide') {
    requestBody = comment.channel === 'instagram'
      ? { hide: input.action === 'hide' }
      : { is_hidden: input.action === 'hide' }
  } else {
    method = 'DELETE'
  }

  let response: Response
  try {
    response = await (input.fetcher ?? fetch)(endpoint, {
      method,
      headers: {
        Authorization: `Bearer ${decrypt(connection.encryptedAccessToken)}`,
        ...(method === 'POST' ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(method === 'POST' ? { body: JSON.stringify(requestBody) } : {}),
      signal: AbortSignal.timeout(15_000),
      cache: 'no-store',
    })
  } catch {
    // Do not replay a moderation/reply request after an ambiguous network outcome.
    return { action: actionRecord, duplicate: false, deliveryPending: true }
  }

  const body = await response.json().catch(() => null) as {
    id?: unknown
    message_id?: unknown
    success?: unknown
    error?: { code?: unknown } | null
  } | null
  const privateReplyExternalId = body?.message_id
  if (!response.ok ||
      (input.action === 'reply' && (typeof body?.id !== 'string' || !body.id)) ||
      (input.action === 'private_reply' && (typeof privateReplyExternalId !== 'string' || !privateReplyExternalId)) ||
      (input.action !== 'reply' && input.action !== 'private_reply' && body?.success !== true)) {
    // A definite client rejection was not accepted by Meta, so let the
    // operator correct the issue and try again. Preserve the reservation on
    // 5xx/ambiguous responses; a retry could send a duplicate private message.
    const metaErrorCode = typeof body?.error?.code === 'number' ? body.error.code : null
    const privateReplyNoLongerEligible = metaErrorCode === 10900 || metaErrorCode === 10903
    if (input.action === 'private_reply' && privateReplyNoLongerEligible) {
      await prisma.wacrmSocialComment.updateMany({
        where: { id: comment.id, privateReplySentAt: now },
        data: { canPrivateReply: false },
      })
    } else if (input.action === 'private_reply' && response.status >= 400 && response.status < 500) {
      await prisma.wacrmSocialComment.updateMany({
        where: { id: comment.id, privateReplySentAt: now },
        data: { privateReplySentAt: null, canPrivateReply: comment.channel === 'instagram' },
      })
    }
    await prisma.wacrmSocialCommentAction.update({ where: { id: actionRecord.id }, data: { status: 'failed' } })
    throw new SocialCommentActionError('Meta rejected this comment action. Check permissions and comment eligibility.', 502)
  }

  const externalId = input.action === 'reply'
    ? body?.id as string
    : input.action === 'private_reply'
      ? privateReplyExternalId as string
      : null
  const saved = await prisma.$transaction(async (tx) => {
    let savedComment = null
    if (input.action === 'hide' || input.action === 'unhide' || input.action === 'delete') {
      savedComment = await tx.wacrmSocialComment.update({
        where: { id: comment.id },
        data: {
          status: input.action === 'hide' ? 'hidden' : input.action === 'unhide' ? 'open' : 'deleted',
          readAt: now,
          ...(input.action === 'delete' ? { text: '' } : {}),
        },
      })
    } else if (input.action === 'reply' && externalId) {
      await tx.wacrmSocialComment.upsert({
        where: {
          accountId_channel_channelConnectionId_externalCommentId: {
            accountId: comment.accountId,
            channel: comment.channel,
            channelConnectionId: connection.id,
            externalCommentId: externalId,
          },
        },
        create: {
          accountId: comment.accountId,
          channelConnectionId: connection.id,
          channel: comment.channel,
          externalCommentId: externalId,
          mediaId: comment.mediaId,
          mediaUrl: comment.mediaUrl,
          mediaType: comment.mediaType,
          parentCommentId: comment.id,
          parentExternalCommentId: comment.externalCommentId,
          contactId: comment.contactId,
          authorExternalId: connection.platformAccountId,
          authorName: connection.displayName,
          text,
          status: 'open',
          externalCreatedAt: now,
        },
        update: { text, status: 'open', parentCommentId: comment.id },
      })
    }
    if (!savedComment && input.action !== 'private_reply') {
      await tx.wacrmSocialComment.update({ where: { id: comment.id }, data: { readAt: now } })
    }
    const savedAction = await tx.wacrmSocialCommentAction.update({
      where: { id: actionRecord.id },
      data: { status: 'completed', externalId },
    })
    return { comment: savedComment, action: savedAction }
  })
  return { ...saved, duplicate: false, deliveryPending: false }
}
