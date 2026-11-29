import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { prisma } from '@/lib/prisma'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId } = await requireRole('agent')
    const { id: contactId } = await params
    if (!UUID.test(contactId)) return NextResponse.json({ error: 'Invalid contact.' }, { status: 400 })
    const contact = await prisma.wacrmContacts.findFirst({ where: { id: contactId, accountId }, select: { id: true } })
    if (!contact) return NextResponse.json({ error: 'Contact was not found in this workspace.' }, { status: 404 })

    const identities = await prisma.wacrmContactIdentity.findMany({
      where: { accountId, channel: { in: ['whatsapp', 'instagram', 'messenger'] } },
      select: {
        id: true,
        channel: true,
        username: true,
        displayName: true,
        contactId: true,
        contacts: { select: { name: true } },
        channelConnection: { select: { displayName: true } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    })
    return NextResponse.json({
      linked: identities.filter((identity) => identity.contactId === contactId),
      available: identities.filter((identity) => identity.contactId !== contactId),
    }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId, userId } = await requireRole('agent')
    const { id: contactId } = await params
    const body = await request.json().catch(() => null) as { identity_id?: unknown } | null
    if (!UUID.test(contactId) || typeof body?.identity_id !== 'string' || !UUID.test(body.identity_id)) {
      return NextResponse.json({ error: 'Select a valid channel identity.' }, { status: 400 })
    }
    const [contact, identity] = await Promise.all([
      prisma.wacrmContacts.findFirst({ where: { id: contactId, accountId }, select: { id: true, userId: true } }),
      prisma.wacrmContactIdentity.findFirst({
        where: { id: body.identity_id, accountId, channel: { in: ['whatsapp', 'instagram', 'messenger'] } },
        select: {
          id: true, accountId: true, channel: true, channelConnectionId: true, contactId: true,
          externalId: true, username: true, displayName: true,
          channelConnection: { select: { displayName: true } },
        },
      }),
    ])
    if (!contact) return NextResponse.json({ error: 'Contact was not found in this workspace.' }, { status: 404 })
    if (!identity) return NextResponse.json({ error: 'Channel identity was not found in this workspace.' }, { status: 404 })
    if (identity.contactId === contactId) return NextResponse.json({ linked: true, alreadyLinked: true })

    const previousContactId = identity.contactId
    await prisma.$transaction(async (tx) => {
      await tx.wacrmContactIdentity.update({ where: { id: identity.id }, data: { contactId } })
      await tx.wacrmSocialComment.updateMany({
        where: {
          accountId,
          channel: identity.channel,
          channelConnectionId: identity.channelConnectionId,
          authorExternalId: identity.externalId,
        },
        data: { contactId },
      })
      const conversations = await tx.wacrmConversations.findMany({
        where: {
          accountId,
          contactId: previousContactId,
          channel: identity.channel,
          channelConnectionId: identity.channelConnectionId,
          messages: { some: { senderType: 'customer', senderId: identity.externalId } },
        },
        select: { id: true },
      })
      if (conversations.length) {
        const conversationIds = conversations.map((conversation) => conversation.id)
        await tx.wacrmConversations.updateMany({
          where: { accountId, id: { in: conversationIds } },
          data: { contactId },
        })
        await tx.wacrmDeals.updateMany({
          where: { accountId, contactId: previousContactId, conversationId: { in: conversationIds } },
          data: { contactId },
        })
      }
      const label = identity.username ? `@${identity.username}` : identity.displayName || identity.externalId
      await tx.wacrmContactNotes.create({
        data: {
          accountId,
          contactId,
          userId,
          noteText: `Linked ${identity.channel} identity ${label}${identity.channelConnection?.displayName ? ` (${identity.channelConnection.displayName})` : ''} to this contact. The prior contact record was retained.`,
        },
      })
    })

    return NextResponse.json({ linked: true, alreadyLinked: false }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
