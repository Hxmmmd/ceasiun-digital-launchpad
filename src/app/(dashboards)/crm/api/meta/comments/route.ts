import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

export async function GET(request: Request) {
  try {
    const { accountId, role, userId, supabase } = await requireRole('agent')
    const url = new URL(request.url)
    const channel = url.searchParams.get('channel')
    const status = url.searchParams.get('status')
    const assigned = url.searchParams.get('assigned') ?? 'all'
    const search = (url.searchParams.get('q') ?? '').trim().slice(0, 120)
    const rawOffset = Number(url.searchParams.get('offset') ?? '0')
    const offset = Number.isInteger(rawOffset) && rawOffset > 0 ? Math.min(rawOffset, 10_000) : 0
    if (channel && !['instagram', 'messenger'].includes(channel)) {
      return NextResponse.json({ error: 'Unsupported comment channel.' }, { status: 400 })
    }
    if (status && !['open', 'resolved', 'hidden', 'deleted'].includes(status)) {
      return NextResponse.json({ error: 'Unsupported comment status.' }, { status: 400 })
    }
    if (!['all', 'unassigned', 'me'].includes(assigned)) {
      return NextResponse.json({ error: 'Unsupported assignment filter.' }, { status: 400 })
    }

    const [rows, connections, profiles] = await Promise.all([prisma.wacrmSocialComment.findMany({
      where: {
        accountId,
        parentCommentId: null,
        ...(channel ? { channel } : {}),
        ...(status ? { status } : {}),
        ...(assigned === 'unassigned' ? { assignedAgentId: null } : assigned === 'me' ? { assignedAgentId: userId } : {}),
        ...(search ? {
          OR: [
            { text: { contains: search, mode: 'insensitive' } },
            { authorUsername: { contains: search, mode: 'insensitive' } },
            { authorName: { contains: search, mode: 'insensitive' } },
          ],
        } : {}),
      },
      orderBy: [{ externalCreatedAt: 'desc' }, { createdAt: 'desc' }],
      skip: offset,
      take: 50,
      select: {
        id: true,
        accountId: true,
        channel: true,
        externalCommentId: true,
        mediaId: true,
        mediaUrl: true,
        mediaType: true,
        parentCommentId: true,
        parentExternalCommentId: true,
        contactId: true,
        authorExternalId: true,
        channelConnectionId: true,
        authorUsername: true,
        authorName: true,
        text: true,
        status: true,
        readAt: true,
        assignedAgentId: true,
        canReply: true,
        canPrivateReply: true,
        privateReplySentAt: true,
        externalCreatedAt: true,
        channelConnection: { select: { displayName: true, status: true } },
        contacts: {
          select: {
            name: true,
            conversations: {
              where: { channel: { in: ['instagram', 'messenger'] } },
              orderBy: [{ lastMessageAt: 'desc' }, { createdAt: 'desc' }],
              take: 6,
              select: {
                id: true,
                channel: true,
                channelConnectionId: true,
                messages: {
                  where: { senderType: 'customer' },
                  orderBy: { createdAt: 'desc' },
                  take: 1,
                  select: { senderId: true },
                },
              },
            },
          },
        },
        replies: {
          orderBy: [{ externalCreatedAt: 'asc' }, { createdAt: 'asc' }],
          select: {
            id: true,
            authorName: true,
            authorUsername: true,
            text: true,
            status: true,
            externalCreatedAt: true,
          },
        },
        actions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, action: true, status: true },
        },
        assignments: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: {
            id: true,
            previousAssigneeId: true,
            assignedAgentId: true,
            createdAt: true,
            actor: { select: { name: true } },
          },
        },
      },
    }), prisma.wacrmChannelConnection.findMany({
      where: { accountId, channel: { in: ['instagram', 'messenger'] }, status: 'connected' },
      select: { id: true, channel: true, displayName: true },
      orderBy: { connectedAt: 'asc' },
    }), supabase.from('profiles').select('user_id, full_name').eq('account_id', accountId)])
    if (profiles.error) {
      console.error('[social-comments] roster load failed:', profiles.error.message)
      return NextResponse.json({ error: 'Could not load comment assignments.' }, { status: 500 })
    }
    const teamMembers: { id: string; name: string }[] = (profiles.data ?? []).flatMap((profile: { user_id?: unknown; full_name?: unknown }) =>
      typeof profile.user_id === 'string'
        ? [{ id: profile.user_id, name: typeof profile.full_name === 'string' && profile.full_name.trim() ? profile.full_name.trim() : 'Team member' }]
        : [],
    )
    const namesById = new Map<string, string>(teamMembers.map((member) => [member.id, member.name]))
    const comments = rows.map(({ contacts, assignments, ...comment }) => {
      const instagramWindowOpen = Boolean(
        comment.externalCreatedAt &&
        Date.now() - comment.externalCreatedAt.getTime() < 7 * 24 * 60 * 60 * 1000,
      )
      return {
        ...comment,
        isRead: Boolean(comment.readAt),
        assigneeName: comment.assignedAgentId ? namesById.get(comment.assignedAgentId) ?? null : null,
        assignmentHistory: assignments.map((event) => ({
          id: event.id,
          previousAssigneeName: event.previousAssigneeId ? namesById.get(event.previousAssigneeId) ?? 'Former member' : 'Unassigned',
          assignedToName: event.assignedAgentId ? namesById.get(event.assignedAgentId) ?? 'Former member' : 'Unassigned',
          actorName: event.actor?.name ?? 'Former team member',
          createdAt: event.createdAt,
        })),
        privateReplyEligible: !comment.privateReplySentAt && (
          (comment.channel === 'messenger' && comment.canPrivateReply !== false) ||
          (comment.channel === 'instagram' && comment.canPrivateReply === true && instagramWindowOpen)
        ),
        contactName: contacts?.name ?? null,
        conversationId: contacts?.conversations.find((conversation) =>
          conversation.channel === comment.channel &&
          conversation.channelConnectionId === comment.channelConnectionId &&
          conversation.messages.some((message) => message.senderId === comment.authorExternalId),
        )?.id ?? null,
      }
    })
    return NextResponse.json({ comments, hasMore: rows.length === 50, syncConnections: connections, teamMembers, canSync: role === 'admin' }, {
      headers: { 'Cache-Control': 'private, no-store' },
    })
  } catch (error) {
    return toErrorResponse(error)
  }
}
