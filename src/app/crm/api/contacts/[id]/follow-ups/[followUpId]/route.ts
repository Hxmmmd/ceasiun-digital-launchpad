import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const MAX_FUTURE_MS = 365 * 24 * 60 * 60 * 1000

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string; followUpId: string }> }) {
  try {
    const { accountId } = await requireRole('agent')
    const { id: contactId, followUpId } = await params
    if (!UUID.test(contactId) || !UUID.test(followUpId)) {
      return NextResponse.json({ error: 'Invalid contact or follow-up.' }, { status: 400 })
    }
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    if (!body) return NextResponse.json({ error: 'A follow-up update is required.' }, { status: 400 })
    const status = body.status
    const dueAt = typeof body.due_at === 'string' ? new Date(body.due_at) : null
    if (status !== undefined && !['open', 'completed', 'cancelled'].includes(String(status))) {
      return NextResponse.json({ error: 'Choose open, completed, or cancelled.' }, { status: 400 })
    }
    if (body.due_at !== undefined && (!dueAt || Number.isNaN(dueAt.getTime()) || dueAt.getTime() <= Date.now() || dueAt.getTime() > Date.now() + MAX_FUTURE_MS)) {
      return NextResponse.json({ error: 'Choose a future due time within the next 365 days.' }, { status: 400 })
    }
    if (status === undefined && !dueAt) {
      return NextResponse.json({ error: 'Choose a status or new due time.' }, { status: 400 })
    }
    const result = await prisma.wacrmContactFollowUp.updateMany({
      where: { id: followUpId, accountId, contactId },
      data: {
        ...(status ? { status: String(status), completedAt: status === 'completed' ? new Date() : null } : {}),
        ...(dueAt ? { dueAt, status: 'open', completedAt: null } : {}),
        updatedAt: new Date(),
      },
    })
    if (result.count === 0) return NextResponse.json({ error: 'Follow-up was not found in this workspace.' }, { status: 404 })
    const followUp = await prisma.wacrmContactFollowUp.findFirst({ where: { id: followUpId, accountId, contactId } })
    if (!followUp) return NextResponse.json({ error: 'Follow-up was not found in this workspace.' }, { status: 404 })
    return NextResponse.json({ followUp }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
