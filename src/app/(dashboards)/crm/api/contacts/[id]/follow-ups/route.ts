import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const MAX_FUTURE_MS = 365 * 24 * 60 * 60 * 1000

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId } = await requireRole('agent')
    const { id: contactId } = await params
    if (!UUID.test(contactId)) return NextResponse.json({ error: 'Invalid contact.' }, { status: 400 })
    const contact = await prisma.wacrmContacts.findFirst({ where: { id: contactId, accountId }, select: { id: true } })
    if (!contact) return NextResponse.json({ error: 'Contact was not found in this workspace.' }, { status: 404 })
    const followUps = await prisma.wacrmContactFollowUp.findMany({
      where: { accountId, contactId },
      orderBy: { dueAt: 'asc' },
      take: 100,
    })
    followUps.sort((a, b) => Number(a.status !== 'open') - Number(b.status !== 'open') || a.dueAt.getTime() - b.dueAt.getTime())
    return NextResponse.json({ followUps }, { headers: { 'Cache-Control': 'private, no-store' } })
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
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    const dueAt = typeof body?.due_at === 'string' ? new Date(body.due_at) : null
    const conversationId = typeof body?.conversation_id === 'string' ? body.conversation_id : null
    if (!title || title.length > 200) {
      return NextResponse.json({ error: 'Add a follow-up title between 1 and 200 characters.' }, { status: 400 })
    }
    if (!dueAt || Number.isNaN(dueAt.getTime()) || dueAt.getTime() <= Date.now() || dueAt.getTime() > Date.now() + MAX_FUTURE_MS) {
      return NextResponse.json({ error: 'Choose a future due time within the next 365 days.' }, { status: 400 })
    }
    if (conversationId && !UUID.test(conversationId)) {
      return NextResponse.json({ error: 'Invalid conversation.' }, { status: 400 })
    }
    const contact = await prisma.wacrmContacts.findFirst({ where: { id: contactId, accountId }, select: { id: true } })
    if (!contact) return NextResponse.json({ error: 'Contact was not found in this workspace.' }, { status: 404 })
    if (conversationId) {
      const conversation = await prisma.wacrmConversations.findFirst({ where: { id: conversationId, contactId, accountId }, select: { id: true } })
      if (!conversation) return NextResponse.json({ error: 'Conversation does not belong to this contact and workspace.' }, { status: 400 })
    }

    const followUp = await prisma.wacrmContactFollowUp.create({
      data: {
        accountId,
        contactId,
        conversationId,
        createdBy: userId,
        assignedTo: userId,
        title,
        dueAt,
        status: 'open',
      },
    })
    return NextResponse.json({ followUp }, { status: 201, headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
