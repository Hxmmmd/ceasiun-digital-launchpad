import crypto from 'node:crypto'
import type { SocialMetaChannel } from '@wacrm/lib/meta/oauth-config'

export const MAX_META_WEBHOOK_EVENTS = 500

export interface MetaWebhookEvent {
  channel: SocialMetaChannel
  platformAccountId: string
  eventType: string
  payload: Record<string, unknown>
  eventKey: string
}

interface MetaWebhookEntry {
  id?: unknown
  changes?: unknown
  messaging?: unknown
  standby?: unknown
}

interface MetaWebhookEnvelope {
  object?: unknown
  entry?: unknown
}

export class MetaWebhookPayloadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MetaWebhookPayloadError'
  }
}

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${stableJson(record[key])}`).join(',')}}`
  }
  return JSON.stringify(value)
}

function eventKey(channel: SocialMetaChannel, platformAccountId: string, eventType: string, payload: Record<string, unknown>) {
  return crypto.createHash('sha256')
    .update(`${channel}\n${platformAccountId}\n${eventType}\n${stableJson(payload)}`)
    .digest('hex')
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function channelForObject(value: unknown): SocialMetaChannel | null {
  if (value === 'instagram') return 'instagram'
  if (value === 'page') return 'messenger'
  return null
}

export function identifyMetaWebhookChannel(rawBody: string): SocialMetaChannel {
  let body: MetaWebhookEnvelope
  try {
    body = JSON.parse(rawBody) as MetaWebhookEnvelope
  } catch {
    throw new MetaWebhookPayloadError('Webhook payload is not valid JSON.')
  }
  const channel = channelForObject(body.object)
  if (!channel) throw new MetaWebhookPayloadError('Webhook object is not supported.')
  return channel
}

function nestedEventType(value: unknown, fallback: string): string {
  if (!isRecord(value)) return fallback
  if (
    isRecord(value.pass_thread_control) ||
    isRecord(value.take_thread_control) ||
    isRecord(value.request_thread_control) ||
    isRecord(value.release_thread_control)
  ) return 'handover'
  if (isRecord(value.message)) return 'message'
  if (isRecord(value.postback)) return 'postback'
  if (isRecord(value.delivery)) return 'delivery'
  if (isRecord(value.read)) return 'read'
  if (isRecord(value.reaction)) return 'reaction'
  if (isRecord(value.referral)) return 'referral'
  return fallback
}

/** Parse Meta's Instagram/Page callback and split it into independently deduplicated work items. */
export function parseMetaWebhookEvents(rawBody: string): MetaWebhookEvent[] {
  let body: MetaWebhookEnvelope
  try {
    body = JSON.parse(rawBody) as MetaWebhookEnvelope
  } catch {
    throw new MetaWebhookPayloadError('Webhook payload is not valid JSON.')
  }
  const channel = channelForObject(body.object)
  if (!channel || !Array.isArray(body.entry)) {
    throw new MetaWebhookPayloadError('Webhook object or entries are not supported.')
  }

  const result: MetaWebhookEvent[] = []
  for (const rawEntry of body.entry) {
    if (!isRecord(rawEntry) || typeof rawEntry.id !== 'string' || !rawEntry.id) {
      throw new MetaWebhookPayloadError('Webhook entry is missing its platform account ID.')
    }
    const entry = rawEntry as MetaWebhookEntry
    const parts: Array<{ eventType: string; payload: Record<string, unknown> }> = []

    if (Array.isArray(entry.changes)) {
      for (const rawChange of entry.changes) {
        if (!isRecord(rawChange)) throw new MetaWebhookPayloadError('Webhook change must be an object.')
        const field = typeof rawChange.field === 'string' ? rawChange.field : 'change'
        // Caption mentions only identify the media, so include Meta's entry
        // timestamp in their key to distinguish separate mentions on it.
        const payload = field === 'mentions' && typeof rawEntry.time === 'number'
          ? { ...rawChange, entry_time: rawEntry.time }
          : rawChange
        parts.push({ eventType: `change.${field.slice(0, 80)}`, payload })
      }
    }
    for (const key of ['messaging', 'standby'] as const) {
      if (Array.isArray(entry[key])) {
        for (const event of entry[key] as unknown[]) {
          if (!isRecord(event)) throw new MetaWebhookPayloadError(`Webhook ${key} event must be an object.`)
          parts.push({ eventType: `${key}.${nestedEventType(event, key)}`, payload: event })
        }
      }
    }

    if (parts.length === 0) parts.push({ eventType: 'entry', payload: rawEntry })
    for (const part of parts) {
      result.push({
        channel,
        platformAccountId: rawEntry.id,
        eventType: part.eventType,
        payload: part.payload,
        eventKey: eventKey(channel, rawEntry.id, part.eventType, part.payload),
      })
      if (result.length > MAX_META_WEBHOOK_EVENTS) {
        throw new MetaWebhookPayloadError('Webhook contains too many individual events.')
      }
    }
  }
  return result
}

/** Verify Meta's signature against every configured secret using constant-time comparison. */
export function verifyMetaSocialWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  channel: SocialMetaChannel,
): boolean {
  const configured = channel === 'instagram'
    ? process.env.META_INSTAGRAM_APP_SECRET || process.env.META_APP_SECRET
    : process.env.META_APP_SECRET
  return verifyMetaSocialWebhookSignatureWithSecrets(
    rawBody,
    signatureHeader,
    configured?.split(',').map((secret) => secret.trim()).filter(Boolean) ?? [],
  )
}

export function verifyMetaSocialWebhookSignatureWithSecrets(
  rawBody: string,
  signatureHeader: string | null,
  secrets: string[],
): boolean {
  if (!signatureHeader || !/^sha256=[0-9a-f]{64}$/i.test(signatureHeader)) return false
  const candidates = [...new Set(secrets.map((secret) => secret.trim()).filter(Boolean))]
  if (candidates.length === 0) return false
  const presented = Buffer.from(signatureHeader, 'utf8')
  let matched = false
  for (const secret of candidates) {
    const expected = Buffer.from(`sha256=${crypto.createHmac('sha256', secret).update(rawBody).digest('hex')}`, 'utf8')
    matched = crypto.timingSafeEqual(presented, expected) || matched
  }
  return matched
}

/** Constant-time check for the webhook subscription challenge token. */
export function verifyMetaWebhookVerifyToken(configured: string | undefined, presented: string | null): boolean {
  if (!configured?.trim() || !presented) return false
  const expected = crypto.createHash('sha256').update(configured.trim()).digest()
  const actual = crypto.createHash('sha256').update(presented).digest()
  return crypto.timingSafeEqual(expected, actual)
}
