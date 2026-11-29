import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { createMetaOAuthState } from '@wacrm/lib/meta/oauth-state'
import {
  buildMetaAuthorizationUrl,
  getMetaOAuthCredentials,
  getMetaOAuthRedirectUri,
  MetaOAuthConfigurationError,
  type SocialMetaChannel,
} from '@wacrm/lib/meta/oauth-config'
import { getMetaGraphApiVersion } from '@wacrm/lib/meta/graph-api'

const CALLBACK_PATH = '/crm/api/meta/oauth/callback'
const STATE_COOKIE = 'ceasiun_meta_oauth_state'
const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
}

function isSocialChannel(value: string): value is SocialMetaChannel {
  return value === 'instagram' || value === 'messenger'
}

export async function GET(
  request: Request,
  context: RouteContext<'/crm/api/meta/oauth/[channel]/start'>,
) {
  try {
    const { channel: channelParam } = await context.params
    if (!isSocialChannel(channelParam)) {
      return NextResponse.json({ error: 'Unsupported Meta channel.' }, {
        status: 404,
        headers: PRIVATE_HEADERS,
      })
    }
    const channel = channelParam
    const ctx = await requireRole('admin')
    const credentials = await getMetaOAuthCredentials(channel, ctx.accountId)
    const redirectUri = await getMetaOAuthRedirectUri(ctx.accountId)
    if (new URL(redirectUri).pathname !== CALLBACK_PATH) {
      throw new MetaOAuthConfigurationError('The Meta OAuth callback URI is misconfigured.')
    }
    const stateSecret = process.env.BETTER_AUTH_SECRET
    if (!stateSecret) throw new MetaOAuthConfigurationError('OAuth state signing is not configured.')
    const state = createMetaOAuthState({ channel, accountId: ctx.accountId, userId: ctx.userId }, stateSecret)
    const authorizationUrl = buildMetaAuthorizationUrl({
      channel,
      appId: credentials.appId,
      redirectUri,
      state,
      graphVersion: getMetaGraphApiVersion(),
    })

    const response = NextResponse.redirect(authorizationUrl, 302)
    response.headers.set('Cache-Control', PRIVATE_HEADERS['Cache-Control'])
    response.headers.set('Referrer-Policy', PRIVATE_HEADERS['Referrer-Policy'])
    const jar = await cookies()
    jar.set(STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: CALLBACK_PATH,
      maxAge: 10 * 60,
    })
    return response
  } catch (error) {
    if (error instanceof MetaOAuthConfigurationError) {
      return NextResponse.json({ error: error.message }, {
        status: 503,
        headers: PRIVATE_HEADERS,
      })
    }
    return toErrorResponse(error)
  }
}
