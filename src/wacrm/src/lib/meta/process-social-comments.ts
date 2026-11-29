import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { normalizeSocialCommentEvent } from '@wacrm/lib/meta/social-comment'
import { saveSocialComment } from '@wacrm/lib/meta/save-social-comment'
import type { SocialMetaChannel } from '@wacrm/lib/meta/oauth-config'
import { runAutomationsForTrigger } from '@wacrm/lib/automations/engine'
import { fetchInstagramMentionContent } from '@wacrm/lib/meta/social-mentions'
import { createHash } from 'node:crypto'
import { prisma } from '@/lib/prisma'

const MAX_ATTEMPTS = 8
const STALE_PROCESSING_MS = 5 * 60 * 1000
const RETRY_BASE_MS = 30 * 1000
const RETRY_MAX_MS = 6 * 60 * 60 * 1000

export async function requeueStaleSocialCommentEvents(now = new Date()): Promise<number> {
  const staleBefore = new Date(now.getTime() - STALE_PROCESSING_MS)
  const result = await prisma.wacrmMetaWebhookEvent.updateMany({
    where: { status: 'processing', processingStartedAt: { lt: staleBefore } },
    data: {
      status: 'pending',
      processingStartedAt: null,
      nextAttemptAt: now,
      lastError: 'Recovered after an interrupted processing attempt.',
    },
  })
  return result.count
}

export async function processSocialCommentWebhookEvent(eventId: string, now = new Date()) {
  const claim = await prisma.wacrmMetaWebhookEvent.updateMany({
    where: { id: eventId, status: 'pending', nextAttemptAt: { lte: now } },
    data: {
      status: 'processing',
      processingStartedAt: now,
      attempts: { increment: 1 },
    },
  })
  if (claim.count !== 1) return { claimed: false, processed: false }

  const event = await prisma.wacrmMetaWebhookEvent.findUnique({
    where: { id: eventId },
    select: {
      id: true,
      eventType: true,
      eventKey: true,
      encryptedPayload: true,
      attempts: true,
      manualRetryBaseline: true,
      connection: { select: {
        id: true, accountId: true, channel: true, platformAccountId: true,
        encryptedAccessToken: true, tokenExpiresAt: true, grantedPermissions: true, status: true,
      } },
    },
  })
  if (!event || (event.connection.channel !== 'instagram' && event.connection.channel !== 'messenger')) {
    await prisma.wacrmMetaWebhookEvent.update({
      where: { id: eventId },
      data: { status: 'failed', processingStartedAt: null, lastError: 'Webhook connection is unavailable.' },
    })
    return { claimed: true, processed: false }
  }
  if (event.connection.status === 'disconnected') {
    await prisma.wacrmMetaWebhookEvent.update({
      where: { id: eventId },
      data: {
        status: 'failed',
        processingStartedAt: null,
        lastError: 'The channel was disconnected before this event was processed.',
      },
    })
    return { claimed: true, processed: false }
  }

  try {
    const payload = JSON.parse(decrypt(event.encryptedPayload)) as unknown
    if (event.eventType === 'change.mentions') {
      const connection = event.connection
      if (
        connection.channel !== 'instagram' || connection.status !== 'connected' ||
        !connection.grantedPermissions.includes('instagram_business_basic') ||
        !connection.grantedPermissions.includes('instagram_business_manage_comments') ||
        (connection.tokenExpiresAt && connection.tokenExpiresAt <= now)
      ) throw new Error('Instagram mention connection is unavailable.')
      const mention = await fetchInstagramMentionContent({
        platformAccountId: connection.platformAccountId,
        encryptedAccessToken: connection.encryptedAccessToken,
        payload,
      })
      if (mention) {
        const authoredByConnectedBusiness = Boolean(
          mention.authorExternalId && mention.authorExternalId === connection.platformAccountId,
        )
        if (!authoredByConnectedBusiness) {
          const identity = mention.authorExternalId
            ? await prisma.wacrmContactIdentity.findUnique({
              where: {
                accountId_channel_channelConnectionId_externalId: {
                  accountId: connection.accountId,
                  channel: 'instagram',
                  channelConnectionId: connection.id,
                  externalId: mention.authorExternalId,
                },
              },
              select: { contactId: true },
            })
            : null
          const dispatchKey = createHash('sha256')
            .update(`${connection.id}:${event.eventKey}`)
            .digest('hex')
          const savedMention = await prisma.wacrmInstagramMention.upsert({
            where: {
              accountId_connectionId_mentionKey: {
                accountId: connection.accountId,
                connectionId: connection.id,
                mentionKey: dispatchKey,
              },
            },
            create: {
              accountId: connection.accountId,
              connectionId: connection.id,
              mentionKey: dispatchKey,
              type: mention.type,
              externalId: mention.externalId,
              mediaId: mention.mediaId,
              text: mention.text,
              authorExternalId: mention.authorExternalId,
              authorUsername: mention.authorUsername,
              contactId: identity?.contactId ?? null,
              externalCreatedAt: mention.createdAt,
            },
            update: {},
          })
          await runAutomationsForTrigger({
            accountId: connection.accountId,
            triggerType: 'social_mention_received',
            contactId: identity?.contactId ?? null,
            context: {
              channel: 'instagram',
              dispatch_key: dispatchKey,
              social_mention_key: dispatchKey,
              social_mention_id: savedMention.id,
              social_mention_type: mention.type,
              social_mention_media_id: mention.mediaId,
              social_mention_connection_id: connection.id,
              social_mention_external_id: mention.externalId,
              social_mention_author_id: mention.authorExternalId ?? undefined,
              message_text: mention.text,
              occurred_at: mention.createdAt?.toISOString(),
              vars: { contact_linked: Boolean(identity?.contactId) },
            },
          })
        }
      }
    } else {
    const comment = normalizeSocialCommentEvent(
      event.connection.channel as SocialMetaChannel,
      event.eventType,
      payload,
    )

    if (comment) {
      const newCommentEvent = comment.verb === 'add' || comment.verb === 'created'
      const authoredByConnectedBusiness = Boolean(
        comment.authorExternalId &&
        event.connection.platformAccountId &&
        comment.authorExternalId === event.connection.platformAccountId,
      )
      const saved = await saveSocialComment(event.connection.accountId, event.connection.id, comment, {
        unreadOnCreate: newCommentEvent && !authoredByConnectedBusiness && !comment.parentExternalCommentId,
      })
      if (
        newCommentEvent &&
        !authoredByConnectedBusiness &&
        (saved.created || event.attempts > 1)
      ) {
        const dispatchKey = createHash('sha256')
          .update(`${event.connection.id}:${comment.externalCommentId}`)
          .digest('hex')
        await runAutomationsForTrigger({
          accountId: event.connection.accountId,
          triggerType: 'social_comment_received',
          contactId: saved.contactId,
          context: {
            channel: comment.channel,
            dispatch_key: dispatchKey,
            social_comment_id: saved.id,
            social_comment_external_id: comment.externalCommentId,
            social_comment_media_id: comment.mediaId,
            social_comment_connection_id: event.connection.id,
            social_comment_author_id: comment.authorExternalId ?? undefined,
            social_comment_created: true,
            message_text: comment.text,
            occurred_at: comment.externalCreatedAt?.toISOString(),
            vars: { contact_linked: Boolean(saved.contactId) },
          },
        })
      }
    }
    }

    await prisma.wacrmMetaWebhookEvent.update({
      where: { id: eventId },
      data: {
        status: 'processed',
        processedAt: now,
        processingStartedAt: null,
        lastError: null,
      },
    })
    return { claimed: true, processed: true }
  } catch {
    const cycleAttempts = event.attempts - event.manualRetryBaseline
    const terminal = cycleAttempts >= MAX_ATTEMPTS
    const retryDelay = Math.min(RETRY_BASE_MS * 2 ** Math.max(0, cycleAttempts - 1), RETRY_MAX_MS)
    await prisma.wacrmMetaWebhookEvent.update({
      where: { id: eventId },
      data: {
        status: terminal ? 'failed' : 'pending',
        processingStartedAt: null,
        nextAttemptAt: terminal ? now : new Date(now.getTime() + retryDelay),
        lastError: 'Social comment event processing failed.',
      },
    })
    console.error('[meta-webhook] A social comment event could not be processed.')
    return { claimed: true, processed: false }
  }
}

export async function drainSocialCommentWebhookEvents(limit = 50, now = new Date()) {
  await requeueStaleSocialCommentEvents(now)
  const due = await prisma.wacrmMetaWebhookEvent.findMany({
    where: {
      status: 'pending',
      nextAttemptAt: { lte: now },
      eventType: { in: ['change.comments', 'change.live_comments', 'change.feed', 'change.mentions'] },
    },
    orderBy: [{ nextAttemptAt: 'asc' }, { receivedAt: 'asc' }],
    take: Math.min(Math.max(limit, 1), 100),
    select: { id: true },
  })

  let claimed = 0
  let processed = 0
  for (const event of due) {
    const result = await processSocialCommentWebhookEvent(event.id, now)
    if (result.claimed) claimed++
    if (result.processed) processed++
  }
  return { claimed, processed }
}
