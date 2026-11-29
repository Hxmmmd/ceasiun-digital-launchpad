import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { encrypt } from '@wacrm/lib/whatsapp/encryption'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { verifyMetaOAuthState } from '@wacrm/lib/meta/oauth-state'
import {
  exchangeInstagramAuthorizationCode,
  exchangeMessengerAuthorizationCode,
} from '@wacrm/lib/meta/oauth-exchange'
import {
  getMetaOAuthCredentials,
  getMetaOAuthRedirectUri,
  MetaOAuthConfigurationError,
} from '@wacrm/lib/meta/oauth-config'
import { prisma } from '@/lib/prisma'

const CALLBACK_PATH = '/crm/api/meta/oauth/callback'
const STATE_COOKIE = 'ceasiun_meta_oauth_state'
const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
}

function getSiteOrigin(): string {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!configuredOrigin) throw new MetaOAuthConfigurationError('NEXT_PUBLIC_SITE_URL is not configured.')
  const url = new URL(configuredOrigin)
  if (/(^|\.)example\.com$/i.test(url.hostname)) throw new MetaOAuthConfigurationError('NEXT_PUBLIC_SITE_URL is still a placeholder.')
  const isLocalhost = url.hostname === 'localhost' || url.hostname === '127.0.0.1'
  if (url.protocol !== 'https:' && !(isLocalhost && url.protocol === 'http:')) {
    throw new MetaOAuthConfigurationError('NEXT_PUBLIC_SITE_URL must use HTTPS.')
  }
  return url.origin
}

async function settingsRedirect(request: Request, result: string, pendingId?: string, accountId?: string) {
  let origin: string
  try {
    origin = getSiteOrigin()
  } catch {
    try {
      origin = new URL(await getMetaOAuthRedirectUri(accountId)).origin
    } catch {
      const incoming = new URL(request.url)
      if (incoming.hostname !== 'localhost' && incoming.hostname !== '127.0.0.1') {
        const response = NextResponse.json({ error: 'Meta OAuth return URL is not configured.' }, {
          status: 503,
          headers: PRIVATE_HEADERS,
        })
        response.cookies.set(STATE_COOKIE, '', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: CALLBACK_PATH,
          maxAge: 0,
        })
        return response
      }
      origin = incoming.origin
    }
  }
  const url = new URL('/dashboard/customer-operations/settings', origin)
  url.searchParams.set('tab', 'channels')
  url.searchParams.set('meta_result', result)
  if (pendingId) url.searchParams.set('meta_pending', pendingId)
  const response = NextResponse.redirect(url, 303)
  response.headers.set('Cache-Control', PRIVATE_HEADERS['Cache-Control'])
  response.headers.set('Referrer-Policy', PRIVATE_HEADERS['Referrer-Policy'])
  response.cookies.set(STATE_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: CALLBACK_PATH,
    maxAge: 0,
  })
  return response
}

export async function GET(request: Request) {
  let settingsAccountId: string | undefined
  const url = new URL(request.url)
  const state = url.searchParams.get('state') ?? ''
  const code = url.searchParams.get('code')
  const jar = await cookies()
  const cookieState = jar.get(STATE_COOKIE)?.value
  const stateSecret = process.env.BETTER_AUTH_SECRET
  const payload = stateSecret && state === cookieState
    ? verifyMetaOAuthState(state, stateSecret)
    : null

  if (!payload) return settingsRedirect(request, 'invalid_state')
  if (url.searchParams.has('error')) {
    return settingsRedirect(request, url.searchParams.get('error') === 'access_denied' ? 'cancelled' : 'failed')
  }
  if (!code) return settingsRedirect(request, 'missing_code')

  try {
    const ctx = await requireRole('admin')
    settingsAccountId = ctx.accountId
    if (ctx.accountId !== payload.accountId || ctx.userId !== payload.userId) {
      return settingsRedirect(request, 'identity_changed', undefined, payload.accountId)
    }
    const redirectUri = await getMetaOAuthRedirectUri(ctx.accountId)
    if (new URL(redirectUri).pathname !== CALLBACK_PATH) {
      throw new MetaOAuthConfigurationError('The Meta OAuth callback URI is misconfigured.')
    }
    const credentials = await getMetaOAuthCredentials(payload.channel, ctx.accountId)

    if (payload.channel === 'instagram') {
      const account = await exchangeInstagramAuthorizationCode({
        code,
        appId: credentials.appId,
        appSecret: credentials.appSecret,
        redirectUri,
      })
      if (!['BUSINESS', 'CREATOR'].includes(account.accountType?.toUpperCase() ?? '')) {
        return settingsRedirect(request, 'professional_account_required', undefined, ctx.accountId)
      }
      await prisma.wacrmChannelConnection.upsert({
        where: {
          accountId_channel_platformAccountId: {
            accountId: ctx.accountId,
            channel: 'instagram',
            platformAccountId: account.userId,
          },
        },
        create: {
          accountId: ctx.accountId,
          channel: 'instagram',
          platformAccountId: account.userId,
          displayName: account.username,
          encryptedAccessToken: encrypt(account.accessToken),
          tokenExpiresAt: account.expiresAt,
          grantedPermissions: account.permissions,
          status: 'connected',
          connectionMetadata: { accountType: account.accountType },
        },
        update: {
          displayName: account.username,
          encryptedAccessToken: encrypt(account.accessToken),
          encryptedRefreshToken: null,
          tokenExpiresAt: account.expiresAt,
          grantedPermissions: account.permissions,
          status: 'connected',
          connectionMetadata: { accountType: account.accountType },
        },
      })
      return settingsRedirect(request, 'connected_instagram', undefined, ctx.accountId)
    }

    const result = await exchangeMessengerAuthorizationCode({
      code,
      appId: credentials.appId,
      appSecret: credentials.appSecret,
      redirectUri,
    })
    if (result.pages.length === 0) return settingsRedirect(request, 'no_messenger_pages', undefined, ctx.accountId)

    const pending = await prisma.wacrmMetaOAuthPending.create({
      data: {
        accountId: ctx.accountId,
        userId: ctx.userId,
        channel: 'messenger',
        encryptedPayload: encrypt(JSON.stringify({
          permissions: result.permissions,
          userTokenExpiresAt: result.expiresAt?.toISOString() ?? null,
          pages: result.pages.map((page) => ({
            id: page.id,
            name: page.name,
            accessToken: page.access_token,
            tasks: page.tasks ?? [],
          })),
        })),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
      select: { id: true },
    })
    return settingsRedirect(request, 'select_messenger_page', pending.id, ctx.accountId)
  } catch (error) {
    if (error instanceof MetaOAuthConfigurationError) {
      return settingsRedirect(request, 'setup_missing', undefined, settingsAccountId ?? payload.accountId)
    }
    // Never reflect provider response bodies or tokens into a redirect URL.
    console.error('[meta-oauth-callback] Connection failed.', error instanceof Error ? error.name : 'unknown')
    return settingsRedirect(request, 'connection_failed', undefined, settingsAccountId ?? payload.accountId)
  }
}
