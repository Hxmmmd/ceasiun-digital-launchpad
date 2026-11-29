import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { prisma } from '@/lib/prisma'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId } = await requireRole('agent')
    const { id } = await params
    if (!UUID_RE.test(id)) return NextResponse.json({ error: 'Automation was not found.' }, { status: 404 })

    const automation = await prisma.wacrmAutomations.findFirst({
      where: { id, accountId },
      select: { id: true },
    })
    if (!automation) return NextResponse.json({ error: 'Automation was not found.' }, { status: 404 })

    const versions = await prisma.wacrmAutomationVersions.findMany({
      where: { automationId: id, accountId },
      orderBy: { versionNumber: 'desc' },
      take: 30,
      select: {
        id: true,
        versionNumber: true,
        changeType: true,
        snapshot: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
    })
    return NextResponse.json({ versions }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
