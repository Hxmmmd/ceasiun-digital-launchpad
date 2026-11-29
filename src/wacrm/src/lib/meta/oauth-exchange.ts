import 'server-only'
import { getMetaApiBaseForChannel, type SocialMetaChannel } from '@wacrm/lib/meta/oauth-config'

interface TokenResponse {
  access_token?: string
  token_type?: string
  expires_in?: number
  user_id?: string | number
  permissions?: string | string[]
  data?: Array<{
    access_token?: string
    user_id?: string | number
    permissions?: string | string[]
  }>
}

interface MetaPage {
  id: string
  name: string
  access_token: string
  tasks?: string[]
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    // Do not surface or log response bodies because token endpoints may echo
    // credentials in diagnostics. The UI gets a stable, non-sensitive error.
    throw new Error('Meta rejected the authorization request.')
  }
  return response.json() as Promise<T>
}

function tokenFields(response: TokenResponse) {
  const data = response.data?.[0]
  const accessToken = response.access_token ?? data?.access_token
  if (!accessToken) throw new Error('Meta did not return an access token.')
  const permissions = response.permissions ?? data?.permissions ?? []
  return {
    accessToken,
    userId: String(response.user_id ?? data?.user_id ?? ''),
    permissions: Array.isArray(permissions)
      ? permissions.filter((value): value is string => typeof value === 'string')
      : permissions.split(',').map((value) => value.trim()).filter(Boolean),
  }
}

export async function exchangeInstagramAuthorizationCode(input: {
  code: string
  appId: string
  appSecret: string
  redirectUri: string
}): Promise<{
  userId: string
  username: string
  accountType: string | null
  accessToken: string
  expiresAt: Date
  permissions: string[]
}> {
  const form = new FormData()
  form.set('client_id', input.appId)
  form.set('client_secret', input.appSecret)
  form.set('grant_type', 'authorization_code')
  form.set('redirect_uri', input.redirectUri)
  form.set('code', input.code.replace(/#_$/, ''))

  const shortLived = tokenFields(await readJson<TokenResponse>(await fetch(
    'https://api.instagram.com/oauth/access_token',
    { method: 'POST', body: form, cache: 'no-store', signal: AbortSignal.timeout(15_000) },
  )))

  const longLivedUrl = new URL('https://graph.instagram.com/access_token')
  longLivedUrl.searchParams.set('grant_type', 'ig_exchange_token')
  longLivedUrl.searchParams.set('client_secret', input.appSecret)
  longLivedUrl.searchParams.set('access_token', shortLived.accessToken)
  const longLived = await readJson<TokenResponse>(await fetch(longLivedUrl, {
    cache: 'no-store', signal: AbortSignal.timeout(15_000),
  }))
  const accessToken = longLived.access_token
  if (!accessToken || !Number.isFinite(longLived.expires_in)) {
    throw new Error('Meta did not return a valid long-lived Instagram token.')
  }

  const profileUrl = new URL(`${getMetaApiBaseForChannel('instagram')}/me`)
  profileUrl.searchParams.set('fields', 'id,username,account_type')
  const profile = await readJson<{ id?: string; username?: string; account_type?: string }>(await fetch(profileUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store', signal: AbortSignal.timeout(15_000),
  }))
  if (!profile.id || !profile.username) {
    throw new Error('Meta did not return the expected Instagram Professional account profile.')
  }
  return {
    userId: profile.id,
    username: profile.username,
    accountType: profile.account_type ?? null,
    accessToken,
    expiresAt: new Date(Date.now() + Number(longLived.expires_in) * 1000),
    permissions: shortLived.permissions,
  }
}

export async function exchangeMessengerAuthorizationCode(input: {
  code: string
  appId: string
  appSecret: string
  redirectUri: string
}): Promise<{
  accessToken: string
  expiresAt: Date | null
  permissions: string[]
  pages: MetaPage[]
}> {
  const base = getMetaApiBaseForChannel('messenger')
  const codeUrl = new URL(`${base}/oauth/access_token`)
  codeUrl.searchParams.set('client_id', input.appId)
  codeUrl.searchParams.set('redirect_uri', input.redirectUri)
  codeUrl.searchParams.set('client_secret', input.appSecret)
  codeUrl.searchParams.set('code', input.code)
  const shortLived = tokenFields(await readJson<TokenResponse>(await fetch(codeUrl, {
    cache: 'no-store', signal: AbortSignal.timeout(15_000),
  })))

  const longUrl = new URL(`${base}/oauth/access_token`)
  longUrl.searchParams.set('grant_type', 'fb_exchange_token')
  longUrl.searchParams.set('client_id', input.appId)
  longUrl.searchParams.set('client_secret', input.appSecret)
  longUrl.searchParams.set('fb_exchange_token', shortLived.accessToken)
  const longLived = await readJson<TokenResponse>(await fetch(longUrl, {
    cache: 'no-store', signal: AbortSignal.timeout(15_000),
  }))
  const userToken = longLived.access_token
  if (!userToken) throw new Error('Meta did not return a long-lived Facebook user token.')

  const permissionsUrl = new URL(`${base}/me/permissions`)
  const permissions = await readJson<{ data?: Array<{ permission?: string; status?: string }> }>(await fetch(permissionsUrl, {
    headers: { Authorization: `Bearer ${userToken}` },
    cache: 'no-store', signal: AbortSignal.timeout(15_000),
  }))
  const grantedPermissions = (permissions.data ?? [])
    .filter((row) => row.status === 'granted' && typeof row.permission === 'string')
    .map((row) => row.permission as string)

  const pages: MetaPage[] = []
  let after: string | undefined
  for (let pageNumber = 0; pageNumber < 10; pageNumber += 1) {
    const pagesUrl = new URL(`${base}/me/accounts`)
    pagesUrl.searchParams.set('fields', 'id,name,access_token,tasks')
    pagesUrl.searchParams.set('limit', '100')
    if (after) pagesUrl.searchParams.set('after', after)
    const result = await readJson<{
      data?: MetaPage[]
      paging?: { cursors?: { after?: string }; next?: string }
    }>(await fetch(pagesUrl, {
      headers: { Authorization: `Bearer ${userToken}` },
      cache: 'no-store', signal: AbortSignal.timeout(15_000),
    }))
    pages.push(...(result.data ?? []).filter((item) =>
      typeof item.id === 'string' && typeof item.name === 'string' &&
      typeof item.access_token === 'string' && Array.isArray(item.tasks),
    ))
    const next = result.paging?.cursors?.after
    if (!result.paging?.next || !next || next === after) break
    after = next
  }

  return {
    accessToken: userToken,
    expiresAt: Number.isFinite(longLived.expires_in)
      ? new Date(Date.now() + Number(longLived.expires_in) * 1000)
      : null,
    permissions: grantedPermissions,
    pages: pages.filter((page) => page.tasks?.includes('MESSAGING')),
  }
}

export function toSocialChannel(channel: SocialMetaChannel): SocialMetaChannel {
  return channel
}
