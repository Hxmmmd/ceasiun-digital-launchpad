import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  findWhere: null as Record<string, unknown> | null,
  profilesAccountId: '',
  rows: [] as Record<string, unknown>[],
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmSocialComment: { findMany: vi.fn(async (args: { where: Record<string, unknown> }) => { h.findWhere = args.where; return h.rows }) },
    wacrmChannelConnection: { findMany: vi.fn(async () => []) },
  },
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({
    accountId: 'account-1', userId: 'agent-1', role: 'agent',
    supabase: { from: () => ({ select: () => ({ eq: async (_field: string, value: string) => {
      h.profilesAccountId = value
      return { data: [{ user_id: 'agent-1', full_name: 'Alex Agent' }, { user_id: 'agent-2', full_name: 'Sam Agent' }], error: null }
    } }) }) },
  })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))

import { GET } from './route'

describe('social comments list route', () => {
  beforeEach(() => {
    h.findWhere = null
    h.profilesAccountId = ''
    h.rows = [{
      id: 'comment-1', accountId: 'account-1', channel: 'instagram', externalCommentId: 'external-1',
      mediaId: 'media-1', mediaUrl: null, mediaType: 'IMAGE', parentCommentId: null, parentExternalCommentId: null,
      contactId: null, authorExternalId: 'person-1', channelConnectionId: 'connection-1', authorUsername: 'person',
      authorName: null, text: 'Question', status: 'open', assignedAgentId: 'agent-2', canReply: true,
      canPrivateReply: false, privateReplySentAt: null, readAt: null, externalCreatedAt: new Date('2026-11-21T12:00:00Z'),
      channelConnection: { displayName: 'Demo account', status: 'connected' }, contacts: null, replies: [], actions: [],
      assignments: [{
        id: 'assignment-1', previousAssigneeId: null, assignedAgentId: 'agent-2',
        createdAt: new Date('2026-11-21T12:10:00Z'), actor: { name: 'Alex Agent' },
      }],
    }]
  })

  it('filters by the current account member and returns assignee names with assignment history', async () => {
    const response = await GET(new Request('https://example.test/crm/api/meta/comments?assigned=me&channel=instagram'))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(h.findWhere).toMatchObject({ accountId: 'account-1', channel: 'instagram', assignedAgentId: 'agent-1' })
    expect(h.profilesAccountId).toBe('account-1')
    expect(payload.teamMembers).toEqual([{ id: 'agent-1', name: 'Alex Agent' }, { id: 'agent-2', name: 'Sam Agent' }])
    expect(payload.comments[0]).toMatchObject({
      assignedAgentId: 'agent-2', assigneeName: 'Sam Agent',
      isRead: false,
      assignmentHistory: [{ previousAssigneeName: 'Unassigned', assignedToName: 'Sam Agent', actorName: 'Alex Agent' }],
    })
  })

  it('filters unassigned comments and rejects unsupported assignment filters', async () => {
    const unassigned = await GET(new Request('https://example.test/crm/api/meta/comments?assigned=unassigned'))
    expect(unassigned.status).toBe(200)
    expect(h.findWhere).toMatchObject({ accountId: 'account-1', assignedAgentId: null })

    const invalid = await GET(new Request('https://example.test/crm/api/meta/comments?assigned=other'))
    expect(invalid.status).toBe(400)
  })
})
