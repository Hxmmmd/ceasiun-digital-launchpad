import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  exchangeInstagramAuthorizationCode,
  exchangeMessengerAuthorizationCode,
} from './oauth-exchange'

afterEach(() => vi.unstubAllGlobals())

describe('Instagram OAuth exchange', () => {
  it('exchanges the code server-side, upgrades the token and verifies the professional account', async () => {
    const calls: { url: string; init?: RequestInit }[] = []
    vi.stubGlobal('fetch', vi.fn(async (input: URL | RequestInfo, init?: RequestInit) => {
      const url = String(input)
      calls.push({ url, init })
      if (url.includes('/oauth/access_token')) {
        return new Response(JSON.stringify({ access_token: 'short-token', user_id: 'ig-user', permissions: 'instagram_business_basic,instagram_business_manage_messages' }), { status: 200 })
      }
      if (url.includes('graph.instagram.com') && url.includes('/access_token')) {
        return new Response(JSON.stringify({ access_token: 'long-token', expires_in: 5184000 }), { status: 200 })
      }
      return new Response(JSON.stringify({ id: 'ig-user', username: 'ceasiun', account_type: 'BUSINESS' }), { status: 200 })
    }))

    const result = await exchangeInstagramAuthorizationCode({
      code: 'authorization-code#_',
      appId: 'app-id',
      appSecret: 'server-secret',
      redirectUri: 'https://example.test/crm/api/meta/oauth/callback',
    })

    expect(result).toMatchObject({
      userId: 'ig-user',
      username: 'ceasiun',
      accountType: 'BUSINESS',
      accessToken: 'long-token',
      permissions: ['instagram_business_basic', 'instagram_business_manage_messages'],
    })
    expect(calls[0].url).toBe('https://api.instagram.com/oauth/access_token')
    expect((calls[0].init?.body as FormData).get('code')).toBe('authorization-code')
    expect(calls[2].init?.headers).toMatchObject({ Authorization: 'Bearer long-token' })
    expect(calls[2].url).not.toContain('long-token')
  })
})

describe('Messenger OAuth exchange', () => {
  it('exchanges the code, checks granted scopes and returns only Pages with messaging tasks', async () => {
    const calls: { url: string; init?: RequestInit }[] = []
    vi.stubGlobal('fetch', vi.fn(async (input: URL | RequestInfo, init?: RequestInit) => {
      const url = String(input)
      calls.push({ url, init })
      if (url.includes('/me/permissions')) {
        return new Response(JSON.stringify({ data: [
          { permission: 'pages_messaging', status: 'granted' },
          { permission: 'pages_show_list', status: 'granted' },
          { permission: 'pages_manage_engagement', status: 'declined' },
        ] }), { status: 200 })
      }
      if (url.includes('/me/accounts')) {
        return new Response(JSON.stringify({ data: [
          { id: 'page-with-messaging', name: 'Ceasiun Page', access_token: 'page-token', tasks: ['MESSAGING', 'MODERATE'] },
          { id: 'page-no-messaging', name: 'Other Page', access_token: 'unused-token', tasks: ['ADVERTISE'] },
        ] }), { status: 200 })
      }
      const endpoint = new URL(url)
      return new Response(JSON.stringify({
        access_token: endpoint.searchParams.get('grant_type') === 'fb_exchange_token' ? 'long-user-token' : 'short-user-token',
        expires_in: 5184000,
        user_id: 'fb-user',
      }), { status: 200 })
    }))

    const result = await exchangeMessengerAuthorizationCode({
      code: 'authorization-code',
      appId: 'app-id',
      appSecret: 'server-secret',
      redirectUri: 'https://example.test/crm/api/meta/oauth/callback',
    })

    expect(result.accessToken).toBe('long-user-token')
    expect(result.permissions).toEqual(['pages_messaging', 'pages_show_list'])
    expect(result.pages.map((page) => page.id)).toEqual(['page-with-messaging'])
    expect(calls.some((call) => call.url.includes('client_secret=server-secret'))).toBe(true)
  })
})
