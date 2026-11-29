import { describe, expect, it } from 'vitest'
import { normalizeSocialCommentEvent } from '@wacrm/lib/meta/social-comment'

describe('normalizeSocialCommentEvent', () => {
  it('normalizes Instagram comment webhook changes with media and author context', () => {
    expect(normalizeSocialCommentEvent('instagram', 'change.comments', {
      field: 'comments',
      value: {
        id: 'ig-comment-1',
        text: 'How much?',
        timestamp: '2026-11-21T10:00:00+0000',
        from: { id: 'ig-user-1', username: 'customer' },
        media: { id: 'ig-media-1', media_product_type: 'FEED', permalink: 'https://instagram.com/p/example' },
      },
    })).toEqual({
      channel: 'instagram',
      verb: 'add',
      externalCommentId: 'ig-comment-1',
      mediaId: 'ig-media-1',
      mediaUrl: 'https://instagram.com/p/example',
      mediaType: 'FEED',
      parentExternalCommentId: null,
      authorExternalId: 'ig-user-1',
      authorUsername: 'customer',
      authorName: null,
      text: 'How much?',
      status: 'open',
      canReply: null,
      canPrivateReply: true,
      externalCreatedAt: new Date('2026-11-21T10:00:00+0000'),
    })
  })

  it('normalizes Facebook Page comments and nested reply references', () => {
    const comment = normalizeSocialCommentEvent('messenger', 'change.feed', {
      field: 'feed',
      value: {
        item: 'comment',
        verb: 'add',
        comment_id: 'fb-comment-1',
        post_id: 'fb-post-1',
        parent_id: 'fb-parent-1',
        message: 'Interested',
        created_time: 1795255200,
        from: { id: 'fb-user-1', name: 'Casey' },
      },
    })
    expect(comment).toMatchObject({
      channel: 'messenger',
      externalCommentId: 'fb-comment-1',
      mediaId: 'fb-post-1',
      parentExternalCommentId: 'fb-parent-1',
      authorExternalId: 'fb-user-1',
      authorName: 'Casey',
      text: 'Interested',
      status: 'open',
    })
    expect(comment?.externalCreatedAt?.getTime()).toBe(1795255200 * 1000)
  })

  it('records comment removals without retaining deleted text', () => {
    expect(normalizeSocialCommentEvent('messenger', 'change.feed', {
      field: 'feed',
      value: { item: 'comment', verb: 'remove', comment_id: 'fb-comment-2', post_id: 'fb-post-1', message: 'deleted text' },
    })).toMatchObject({ status: 'deleted', text: '', canPrivateReply: null })
  })

  it('normalizes eligible Instagram live comments and moderation status updates', () => {
    expect(normalizeSocialCommentEvent('instagram', 'change.live_comments', {
      field: 'live_comments',
      value: {
        id: 'live-comment-1',
        text: 'Great stream',
        is_deleted: true,
        from: { id: 'ig-user-2', username: 'viewer' },
        media: { id: 'live-media-1', media_product_type: 'LIVE' },
      },
    })).toMatchObject({ status: 'deleted', text: '' })
    expect(normalizeSocialCommentEvent('messenger', 'change.feed', {
      field: 'feed',
      value: { item: 'comment', verb: 'hide', comment_id: 'fb-comment-3', post_id: 'fb-post-1' },
    })).toMatchObject({ status: 'hidden' })
  })

  it('ignores non-comment and incomplete events rather than inventing identities', () => {
    expect(normalizeSocialCommentEvent('messenger', 'change.feed', {
      field: 'feed', value: { item: 'post', verb: 'add', post_id: 'fb-post-1' },
    })).toBeNull()
    expect(normalizeSocialCommentEvent('instagram', 'change.comments', {
      field: 'comments', value: { id: 'comment-without-media', text: 'hi' },
    })).toBeNull()
  })
})
