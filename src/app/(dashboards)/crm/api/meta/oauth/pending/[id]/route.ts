import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { decrypt, encrypt } from '@wacrm/lib/whatsapp/encryption'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
const idSchema = z.string().uuid()
const bodySchema = z.object({ pageIds: z.array(z.string().min(1).max(200)).min(1).max(100) })
const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store' }

interface PendingPage {
  id: string
  name: string
  accessToken: string
  tasks: string[]
}
interface PendingPayload {
  permissions: string[]
  userTokenExpiresAt: string | null
  pages: PendingPage[]
}

function parsePayload(value: string): PendingPayload {
  const payload: unknown = JSON.parse(decrypt(value))
  if (!payload || typeof payload !== 'object') throw new Error('Invalid pending Meta authorization payload.')
  const candidate = payload as Partial<PendingPayload>
  if (!Array.isArray(candidate.permissions) || !Array.isArray(candidate.pages)) {
    throw new Error('Invalid pending Meta authorization payload.')
  }
  const pages = candidate.pages.filter((page): page is PendingPage =>
    !!page && typeof page.id === 'string' && typeof page.name === 'string' &&
    typeof page.accessToken === 'string' && Array.isArray(page.tasks) &&
    page.tasks.includes('MESSAGING'),
  )
  return {
    permissions: candidate.permissions.filter((permission): permission is string => typeof permission === 'string'),
    userTokenExpiresAt: typeof candidate.userTokenExpiresAt === 'string' ? candidate.userTokenExpiresAt : null,
    pages,
  }
}

async function getPending(input: { id: string; accountId: string; userId: string }) {
  const pending = await prisma.wacrmMetaOAuthPending.findFirst({
    where: {
      id: input.id,
      accountId: input.accountId,
      userId: input.userId,
      channel: 'messenger',
      expiresAt: { gt: new Date() },
    },
  })
  if (!pending) return null
  try {
    return { pending, payload: parsePayload(pending.encryptedPayload) }
  } catch {
    await prisma.wacrmMetaOAuthPending.deleteMany({ where: { id: pending.id, accountId: input.accountId } })
    return null
  }
}

export async function GET(
  _request: Request,
  context: RouteContext<'/crm/api/meta/oauth/pending/[id]'>,
) {
  try {
    const { id: rawId } = await context.params
    const parsedId = idSchema.safeParse(rawId)
    if (!parsedId.success) return NextResponse.json({ error: 'Invalid pending authorization.' }, { status: 404, headers: PRIVATE_HEADERS })
    const ctx = await requireRole('admin')
    const result = await getPending({ id: parsedId.data, accountId: ctx.accountId, userId: ctx.userId })
    if (!result) return NextResponse.json({ error: 'This Page selection expired. Start the connection again.' }, { status: 410, headers: PRIVATE_HEADERS })
    return NextResponse.json({
      pages: result.payload.pages.map(({ id, name, tasks }) => ({ id, name, tasks })),
      expiresAt: result.pending.expiresAt.toISOString(),
    }, { headers: PRIVATE_HEADERS })
  } catch (error) {
    return toErrorResponse(error)
  }
}

export async function POST(
  request: Request,
  context: RouteContext<'/crm/api/meta/oauth/pending/[id]'>,
) {
  try {
    const { id: rawId } = await context.params
    const parsedId = idSchema.safeParse(rawId)
    if (!parsedId.success) return NextResponse.json({ error: 'Invalid pending authorization.' }, { status: 404, headers: PRIVATE_HEADERS })
    const body = bodySchema.safeParse(await request.json().catch(() => null))
    if (!body.success) return NextResponse.json({ error: 'Choose one or more eligible Facebook Pages.' }, { status: 400, headers: PRIVATE_HEADERS })
    const ctx = await requireRole('admin')
    const result = await getPending({ id: parsedId.data, accountId: ctx.accountId, userId: ctx.userId })
    if (!result) return NextResponse.json({ error: 'This Page selection expired. Start the connection again.' }, { status: 410, headers: PRIVATE_HEADERS })

    const uniqueIds = [...new Set(body.data.pageIds)]
    const selected = result.payload.pages.filter((page) => uniqueIds.includes(page.id))
    if (selected.length !== uniqueIds.length || selected.length === 0) {
      return NextResponse.json({ error: 'One or more selected Pages are not available to this CRM workspace.' }, { status: 400, headers: PRIVATE_HEADERS })
    }
    if (!result.payload.permissions.includes('pages_messaging')) {
      return NextResponse.json({ error: 'Meta did not grant pages_messaging. Reconnect after granting the required permission.' }, { status: 403, headers: PRIVATE_HEADERS })
    }

    await prisma.$transaction(async (tx) => {
      for (const page of selected) {
        await tx.wacrmChannelConnection.upsert({
          where: {
            accountId_channel_platformAccountId: {
              accountId: ctx.accountId,
              channel: 'messenger',
              platformAccountId: page.id,
            },
          },
          create: {
            accountId: ctx.accountId,
            channel: 'messenger',
            platformAccountId: page.id,
            displayName: page.name,
            encryptedAccessToken: encrypt(page.accessToken),
            grantedPermissions: result.payload.permissions,
            status: 'connected',
            connectionMetadata: { pageTasks: page.tasks },
          },
          update: {
            displayName: page.name,
            encryptedAccessToken: encrypt(page.accessToken),
            encryptedRefreshToken: null,
            grantedPermissions: result.payload.permissions,
            status: 'connected',
            connectionMetadata: { pageTasks: page.tasks },
          },
        })
      }
      await tx.wacrmMetaOAuthPending.delete({ where: { id: result.pending.id } })
    })

    return NextResponse.json({ connected: selected.map(({ id, name }) => ({ id, name })) }, { headers: PRIVATE_HEADERS })
  } catch (error) {
    return toErrorResponse(error)
  }
}
