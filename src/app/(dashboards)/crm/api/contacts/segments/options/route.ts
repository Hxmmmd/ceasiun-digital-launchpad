import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

export async function GET() {
  try {
    const { accountId } = await requireRole('agent')
    const [pipelines, broadcasts] = await Promise.all([
      prisma.wacrmPipelines.findMany({
        where: { accountId },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          pipeline_stages: {
            orderBy: { position: 'asc' },
            select: { id: true, name: true, position: true },
          },
        },
      }),
      prisma.wacrmBroadcasts.findMany({
        where: { accountId },
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: { id: true, name: true, status: true, createdAt: true },
      }),
    ])

    return NextResponse.json({ pipelines, broadcasts }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
