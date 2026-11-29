import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const CHANNELS = new Set(['whatsapp', 'instagram', 'messenger'])

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId } = await requireRole('agent')
    const { id: contactId } = await params
    if (!UUID.test(contactId)) return NextResponse.json({ error: 'Invalid contact.' }, { status: 400 })
    const contact = await prisma.wacrmContacts.findFirst({ where: { id: contactId, accountId }, select: { id: true } })
    if (!contact) return NextResponse.json({ error: 'Contact was not found in this workspace.' }, { status: 404 })
    const records = await prisma.wacrmMarketingConsent.findMany({
      where: { accountId, contactId, purpose: 'marketing' },
      select: { id: true, channel: true, status: true, source: true, evidenceRef: true, occurredAt: true, capturedBy: true, createdAt: true },
      orderBy: [{ occurredAt: 'desc' }, { createdAt: 'desc' }],
      take: 100,
    })
    return NextResponse.json({ records }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId, userId } = await requireRole('agent')
    const { id: contactId } = await params
    if (!UUID.test(contactId)) return NextResponse.json({ error: 'Invalid contact.' }, { status: 400 })
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    const channel = typeof body?.channel === 'string' ? body.channel : ''
    const status = typeof body?.status === 'string' ? body.status : ''
    const source = typeof body?.source === 'string' ? body.source.trim() : ''
    const evidenceRef = typeof body?.evidence_ref === 'string' ? body.evidence_ref.trim() : null
    const occurredAt = typeof body?.occurred_at === 'string' ? new Date(body.occurred_at) : new Date()
    if (!body || !CHANNELS.has(channel) || !['granted', 'revoked'].includes(status)) {
      return NextResponse.json({ error: 'Choose a supported channel and a granted or revoked status.' }, { status: 400 })
    }
    if (source.length < 2 || source.length > 120 || (evidenceRef && evidenceRef.length > 500)) {
      return NextResponse.json({ error: 'Add a consent source up to 120 characters and an optional evidence reference up to 500 characters.' }, { status: 400 })
    }
    if (Number.isNaN(occurredAt.getTime()) || occurredAt.getTime() > Date.now() + 5 * 60_000) {
      return NextResponse.json({ error: 'Consent date must be a valid time no later than five minutes in the future.' }, { status: 400 })
    }
    const contact = await prisma.wacrmContacts.findFirst({ where: { id: contactId, accountId }, select: { id: true } })
    if (!contact) return NextResponse.json({ error: 'Contact was not found in this workspace.' }, { status: 404 })

    const record = await prisma.wacrmMarketingConsent.create({
      data: { accountId, contactId, channel, purpose: 'marketing', status, source, evidenceRef, occurredAt, capturedBy: userId },
      select: { id: true, channel: true, status: true, source: true, evidenceRef: true, occurredAt: true, capturedBy: true, createdAt: true },
    })
    return NextResponse.json({ record }, { status: 201, headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
