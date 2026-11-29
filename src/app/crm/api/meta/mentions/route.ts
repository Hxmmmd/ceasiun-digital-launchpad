import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

export async function GET(request: Request) {
  try {
    const { accountId } = await requireRole('agent')
    const url = new URL(request.url)
    const status = url.searchParams.get('status')
    const search = (url.searchParams.get('q') ?? '').trim().slice(0, 120)
    const rawOffset = Number(url.searchParams.get('offset') ?? 0)
    const offset = Number.isInteger(rawOffset) && rawOffset > 0 ? Math.min(rawOffset, 10_000) : 0
    if (status && !['open', 'completed', 'failed', 'unknown', 'sending'].includes(status)) {
      return NextResponse.json({ error: 'Unsupported mention status.' }, { status: 400 })
    }
    const mentions = await prisma.wacrmInstagramMention.findMany({
      where: {
        accountId,
        ...(status ? { replyStatus: status } : {}),
        ...(search ? { OR: [
          { text: { contains: search, mode: 'insensitive' } },
          { authorUsername: { contains: search, mode: 'insensitive' } },
        ] } : {}),
      },
      orderBy: [{ externalCreatedAt: 'desc' }, { createdAt: 'desc' }],
      skip: offset,
      take: 50,
      select: {
        id: true, type: true, externalId: true, mediaId: true, text: true,
        authorUsername: true, authorExternalId: true, contactId: true,
        externalCreatedAt: true, replyStatus: true, replyText: true, repliedAt: true,
        connection: { select: { displayName: true, status: true } },
        contacts: { select: { name: true } },
      },
    })
    return NextResponse.json({ mentions, hasMore: mentions.length === 50 }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
