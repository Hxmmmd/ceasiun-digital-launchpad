function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function stringValue(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

export type MetaThreadControlStatus = 'owned' | 'not_owned' | 'idle' | 'unknown'

export interface MetaConversationControlUpdate {
  customerExternalId: string
  status: MetaThreadControlStatus
  ownerAppId: string | null
  reason: string | null
}

/** Normalize Meta's handover events and Business Agent handoff notices. */
export function normalizeMetaConversationControl(input: {
  eventType: string
  payload: unknown
  platformAccountId: string
  currentAppId: string | null
}): MetaConversationControlUpdate | null {
  if (!isRecord(input.payload)) return null
  const event = input.eventType.startsWith('change.') && isRecord(input.payload.value)
    ? input.payload.value
    : input.payload
  if (!isRecord(event)) return null

  const sender = isRecord(event.sender) ? stringValue(event.sender.id) : null
  const recipient = isRecord(event.recipient) ? stringValue(event.recipient.id) : null
  const customerExternalId = sender === input.platformAccountId
    ? recipient
    : recipient === input.platformAccountId ? sender : null
  if (!customerExternalId) return null

  const message = isRecord(event.message) ? event.message : null
  const handoffReason = stringValue(event.handoff_reason) ?? stringValue(message?.handoff_reason)
  const adminText = stringValue(message?.admin_text)
  if (adminText || handoffReason) {
    return {
      customerExternalId,
      status: 'not_owned',
      ownerAppId: null,
      reason: handoffReason,
    }
  }

  for (const key of ['pass_thread_control', 'take_thread_control']) {
    if (!isRecord(event[key])) continue
    const ownerAppId = stringValue(event[key].new_owner_app_id)
    if (!ownerAppId) return null
    return {
      customerExternalId,
      status: input.currentAppId
        ? ownerAppId === input.currentAppId ? 'owned' : 'not_owned'
        : 'unknown',
      ownerAppId,
      reason: null,
    }
  }

  if (isRecord(event.release_thread_control)) {
    return { customerExternalId, status: 'idle', ownerAppId: null, reason: null }
  }

  // A request does not transfer ownership. It must not make this app appear
  // able to send until Meta confirms a pass/take event.
  return null
}
