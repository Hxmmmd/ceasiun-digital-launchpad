import type { NormalizedSocialComment } from '@wacrm/lib/meta/social-comment'
import { prisma } from '@/lib/prisma'

/** Idempotently persist webhook and historical-import comments in the same store. */
export async function saveSocialComment(
  accountId: string,
  connectionId: string,
  comment: NormalizedSocialComment,
  options: { updateStatus?: boolean; unreadOnCreate?: boolean } = {},
) {
  return prisma.$transaction(async (tx) => {
    const uniqueWhere = {
      accountId_channel_channelConnectionId_externalCommentId: {
        accountId,
        channel: comment.channel,
        channelConnectionId: connectionId,
        externalCommentId: comment.externalCommentId,
      },
    }
    const parent = comment.parentExternalCommentId
      ? await tx.wacrmSocialComment.findUnique({
        where: {
          accountId_channel_channelConnectionId_externalCommentId: {
            accountId,
            channel: comment.channel,
            channelConnectionId: connectionId,
            externalCommentId: comment.parentExternalCommentId,
          },
        },
        select: { id: true },
      })
      : null
    const previous = await tx.wacrmSocialComment.findUnique({
      where: uniqueWhere,
      select: { id: true },
    })
    const identity = comment.authorExternalId
      ? await tx.wacrmContactIdentity.findUnique({
        where: {
          accountId_channel_channelConnectionId_externalId: {
            accountId,
            channel: comment.channel,
            channelConnectionId: connectionId,
            externalId: comment.authorExternalId,
          },
        },
        select: { contactId: true },
      })
      : null
    const saved = await tx.wacrmSocialComment.upsert({
      where: uniqueWhere,
      create: {
        accountId,
        channelConnectionId: connectionId,
        channel: comment.channel,
        externalCommentId: comment.externalCommentId,
        mediaId: comment.mediaId,
        mediaUrl: comment.mediaUrl,
        mediaType: comment.mediaType,
        parentCommentId: parent?.id ?? null,
        parentExternalCommentId: comment.parentExternalCommentId,
        authorExternalId: comment.authorExternalId,
        authorUsername: comment.authorUsername,
        authorName: comment.authorName,
        text: comment.text,
        status: comment.status,
        readAt: options.unreadOnCreate ? null : new Date(),
        canReply: comment.canReply,
        canPrivateReply: comment.canPrivateReply,
        externalCreatedAt: comment.externalCreatedAt,
        contactId: identity?.contactId ?? null,
      },
      update: {
        mediaUrl: comment.mediaUrl ?? undefined,
        mediaType: comment.mediaType ?? undefined,
        parentCommentId: parent?.id ?? undefined,
        parentExternalCommentId: comment.parentExternalCommentId ?? undefined,
        authorExternalId: comment.authorExternalId ?? undefined,
        authorUsername: comment.authorUsername ?? undefined,
        authorName: comment.authorName ?? undefined,
        text: comment.text,
        ...(options.updateStatus === false ? {} : { status: comment.status }),
        canReply: comment.canReply ?? undefined,
        canPrivateReply: comment.canPrivateReply ?? undefined,
        externalCreatedAt: comment.externalCreatedAt ?? undefined,
        contactId: identity?.contactId ?? undefined,
      },
      select: { id: true, contactId: true },
    })

    if (!parent) {
      await tx.wacrmSocialComment.updateMany({
        where: { accountId, channel: comment.channel, channelConnectionId: connectionId, parentExternalCommentId: comment.externalCommentId, parentCommentId: null },
        data: { parentCommentId: saved.id },
      })
    }
    return { ...saved, created: !previous }
  })
}
