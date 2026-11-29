import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId } = await requireRole('admin')
    const body = await request.json().catch(() => null)
    const resolution = body?.resolution
    if (resolution !== 'confirmed_sent' && resolution !== 'confirmed_not_sent') {
      return NextResponse.json({ error: 'Choose a verified delivery outcome.' }, { status: 400 })
    }

    const result = await prisma.wacrmSocialCommentAction.updateMany({
      where: { id: (await params).id, accountId, status: 'unknown' },
      data: { status: resolution === 'confirmed_sent' ? 'completed' : 'failed' },
    })
    if (result.count !== 1) {
      return NextResponse.json({ error: 'This action is no longer awaiting reconciliation.' }, { status: 409 })
    }
    return NextResponse.json({ reconciled: true, status: resolution === 'confirmed_sent' ? 'completed' : 'failed' })
  } catch (error) {
    return toErrorResponse(error)
  }
}
