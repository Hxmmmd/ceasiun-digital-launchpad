import { prisma } from '@/lib/prisma'
import { requireApiKey } from '@wacrm/lib/auth/api-context'
import { fail, ok, toApiErrorResponse } from '@wacrm/lib/api/v1/respond'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const CHANNELS = new Set(['whatsapp', 'instagram', 'messenger'])
const BODY_LIMIT = 8 * 1024

async function readBodyLimited(request: Request): Promise<string | null> {
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > BODY_LIMIT) return null
  if (!request.body) return ''

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let totalBytes = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    totalBytes += value.byteLength
    if (totalBytes > BODY_LIMIT) {
      await reader.cancel()
      return null
    }
    chunks.push(value)
  }

  const body = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.byteLength
  }
  return new TextDecoder().decode(body)
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const ctx = await requireApiKey(request, 'contacts:write')
    const { id: contactId } = await params
    if (!UUID.test(contactId)) return fail('bad_request', 'Invalid contact ID', 400)

    const rawBody = await readBodyLimited(request)
    if (rawBody === null) {
      return fail('bad_request', 'Request body is too large', 413)
    }
    let body: Record<string, unknown> | null
    try {
      body = JSON.parse(rawBody || 'null') as Record<string, unknown> | null
    } catch {
      return fail('bad_request', 'Request body must be valid JSON', 400)
    }
    const channel = typeof body?.channel === 'string' ? body.channel : ''
    const status = typeof body?.status === 'string' ? body.status : ''
    const submittedSource = typeof body?.source === 'string' ? body.source.trim() : ''
    const sourcePrefix = `api_key:${ctx.keyId}:`
    const source = `${sourcePrefix}${submittedSource}`
    const evidenceRef = typeof body?.evidence_ref === 'string' ? body.evidence_ref.trim() : null
    const idempotencyKey = typeof body?.idempotency_key === 'string' ? body.idempotency_key.trim() : ''
    const occurredAt = typeof body?.occurred_at === 'string' ? new Date(body.occurred_at) : new Date()

    if (!body || !CHANNELS.has(channel) || !['granted', 'revoked'].includes(status)) {
      return fail('bad_request', 'Choose a supported channel and granted or revoked status', 400)
    }
    if (submittedSource.length < 2 || source.length > 120 || (evidenceRef && evidenceRef.length > 500)) {
      return fail('bad_request', 'Source must be 2 characters or more and fit within the 120-character audit field; evidence reference is limited to 500 characters', 400)
    }
    if (!idempotencyKey || idempotencyKey.length > 120) {
      return fail('bad_request', 'Provide a unique idempotency_key up to 120 characters', 400)
    }
    if (Number.isNaN(occurredAt.getTime()) || occurredAt.getTime() > Date.now() + 5 * 60_000) {
      return fail('bad_request', 'Consent date must be valid and no later than five minutes in the future', 400)
    }

    const contact = await prisma.wacrmContacts.findFirst({
      where: { id: contactId, accountId: ctx.accountId },
      select: { id: true },
    })
    if (!contact) return fail('not_found', 'Contact not found', 404)

    const result = await prisma.wacrmMarketingConsent.createMany({
      data: [{
        accountId: ctx.accountId,
        contactId,
        channel,
        purpose: 'marketing',
        status,
        source,
        evidenceRef,
        idempotencyKey,
        occurredAt,
        capturedBy: null,
      }],
      skipDuplicates: true,
    })
    const existing = await prisma.wacrmMarketingConsent.findFirst({
      where: { accountId: ctx.accountId, channel, idempotencyKey },
      select: { id: true, contactId: true, channel: true, status: true, source: true, evidenceRef: true, occurredAt: true, createdAt: true },
    })
    if (!existing) return fail('internal', 'Could not confirm consent event persistence', 500)
    if (existing.contactId !== contactId) {
      return fail('conflict', 'This idempotency_key has already been used for another contact', 409)
    }

    const { contactId: _contactId, ...record } = existing
    return ok({ record, duplicate: result.count === 0 }, result.count === 0 ? 200 : 201)
  } catch (err) {
    return toApiErrorResponse(err)
  }
}
