import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

export type CustomerConsentChannel = 'whatsapp' | 'instagram' | 'messenger'
export type CustomerConsentStatus = 'granted' | 'revoked'

export interface CustomerConsentLinkPayload {
  version: 1
  accountId: string
  contactId: string
  channel: CustomerConsentChannel
  status: CustomerConsentStatus
  expiresAt: number
  nonce: string
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const CHANNELS = new Set<CustomerConsentChannel>(['whatsapp', 'instagram', 'messenger'])
const STATUSES = new Set<CustomerConsentStatus>(['granted', 'revoked'])
const LINK_TTL_SECONDS = 30 * 24 * 60 * 60
const TOKEN_CONTEXT = 'crm-customer-consent-v1'

function signingSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET?.trim()
  if (!secret || secret.length < 32) throw new Error('BETTER_AUTH_SECRET must contain at least 32 characters to create public consent links.')
  return secret
}

function sign(encodedPayload: string): Buffer {
  return createHmac('sha256', signingSecret()).update(`${TOKEN_CONTEXT}.${encodedPayload}`).digest()
}

export function createCustomerConsentLink(input: {
  accountId: string
  contactId: string
  channel: CustomerConsentChannel
  status: CustomerConsentStatus
  now?: number
}): { token: string; payload: CustomerConsentLinkPayload } {
  if (!UUID.test(input.accountId) || !UUID.test(input.contactId) || !CHANNELS.has(input.channel) || !STATUSES.has(input.status)) {
    throw new Error('A valid workspace, contact, channel, and consent action are required.')
  }
  const now = input.now ?? Date.now()
  const payload: CustomerConsentLinkPayload = {
    version: 1,
    accountId: input.accountId,
    contactId: input.contactId,
    channel: input.channel,
    status: input.status,
    expiresAt: Math.floor(now / 1000) + LINK_TTL_SECONDS,
    nonce: randomBytes(16).toString('hex'),
  }
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = sign(encodedPayload).toString('base64url')
  return { token: `${encodedPayload}.${signature}`, payload }
}

export function verifyCustomerConsentLink(token: string, now = Date.now()): CustomerConsentLinkPayload | null {
  if (token.length > 2048) return null
  const [encodedPayload, encodedSignature, extra] = token.split('.')
  if (!encodedPayload || !encodedSignature || extra) return null

  let provided: Buffer
  let payload: unknown
  try {
    provided = Buffer.from(encodedSignature, 'base64url')
    const expected = sign(encodedPayload)
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return null
    payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'))
  } catch {
    return null
  }
  if (!payload || typeof payload !== 'object') return null
  const value = payload as Partial<CustomerConsentLinkPayload>
  if (
    value.version !== 1 ||
    typeof value.accountId !== 'string' || !UUID.test(value.accountId) ||
    typeof value.contactId !== 'string' || !UUID.test(value.contactId) ||
    typeof value.channel !== 'string' || !CHANNELS.has(value.channel as CustomerConsentChannel) ||
    typeof value.status !== 'string' || !STATUSES.has(value.status as CustomerConsentStatus) ||
    typeof value.expiresAt !== 'number' || !Number.isSafeInteger(value.expiresAt) || value.expiresAt <= Math.floor(now / 1000) ||
    typeof value.nonce !== 'string' || !/^[0-9a-f]{32}$/.test(value.nonce)
  ) return null
  return value as CustomerConsentLinkPayload
}
