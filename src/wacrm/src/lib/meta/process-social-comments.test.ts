import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  claimCount: 1,
  attempts: 1,
  manualRetryBaseline: 0,
  payload: {
    field: 'feed',
    value: {
      item: 'comment',
      verb: 'add',
      comment_id: 'fb-comment-1',
      post_id: 'fb-post-1',
      message: 'Interested',
      from: { id: 'fb-user-1', name: 'Casey' },
    },
  } as Record<string, unknown>,
  saved: [] as Record<string, unknown>[],
  mentions: [] as Record<string, unknown>[],
  parent: null as { id: string } | null,
  failUpsert: false,
  eventUpdates: [] as Record<string, unknown>[],
  claimUpdates: [] as Record<string, unknown>[],
  childLinkUpdates: [] as Record<string, unknown>[],
  automationCalls: [] as Record<string, unknown>[],
  eventType: 'change.feed',
  connection: {
    id: 'connection-1', accountId: 'account-1', channel: 'messenger', platformAccountId: 'page-1',
    encryptedAccessToken: 'token', tokenExpiresAt: null as Date | null,
    grantedPermissions: [] as string[], status: 'connected',
  },
  identity: null as { contactId: string } | null,
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmInstagramMention: {
      upsert: vi.fn(async (args: { create: Record<string, unknown> }) => {
        h.mentions.push(args.create)
        return { id: 'local-mention-1' }
      }),
    },
    wacrmMetaWebhookEvent: {
      updateMany: vi.fn(async (args: { data: Record<string, unknown> }) => {
        h.claimUpdates.push(args.data)
        return { count: h.claimCount }
      }),
      findUnique: vi.fn(async () => ({
        id: 'event-1',
        eventType: h.eventType,
        eventKey: 'stable-event-key',
        encryptedPayload: 'ciphertext',
        attempts: h.attempts,
        manualRetryBaseline: h.manualRetryBaseline,
        connection: h.connection,
      })),
      update: vi.fn(async (args: { data: Record<string, unknown> }) => {
        h.eventUpdates.push(args.data)
        return {}
      }),
    },
    wacrmContactIdentity: {
      findUnique: vi.fn(async () => h.identity),
    },
    $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => callback({
      wacrmSocialComment: {
        findUnique: vi.fn(async () => h.parent),
        upsert: vi.fn(async (args: { create: Record<string, unknown> }) => {
          if (h.failUpsert) throw new Error('simulated database error')
          h.saved.push(args.create)
          return { id: 'local-comment-1' }
        }),
        updateMany: vi.fn(async (args: { data: Record<string, unknown> }) => {
          h.childLinkUpdates.push(args.data)
          return { count: 0 }
        }),
      },
      wacrmContactIdentity: {
        findUnique: vi.fn(async () => null),
      },
    })),
  },
}))

vi.mock('@wacrm/lib/meta/social-mentions', () => ({
  fetchInstagramMentionContent: vi.fn(async () => ({
    type: 'comment', externalId: 'ig-comment-1', mediaId: 'ig-media-1', text: 'Love this!',
    authorExternalId: 'ig-user-1', authorUsername: 'casey', createdAt: null,
  })),
}))

vi.mock('@wacrm/lib/whatsapp/encryption', () => ({
  decrypt: () => JSON.stringify(h.payload),
}))

vi.mock('@wacrm/lib/automations/engine', () => ({
  runAutomationsForTrigger: vi.fn(async (input: Record<string, unknown>) => {
    h.automationCalls.push(input)
  }),
}))

import { processSocialCommentWebhookEvent } from '@wacrm/lib/meta/process-social-comments'

describe('processSocialCommentWebhookEvent', () => {
  beforeEach(() => {
    h.claimCount = 1
    h.attempts = 1
    h.manualRetryBaseline = 0
    h.payload = {
      field: 'feed',
      value: {
        item: 'comment', verb: 'add', comment_id: 'fb-comment-1', post_id: 'fb-post-1',
        message: 'Interested', from: { id: 'fb-user-1', name: 'Casey' },
      },
    }
    h.saved = []
    h.parent = null
    h.failUpsert = false
    h.eventUpdates = []
    h.claimUpdates = []
    h.childLinkUpdates = []
    h.automationCalls = []
    h.eventType = 'change.feed'
    h.connection = {
      id: 'connection-1', accountId: 'account-1', channel: 'messenger', platformAccountId: 'page-1',
      encryptedAccessToken: 'token', tokenExpiresAt: null,
      grantedPermissions: [], status: 'connected',
    }
    h.identity = null
  })

  it('claims and persists a comment with account, author, and media context', async () => {
    const result = await processSocialCommentWebhookEvent('event-1', new Date('2026-11-21T12:00:00Z'))
    expect(result).toEqual({ claimed: true, processed: true })
    expect(h.claimUpdates[0]).toMatchObject({ status: 'processing', attempts: { increment: 1 } })
    expect(h.saved[0]).toMatchObject({
      accountId: 'account-1',
      channel: 'messenger',
      externalCommentId: 'fb-comment-1',
      mediaId: 'fb-post-1',
      authorExternalId: 'fb-user-1',
      authorName: 'Casey',
      text: 'Interested',
      status: 'open',
    })
    expect(h.eventUpdates[0]).toMatchObject({ status: 'processed', processedAt: new Date('2026-11-21T12:00:00Z') })
    expect(h.automationCalls[0]).toMatchObject({
      accountId: 'account-1',
      triggerType: 'social_comment_received',
      context: { channel: 'messenger', social_comment_created: true, social_comment_media_id: 'fb-post-1' },
    })
  })

  it('does not process an event another worker already claimed', async () => {
    h.claimCount = 0
    expect(await processSocialCommentWebhookEvent('event-1')).toEqual({ claimed: false, processed: false })
    expect(h.saved).toHaveLength(0)
  })

  it('backs off after recoverable storage errors', async () => {
    h.failUpsert = true
    const now = new Date('2026-11-21T12:00:00Z')
    expect(await processSocialCommentWebhookEvent('event-1', now)).toEqual({ claimed: true, processed: false })
    expect(h.eventUpdates[0]).toMatchObject({
      status: 'pending',
      nextAttemptAt: new Date(now.getTime() + 30_000),
      lastError: 'Social comment event processing failed.',
    })
  })

  it('starts a fresh bounded retry cycle after an admin requeues a dead-letter event', async () => {
    h.attempts = 9
    h.manualRetryBaseline = 8
    h.failUpsert = true
    const now = new Date('2026-11-21T12:00:00Z')

    await processSocialCommentWebhookEvent('event-1', now)

    expect(h.eventUpdates[0]).toMatchObject({
      status: 'pending',
      nextAttemptAt: new Date(now.getTime() + 30_000),
    })
  })

  it('dispatches an Instagram mention with exact identity and stable event context', async () => {
    h.eventType = 'change.mentions'
    h.payload = { field: 'mentions', value: { media_id: '1234567890', comment_id: '1234567891' } }
    h.connection = {
      id: 'connection-1', accountId: 'account-1', channel: 'instagram', platformAccountId: '1234567892',
      encryptedAccessToken: 'token', tokenExpiresAt: null,
      grantedPermissions: ['instagram_business_basic', 'instagram_business_manage_comments'], status: 'connected',
    }
    h.identity = { contactId: 'contact-1' }

    const result = await processSocialCommentWebhookEvent('event-1')
    expect(result).toEqual({ claimed: true, processed: true })
    expect(h.mentions[0]).toMatchObject({
      accountId: 'account-1', connectionId: 'connection-1', type: 'comment',
      externalId: 'ig-comment-1', mediaId: 'ig-media-1', contactId: 'contact-1',
    })
    expect(h.automationCalls[0]).toMatchObject({
      accountId: 'account-1', triggerType: 'social_mention_received', contactId: 'contact-1',
      context: {
        channel: 'instagram', social_mention_type: 'comment', social_mention_media_id: 'ig-media-1',
        social_mention_id: 'local-mention-1',
        social_mention_external_id: 'ig-comment-1', message_text: 'Love this!',
        vars: { contact_linked: true },
      },
    })
    expect((h.automationCalls[0].context as Record<string, unknown>).dispatch_key).toBeTruthy()
  })

  it('discards pending comment events after the workspace disconnects the channel', async () => {
    h.connection.status = 'disconnected'

    expect(await processSocialCommentWebhookEvent('event-1')).toEqual({ claimed: true, processed: false })
    expect(h.eventUpdates[0]).toMatchObject({
      status: 'failed',
      lastError: 'The channel was disconnected before this event was processed.',
    })
    expect(h.saved).toHaveLength(0)
    expect(h.automationCalls).toHaveLength(0)
  })

  it('does not fetch or dispatch mentions for Messenger connections', async () => {
    h.eventType = 'change.mentions'
    h.connection = {
      id: 'connection-1', accountId: 'account-1', channel: 'messenger', platformAccountId: 'page-1',
      encryptedAccessToken: 'token', tokenExpiresAt: null, grantedPermissions: [], status: 'connected',
    }
    expect(await processSocialCommentWebhookEvent('event-1')).toEqual({ claimed: true, processed: false })
    expect(h.automationCalls).toHaveLength(0)
    expect(h.eventUpdates[0]).toMatchObject({ status: 'pending' })
  })
})
