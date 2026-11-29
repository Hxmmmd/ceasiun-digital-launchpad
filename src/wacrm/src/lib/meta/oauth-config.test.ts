import { describe, expect, it } from 'vitest'
import { buildMetaAuthorizationUrl } from './oauth-config'

describe('Meta authorization URL', () => {
  it('uses Instagram Business Login scopes and redirect state', () => {
    const url = new URL(buildMetaAuthorizationUrl({
      channel: 'instagram',
      appId: 'test-app',
      redirectUri: 'https://example.test/crm/api/meta/oauth/callback',
      state: 'signed-state',
    }))
    expect(url.origin + url.pathname).toBe('https://www.instagram.com/oauth/authorize')
    expect(url.searchParams.get('scope')).toBe('instagram_business_basic,instagram_business_manage_messages,instagram_business_manage_comments')
    expect(url.searchParams.get('state')).toBe('signed-state')
    expect(url.searchParams.get('response_type')).toBe('code')
  })

  it('uses the configured Graph API version and Page permissions for Messenger', () => {
    const url = new URL(buildMetaAuthorizationUrl({
      channel: 'messenger',
      appId: 'test-app',
      redirectUri: 'https://example.test/crm/api/meta/oauth/callback',
      state: 'signed-state',
      graphVersion: 'v27.0',
    }))
    expect(url.origin + url.pathname).toBe('https://www.facebook.com/v27.0/dialog/oauth')
    expect(url.searchParams.get('scope')).toContain('pages_messaging')
    expect(url.searchParams.get('scope')).toContain('pages_manage_engagement')
  })
})
