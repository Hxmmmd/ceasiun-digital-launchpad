import { describe, expect, it, vi } from 'vitest'

vi.mock('@wacrm/lib/whatsapp/encryption', () => ({ decrypt: () => 'access-token' }))

import { fetchInstagramMentionContent } from '@wacrm/lib/meta/social-mentions'

describe('fetchInstagramMentionContent', () => {
  it('retrieves a comment mention by comment and media IDs', async () => {
    const requestCapture: { url?: URL; init?: RequestInit } = {}
    const fetcher = vi.fn<typeof fetch>(async (input, init) => {
      requestCapture.url = new URL(input.toString())
      requestCapture.init = init
      return Response.json({
        mentioned_comment: {
          id: '1234567891', text: 'Love this!', timestamp: '2026-11-21T10:00:00+0000',
          from: { id: '1234567893', username: 'casey' },
        },
      })
    })

    await expect(fetchInstagramMentionContent({
      platformAccountId: '1234567892', encryptedAccessToken: 'encrypted',
      payload: { value: { media_id: '1234567890', comment_id: '1234567891' } }, fetcher,
    })).resolves.toMatchObject({
      type: 'comment', externalId: '1234567891', mediaId: '1234567890', text: 'Love this!',
      authorExternalId: '1234567893', authorUsername: 'casey',
    })
    expect(requestCapture.url?.hostname).toBe('graph.instagram.com')
    expect(requestCapture.url?.searchParams.get('fields')).toContain('mentioned_comment.comment_id(1234567891)')
    expect(requestCapture.init).toMatchObject({ headers: { Authorization: 'Bearer access-token' } })
  })

  it('retrieves a caption mention by media ID', async () => {
    const requestCapture: { url?: URL } = {}
    const fetcher = vi.fn<typeof fetch>(async (input) => {
      requestCapture.url = new URL(input.toString())
      return Response.json({
      mentioned_media: {
        id: '1234567890', caption: 'A caption with a mention', media_type: 'IMAGE',
        timestamp: '2026-11-21T10:00:00+0000', owner: { id: '1234567892', username: 'owner' },
      },
      })
    })
    await expect(fetchInstagramMentionContent({
      platformAccountId: '1234567892', encryptedAccessToken: 'encrypted',
      payload: { value: { media_id: '1234567890' } }, fetcher,
    })).resolves.toMatchObject({
      type: 'caption', externalId: '1234567890', mediaId: '1234567890',
      text: 'A caption with a mention', authorExternalId: '1234567892',
    })
    expect(requestCapture.url?.searchParams.get('fields')).toContain('mentioned_media.media_id(1234567890)')
  })

  it('ignores malformed IDs and retries failed Graph lookups with a generic error', async () => {
    const fetcher = vi.fn()
    await expect(fetchInstagramMentionContent({
      platformAccountId: 'invalid', encryptedAccessToken: 'encrypted',
      payload: { value: { media_id: 'bad' } }, fetcher,
    })).resolves.toBeNull()
    expect(fetcher).not.toHaveBeenCalled()

    await expect(fetchInstagramMentionContent({
      platformAccountId: '1234567892', encryptedAccessToken: 'encrypted',
      payload: { value: { media_id: '1234567890' } },
      fetcher: vi.fn(async () => new Response('{}', { status: 403 })),
    })).rejects.toThrow('Instagram mention content lookup failed.')
  })
})
