import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

export async function GET() {
  try {
    const { accountId } = await requireRole('agent')
    const grouped = await prisma.wacrmSocialComment.groupBy({
      by: ['channel'],
      where: {
        accountId,
        parentCommentId: null,
        readAt: null,
        status: { in: ['open', 'hidden'] },
      },
      _count: { _all: true },
    })
    const counts = { instagram: 0, messenger: 0 }
    for (const row of grouped) {
      if (row.channel === 'instagram' || row.channel === 'messenger') {
        counts[row.channel] = row._count._all
      }
    }
    return NextResponse.json({ counts }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
