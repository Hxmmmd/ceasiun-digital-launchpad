import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { sanitizeContactSearch } from '@wacrm/lib/contacts/search-filter'
import type { Prisma } from '../../../../../../../generated/prisma/client'

const CHANNELS = new Set(['whatsapp', 'instagram', 'messenger'])
const PAGE_SIZE = 25
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const ACTIVITY_FILTERS = new Set(['any', '7d', '30d', '90d', 'never'])
const DEAL_STATUSES = new Set(['any', 'open', 'won', 'lost', 'none'])
const MAX_ASSIGNEE_ID_LENGTH = 200

export async function GET(request: Request) {
  try {
    const { accountId } = await requireRole('agent')
    const url = new URL(request.url)
    const channel = url.searchParams.get('channel')
    const rawPage = url.searchParams.get('page') ?? '0'
    const page = Number(rawPage)
    const activity = url.searchParams.get('activity') ?? 'any'
    const assignedTo = url.searchParams.get('assignedTo') ?? 'any'
    const stageId = url.searchParams.get('stageId')
    const dealStatus = url.searchParams.get('dealStatus') ?? 'any'
    const broadcastId = url.searchParams.get('broadcastId')
    const createdAfter = url.searchParams.get('createdAfter')
    const createdBefore = url.searchParams.get('createdBefore')
    const rawTags = url.searchParams.getAll('tag')
    const tagIds = [...new Set(rawTags)]
    const search = sanitizeContactSearch(url.searchParams.get('search') ?? '').slice(0, 120)

    if (channel && !CHANNELS.has(channel)) {
      return NextResponse.json({ error: 'Choose WhatsApp, Instagram, or Messenger.' }, { status: 400 })
    }
    if (!ACTIVITY_FILTERS.has(activity)) {
      return NextResponse.json({ error: 'Choose a supported last-interaction filter.' }, { status: 400 })
    }
    if (assignedTo !== 'any' && assignedTo !== 'unassigned' && (!assignedTo.trim() || assignedTo.length > MAX_ASSIGNEE_ID_LENGTH)) {
      return NextResponse.json({ error: 'Choose a valid employee assignment filter.' }, { status: 400 })
    }
    if (stageId && !UUID.test(stageId)) {
      return NextResponse.json({ error: 'Choose a valid pipeline stage.' }, { status: 400 })
    }
    if (!DEAL_STATUSES.has(dealStatus) || (dealStatus === 'none' && stageId)) {
      return NextResponse.json({ error: 'Choose a supported lead/customer status.' }, { status: 400 })
    }
    if (broadcastId && !UUID.test(broadcastId)) {
      return NextResponse.json({ error: 'Choose a valid campaign.' }, { status: 400 })
    }
    const parseDate = (value: string | null, endOfDay = false) => {
      if (value === null) return null
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
      const date = new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`)
      return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? undefined : date
    }
    const createdAfterDate = parseDate(createdAfter)
    const createdBeforeDate = parseDate(createdBefore, true)
    if (createdAfterDate === undefined || createdBeforeDate === undefined || (createdAfterDate && createdBeforeDate && createdAfterDate > createdBeforeDate)) {
      return NextResponse.json({ error: 'Choose a valid contact-created date range.' }, { status: 400 })
    }
    if (!channel && activity === 'any' && assignedTo === 'any' && !stageId && dealStatus === 'any' && !broadcastId && !createdAfter && !createdBefore) {
      return NextResponse.json({ error: 'Choose at least one contact filter.' }, { status: 400 })
    }
    if (!Number.isSafeInteger(page) || page < 0 || page > 100_000) {
      return NextResponse.json({ error: 'Page must be a non-negative integer.' }, { status: 400 })
    }
    if (tagIds.length > 20 || tagIds.some((id) => !UUID.test(id))) {
      return NextResponse.json({ error: 'Tag filters must contain at most 20 valid tag IDs.' }, { status: 400 })
    }

    const channelScope = channel ? { channel } : {}
    const and: Prisma.WacrmContactsWhereInput[] = []
    if (search) {
      and.push({
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      })
    }
    if (activity === 'never') {
      and.push({
        conversations: { none: { accountId, ...channelScope, lastMessageAt: { not: null } } },
        social_comments: { none: { accountId, ...channelScope } },
        ...(channel === 'whatsapp' || channel === 'messenger' ? {} : { instagram_mentions: { none: { accountId } } }),
      })
    } else if (activity !== 'any') {
      const cutoff = new Date(Date.now() - Number(activity.slice(0, -1)) * 24 * 60 * 60 * 1000)
      const recentComment = {
        OR: [
          { externalCreatedAt: { gte: cutoff } },
          { externalCreatedAt: null, createdAt: { gte: cutoff } },
        ],
      }
      and.push({
        OR: [
          { conversations: { some: { accountId, ...channelScope, lastMessageAt: { gte: cutoff } } } },
          { social_comments: { some: { accountId, ...channelScope, ...recentComment } } },
          ...(channel === 'whatsapp' || channel === 'messenger' ? [] : [{ instagram_mentions: { some: { accountId, ...recentComment } } }]),
        ],
      })
    }
    if (assignedTo === 'unassigned') {
      and.push({
        OR: [
          { conversations: { some: { accountId, ...channelScope, assignedAgentId: null, assignedTeamId: null } } },
          { social_comments: { some: { accountId, ...channelScope, assignedAgentId: null } } },
        ],
      })
    } else if (assignedTo !== 'any') {
      and.push({
        OR: [
          { conversations: { some: { accountId, ...channelScope, assignedAgentId: assignedTo } } },
          { social_comments: { some: { accountId, ...channelScope, assignedAgentId: assignedTo } } },
        ],
      })
    }
    if (dealStatus === 'none') {
      and.push({ deals: { none: { accountId } } })
    } else if (stageId || dealStatus !== 'any') {
      and.push({
        deals: {
          some: {
            accountId,
            ...(stageId ? { stageId } : {}),
            ...(dealStatus !== 'any' ? { status: dealStatus } : {}),
          },
        },
      })
    }
    if (broadcastId) {
      and.push({
        broadcast_recipients: {
          some: { broadcastId, broadcasts: { accountId } },
        },
      })
    }
    if (createdAfterDate || createdBeforeDate) {
      and.push({
        createdAt: {
          ...(createdAfterDate ? { gte: createdAfterDate } : {}),
          ...(createdBeforeDate ? { lte: createdBeforeDate } : {}),
        },
      })
    }

    const where: Prisma.WacrmContactsWhereInput = {
      accountId,
      ...(channel ? {
        OR: [
          { channel_identities: { some: { accountId, channel } } },
          { conversations: { some: { accountId, channel } } },
        ],
      } : {}),
      ...(tagIds.length ? { contact_tags: { some: { tagId: { in: tagIds } } } } : {}),
      ...(and.length ? { AND: and } : {}),
    }

    const [totalCount, rows] = await Promise.all([
      prisma.wacrmContacts.count({ where }),
      prisma.wacrmContacts.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: page * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          userId: true,
          accountId: true,
          phone: true,
          name: true,
          email: true,
          company: true,
          avatarUrl: true,
          createdAt: true,
          updatedAt: true,
          contact_tags: { select: { tags: { select: { id: true, userId: true, name: true, color: true, createdAt: true } } } },
        },
      }),
    ])

    const contacts = rows.map((row) => ({
      id: row.id,
      user_id: row.userId,
      account_id: row.accountId,
      phone: row.phone,
      name: row.name,
      email: row.email,
      company: row.company,
      avatar_url: row.avatarUrl,
      created_at: row.createdAt?.toISOString() ?? '',
      updated_at: row.updatedAt?.toISOString() ?? '',
      tags: row.contact_tags.map(({ tags }) => ({
        id: tags.id,
        user_id: tags.userId,
        name: tags.name,
        color: tags.color,
        created_at: tags.createdAt?.toISOString() ?? new Date(0).toISOString(),
      })),
    }))

    return NextResponse.json({ contacts, totalCount }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
