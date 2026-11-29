import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { CrmChannel } from '@wacrm/lib/channels/capabilities'

const MAX_AGE_MS = 10 * 60 * 1000
const FUTURE_CLOCK_SKEW_MS = 60 * 1000
const SIGNATURE_PATTERN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/

export interface MetaOAuthStatePayload {
  channel: Exclude<CrmChannel, 'whatsapp'>
  accountId: string
  userId: string
  nonce: string
  issuedAt: number
}

export function createMetaOAuthState(
  input: Omit<MetaOAuthStatePayload, 'nonce' | 'issuedAt'>,
  secret: string,
  now = Date.now(),
): string {
  if (!secret) throw new Error('OAuth signing secret is required')
  if (input.channel !== 'instagram' && input.channel !== 'messenger') {
    throw new Error('Unsupported Meta OAuth channel')
  }

  const payload: MetaOAuthStatePayload = {
    ...input,
    nonce: randomBytes(24).toString('base64url'),
    issuedAt: now,
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = createHmac('sha256', secret).update(encoded).digest('base64url')
  return `${encoded}.${signature}`
}

export function verifyMetaOAuthState(
  state: string,
  secret: string,
  now = Date.now(),
): MetaOAuthStatePayload | null {
  if (!secret || !SIGNATURE_PATTERN.test(state)) return null
  const [encoded, providedSignature] = state.split('.')
  const expectedSignature = createHmac('sha256', secret).update(encoded).digest()
  let actualSignature: Buffer
  try {
    actualSignature = Buffer.from(providedSignature, 'base64url')
  } catch {
    return null
  }
  if (
    actualSignature.length !== expectedSignature.length ||
    !timingSafeEqual(actualSignature, expectedSignature)
  ) {
    return null
  }

  let payload: unknown
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
  } catch {
    return null
  }
  if (!isMetaOAuthStatePayload(payload)) return null
  if (payload.issuedAt > now + FUTURE_CLOCK_SKEW_MS) return null
  if (now - payload.issuedAt > MAX_AGE_MS) return null
  return payload
}

function isMetaOAuthStatePayload(value: unknown): value is MetaOAuthStatePayload {
  if (!value || typeof value !== 'object') return false
  const payload = value as Partial<MetaOAuthStatePayload>
  return (
    (payload.channel === 'instagram' || payload.channel === 'messenger') &&
    typeof payload.accountId === 'string' && payload.accountId.length > 0 &&
    typeof payload.userId === 'string' && payload.userId.length > 0 &&
    typeof payload.nonce === 'string' && payload.nonce.length >= 32 &&
    typeof payload.issuedAt === 'number' && Number.isSafeInteger(payload.issuedAt)
  )
}
