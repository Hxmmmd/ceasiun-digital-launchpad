import 'server-only'
import { createHash, timingSafeEqual } from 'node:crypto'
import { metaGraphApiBase } from '@wacrm/lib/meta/graph-api'
import { decrypt, isEncryptionKeyConfigured } from '@wacrm/lib/whatsapp/encryption'
import { prisma } from '@/lib/prisma'

export type SocialMetaChannel = 'instagram' | 'messenger'

export class MetaOAuthConfigurationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MetaOAuthConfigurationError'
  }
}

async function loadAccountConfig(accountId: string) {
  return prisma.wacrmMetaAppConfig.findUnique({
    where: { accountId },
    select: {
      appId: true,
      appSecretEncrypted: true,
      instagramAppId: true,
      instagramAppSecretEncrypted: true,
      publicAppOrigin: true,
      webhookVerifyTokenHash: true,
      webhookVerifyTokenEncrypted: true,
    },
  })
}

function appSecretFromConfig(
  channel: SocialMetaChannel,
  config: Awaited<ReturnType<typeof loadAccountConfig>>,
) {
  const encryptedSecret = channel === 'instagram'
    ? config?.instagramAppSecretEncrypted || config?.appSecretEncrypted
    : config?.appSecretEncrypted
  if (encryptedSecret) return decrypt(encryptedSecret).trim()
  return channel === 'instagram'
    ? process.env.META_INSTAGRAM_APP_SECRET?.trim() || process.env.META_APP_SECRET?.trim()
    : process.env.META_APP_SECRET?.trim()
}

export async function getMetaOAuthAppSecret(channel: SocialMetaChannel, accountId: string) {
  return appSecretFromConfig(channel, await loadAccountConfig(accountId))
}

export async function getMetaOAuthCredentials(channel: SocialMetaChannel, accountId: string) {
  const config = await loadAccountConfig(accountId)
  const appId = channel === 'instagram'
    ? config?.instagramAppId?.trim() || process.env.META_INSTAGRAM_APP_ID?.trim() || config?.appId?.trim() || process.env.META_APP_ID?.trim()
    : config?.appId?.trim() || process.env.META_APP_ID?.trim()
  const appSecret = appSecretFromConfig(channel, config)
  if (!appId || !appSecret) {
    throw new MetaOAuthConfigurationError('Meta app credentials are not configured for this channel.')
  }
  return { appId, appSecret }
}

export async function getMetaOAuthRedirectUri(accountId?: string): Promise<string> {
  const config = accountId ? await loadAccountConfig(accountId) : null
  const explicitRedirect = process.env.META_OAUTH_REDIRECT_URI?.trim()
  const accountOrigin = config?.publicAppOrigin?.trim()
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  let configuredOrigin = ''
  try {
    if (accountOrigin) configuredOrigin = new URL(accountOrigin).origin
    else if (siteUrl) {
      const parsedSiteUrl = new URL(siteUrl)
      if (!/(^|\.)example\.com$/i.test(parsedSiteUrl.hostname)) configuredOrigin = parsedSiteUrl.origin
    }
  } catch {
    throw new MetaOAuthConfigurationError('The public CRM origin must be an absolute URL.')
  }
  let value = explicitRedirect || ''
  if (!value && configuredOrigin) value = new URL('/crm/api/meta/oauth/callback', configuredOrigin).toString()
  if (!value) {
    throw new MetaOAuthConfigurationError('Set the public CRM origin in Meta settings or configure META_OAUTH_REDIRECT_URI.')
  }
  let uri: URL
  try {
    uri = new URL(value)
  } catch {
    throw new MetaOAuthConfigurationError('META_OAUTH_REDIRECT_URI must be an absolute URL.')
  }
  const isLocalhost = uri.hostname === 'localhost' || uri.hostname === '127.0.0.1'
  if (uri.protocol !== 'https:' && !(isLocalhost && uri.protocol === 'http:')) {
    throw new MetaOAuthConfigurationError('Meta OAuth redirect URI must use HTTPS.')
  }
  if (uri.pathname !== '/crm/api/meta/oauth/callback' || uri.search || uri.hash) {
    throw new MetaOAuthConfigurationError('Meta OAuth redirect URI must use the configured CRM callback path without query parameters.')
  }
  if (configuredOrigin) {
    let siteOrigin: string
    try {
      siteOrigin = new URL(configuredOrigin).origin
    } catch {
      throw new MetaOAuthConfigurationError('NEXT_PUBLIC_SITE_URL must be an absolute URL.')
    }
    if (siteOrigin !== uri.origin) {
      throw new MetaOAuthConfigurationError('Meta OAuth redirect origin must match NEXT_PUBLIC_SITE_URL.')
    }
  }
  return uri.toString()
}

export async function isMetaWebhookVerifyTokenValid(presented: string | null) {
  const environmentToken = process.env.META_WEBHOOK_VERIFY_TOKEN?.trim()
  if (environmentToken && presented?.trim()) {
    const expected = createHash('sha256').update(environmentToken).digest()
    const actual = createHash('sha256').update(presented.trim()).digest()
    if (expected.length === actual.length && timingSafeEqual(expected, actual)) return true
  }
  if (!presented?.trim()) return false
  const candidateHash = createHash('sha256').update(presented.trim()).digest('hex')
  const configured = await prisma.wacrmMetaAppConfig.findFirst({
    where: { webhookVerifyTokenHash: candidateHash },
    select: { accountId: true },
  })
  return !!configured
}

export function buildMetaAuthorizationUrl(input: {
  channel: SocialMetaChannel
  appId: string
  redirectUri: string
  state: string
  graphVersion?: string
}): string {
  const { channel, appId, redirectUri, state } = input
  const url = channel === 'instagram'
    ? new URL('https://www.instagram.com/oauth/authorize')
    : new URL(`https://www.facebook.com/${input.graphVersion ?? 'v27.0'}/dialog/oauth`)
  url.searchParams.set('client_id', appId)
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('state', state)
  url.searchParams.set('scope', channel === 'instagram'
    ? 'instagram_business_basic,instagram_business_manage_messages,instagram_business_manage_comments'
    : 'pages_show_list,pages_messaging,pages_manage_metadata,pages_read_engagement,pages_read_user_content,pages_manage_engagement')
  if (channel === 'instagram') {
    url.searchParams.set('enable_fb_login', 'false')
    url.searchParams.set('force_reauth', 'false')
  }
  return url.toString()
}

export function getMetaApiBaseForChannel(channel: SocialMetaChannel): string {
  return metaGraphApiBase(channel === 'instagram' ? 'graph.instagram.com' : 'graph.facebook.com')
}

export async function getMetaOAuthSetup(channel: SocialMetaChannel, accountId: string) {
  const config = await loadAccountConfig(accountId)
  const appId = channel === 'instagram'
    ? !!(config?.instagramAppId?.trim() || process.env.META_INSTAGRAM_APP_ID?.trim() || config?.appId?.trim() || process.env.META_APP_ID?.trim())
    : !!(config?.appId?.trim() || process.env.META_APP_ID?.trim())
  const appSecret = channel === 'instagram'
    ? !!(config?.instagramAppSecretEncrypted || config?.appSecretEncrypted || process.env.META_INSTAGRAM_APP_SECRET?.trim() || process.env.META_APP_SECRET?.trim())
    : !!(config?.appSecretEncrypted || process.env.META_APP_SECRET?.trim())
  let redirectUri = false
  try {
    await getMetaOAuthRedirectUri(accountId)
    redirectUri = true
  } catch {
    // Return a boolean diagnostic only; never reflect environment contents.
  }
  return {
    appId,
    appSecret,
    redirectUri,
    stateSigning: !!process.env.BETTER_AUTH_SECRET,
    tokenEncryption: isEncryptionKeyConfigured(),
  }
}
