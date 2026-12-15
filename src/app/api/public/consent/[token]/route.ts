import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyCustomerConsentLink } from '@wacrm/lib/marketing/consent-link'

const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
const MAX_BODY_BYTES = 2048

async function readBodyLimited(request: Request): Promise<string | null> {
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) return null
  if (!request.body) return ''

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let totalBytes = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    totalBytes += value.byteLength
    if (totalBytes > MAX_BODY_BYTES) {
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

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const rawBody = await readBodyLimited(request)
    if (rawBody === null) {
      return NextResponse.json({ error: 'Request is too large.' }, { status: 413, headers: PRIVATE_HEADERS })
    }
    let body: Record<string, unknown> | null
    try {
      body = JSON.parse(rawBody || 'null') as Record<string, unknown> | null
    } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400, headers: PRIVATE_HEADERS })
    }
    if (body?.confirmed !== true) {
      return NextResponse.json({ error: 'Confirm your choice to continue.' }, { status: 400, headers: PRIVATE_HEADERS })
    }

    const { token } = await params
    const payload = verifyCustomerConsentLink(token)
    if (!payload) return NextResponse.json({ error: 'This consent link is invalid or expired.' }, { status: 404, headers: PRIVATE_HEADERS })
    const contact = await prisma.wacrmContacts.findFirst({
      where: { id: payload.contactId, accountId: payload.accountId },
      select: { id: true },
    })
    if (!contact) return NextResponse.json({ error: 'This consent link is invalid or expired.' }, { status: 404, headers: PRIVATE_HEADERS })

    const idempotencyKey = `public_form:${payload.nonce}`
    const createResult = await prisma.wacrmMarketingConsent.createMany({
      data: [{
        accountId: payload.accountId,
        contactId: payload.contactId,
        channel: payload.channel,
        purpose: 'marketing',
        status: payload.status,
        source: 'customer_public_form',
        evidenceRef: payload.nonce,
        idempotencyKey,
        occurredAt: new Date(),
        capturedBy: null,
      }],
      skipDuplicates: true,
    })
    const record = await prisma.wacrmMarketingConsent.findFirst({
      where: { accountId: payload.accountId, channel: payload.channel, idempotencyKey },
      select: { contactId: true, status: true },
    })
    if (!record || record.contactId !== payload.contactId) {
      return NextResponse.json({ error: 'Could not record this choice.' }, { status: 500, headers: PRIVATE_HEADERS })
    }
    return NextResponse.json({ status: record.status, duplicate: createResult.count === 0 }, { status: createResult.count ? 201 : 200, headers: PRIVATE_HEADERS })
  } catch {
    return NextResponse.json({ error: 'Could not record this choice.' }, { status: 500, headers: PRIVATE_HEADERS })
  }
}
