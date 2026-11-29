import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId } = await requireRole('agent')
    const { id } = await params
    if (!UUID.test(id)) return NextResponse.json({ error: 'Invalid comment.' }, { status: 400 })
    const body = await request.json().catch(() => null)
    if (!body || typeof body.is_read !== 'boolean') {
      return NextResponse.json({ error: 'is_read must be a boolean.' }, { status: 400 })
    }
    const result = await prisma.wacrmSocialComment.updateMany({
      where: { id, accountId, parentCommentId: null, status: { in: ['open', 'hidden'] } },
      data: { readAt: body.is_read ? new Date() : null },
    })
    if (result.count !== 1) return NextResponse.json({ error: 'Open comment was not found in this workspace.' }, { status: 404 })
    return NextResponse.json({ isRead: body.is_read }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
