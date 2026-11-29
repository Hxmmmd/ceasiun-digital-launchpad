import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { createCustomerConsentLink, type CustomerConsentChannel, type CustomerConsentStatus } from '@wacrm/lib/marketing/consent-link'

const CHANNELS = new Set<CustomerConsentChannel>(['whatsapp', 'instagram', 'messenger'])
const STATUSES = new Set<CustomerConsentStatus>(['granted', 'revoked'])
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId } = await requireRole('agent')
    const { id: contactId } = await params
    if (!UUID.test(contactId)) return NextResponse.json({ error: 'Contact was not found.' }, { status: 404 })
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    const channel = typeof body?.channel === 'string' ? body.channel : ''
    const status = typeof body?.status === 'string' ? body.status : ''
    if (!CHANNELS.has(channel as CustomerConsentChannel) || !STATUSES.has(status as CustomerConsentStatus)) {
      return NextResponse.json({ error: 'Choose a supported channel and permission action.' }, { status: 400 })
    }

    const contact = await prisma.wacrmContacts.findFirst({ where: { id: contactId, accountId }, select: { id: true } })
    if (!contact) return NextResponse.json({ error: 'Contact was not found.' }, { status: 404 })

    const { token } = createCustomerConsentLink({
      accountId,
      contactId,
      channel: channel as CustomerConsentChannel,
      status: status as CustomerConsentStatus,
    })
    return NextResponse.json({ path: `/consent/${token}` }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
