import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  conversationWhere: [] as Record<string, unknown>[],
  messageWhere: [] as Record<string, unknown>[],
  commentWhere: [] as Record<string, unknown>[],
  actionWhere: [] as Record<string, unknown>[],
  employeeWhere: [] as Record<string, unknown>[],
  responseQueries: [] as string[],
  resolutionQueries: [] as string[],
  resolutionSql: [] as string[],
  accountWhere: [] as Record<string, unknown>[],
  responseSql: [] as string[],
  campaignWhere: [] as Record<string, unknown>[],
  teamWhere: [] as Record<string, unknown>[],
  teamListWhere: [] as Record<string, unknown>[],
  campaignRowWhere: [] as Record<string, unknown>[],
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmAccounts: {
      findUnique: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.accountWhere.push(args.where)
        return { replyTargetMinutes: 5 }
      }),
    },
    wacrmConversationTeams: {
      findMany: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.teamListWhere.push(args.where)
        return [{ id: 'team-1', name: 'Support' }, { id: 'team-2', name: 'Sales' }]
      }),
    },
    wacrmConversations: {
      count: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.conversationWhere.push(args.where)
        return args.where.channel === 'instagram' ? 2 : args.where.channel === 'messenger' ? 1 : 3
      }),
      groupBy: vi.fn(async (args: { by: string[]; where: Record<string, unknown> }) => {
        if (args.by[0] === 'assignedTeamId') {
          h.teamWhere.push(args.where)
          return [{ assignedTeamId: 'team-1', _count: { _all: args.where.channel === 'instagram' ? 4 : args.where.channel === 'messenger' ? 1 : 2 } }]
        }
        h.employeeWhere.push(args.where)
        return [{ assignedAgentId: 'agent-1', _count: { _all: args.where.channel === 'instagram' ? 2 : args.where.channel === 'messenger' ? 1 : 3 } }]
      }),
    },
    wacrmMessages: {
      count: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.messageWhere.push(args.where)
        const conversation = args.where.conversations as Record<string, unknown>
        return `${conversation.channel}:${args.where.senderType}` === 'whatsapp:customer' ? 11
          : `${conversation.channel}:${args.where.senderType}` === 'whatsapp:agent' ? 7
            : `${conversation.channel}:${args.where.senderType}` === 'instagram:customer' ? 5
              : `${conversation.channel}:${args.where.senderType}` === 'instagram:agent' ? 4
                : `${conversation.channel}:${args.where.senderType}` === 'messenger:customer' ? 3 : 2
      }),
      groupBy: vi.fn(async (args: { by: string[]; where: Record<string, unknown> }) => {
        h.employeeWhere.push(args.where)
        return [{ senderId: 'agent-1', _count: { _all: args.where.conversations && (args.where.conversations as Record<string, unknown>).channel === 'instagram' ? 4 : args.where.conversations && (args.where.conversations as Record<string, unknown>).channel === 'messenger' ? 2 : 7 } }]
      }),
    },
    $queryRaw: vi.fn(async (query: TemplateStringsArray, ...values: unknown[]) => {
      const channel = values.find((value) => value === 'whatsapp' || value === 'instagram' || value === 'messenger') as string
      const sql = query.join('')
      if (sql.includes('wacrm_conversation_events')) {
        h.resolutionQueries.push(channel)
        h.resolutionSql.push(sql)
        if (channel === 'whatsapp') return [{ senderId: 'agent-1', resolutionSeconds: 3600, resolutionCount: 2 }]
        if (channel === 'instagram') return [{ senderId: 'agent-1', resolutionSeconds: 1800, resolutionCount: 1 }]
        return [{ senderId: null, resolutionSeconds: 600, resolutionCount: 2 }]
      }
      h.responseQueries.push(channel)
      h.responseSql.push(sql)
      if (channel === 'whatsapp') return [{ senderId: 'agent-1', responseSeconds: 90, responseCount: 2, withinTargetCount: 1 }]
      if (channel === 'instagram') return [{ senderId: 'agent-1', responseSeconds: 300, responseCount: 1, withinTargetCount: 1 }]
      return []
    }),
    wacrmSocialComment: { count: vi.fn(async (args: { where: Record<string, unknown> }) => {
      h.commentWhere.push(args.where)
      return args.where.channel === 'instagram' ? 8 : 6
    }) },
    wacrmSocialCommentAction: { count: vi.fn(async (args: { where: Record<string, unknown> }) => {
      h.actionWhere.push(args.where)
      return args.where.comment && (args.where.comment as Record<string, unknown>).channel === 'instagram' ? 2 : 1
    }) },
    wacrmBroadcasts: {
      aggregate: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.campaignWhere.push(args.where)
        return {
          _count: { _all: 2 },
          _sum: { totalRecipients: 50, sentCount: 48, deliveredCount: 44, readCount: 30, repliedCount: 8, failedCount: 2 },
        }
      }),
      findMany: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.campaignRowWhere.push(args.where)
        return [
          { id: 'campaign-1', name: 'Spring', totalRecipients: 20, sentCount: 18, deliveredCount: 16, readCount: 10, repliedCount: 3, failedCount: 2 },
          { id: 'campaign-2', name: 'Winter', totalRecipients: 30, sentCount: 30, deliveredCount: 28, readCount: 20, repliedCount: 5, failedCount: 0 },
        ]
      }),
    },
  },
}))

import { averageResponseSeconds, loadOmnichannelMetrics } from '@wacrm/lib/dashboard/omnichannel-metrics'
import { responseTargetRate } from '@wacrm/lib/dashboard/metric-format'

describe('loadOmnichannelMetrics', () => {
  beforeEach(() => {
    h.conversationWhere = []
    h.messageWhere = []
    h.commentWhere = []
    h.actionWhere = []
    h.employeeWhere = []
    h.responseQueries = []
    h.resolutionQueries = []
    h.resolutionSql = []
    h.accountWhere = []
    h.responseSql = []
    h.campaignWhere = []
    h.teamWhere = []
    h.teamListWhere = []
    h.campaignRowWhere = []
  })

  it('averages only the successful human first-response samples supplied by the database query', () => {
    expect(averageResponseSeconds([
      { responseSeconds: 60, responseCount: 3 },
      { responseSeconds: 121, responseCount: 1 },
    ])).toBe(75)
    expect(averageResponseSeconds([])).toBeNull()
  })

  it('calculates response target rates without treating missing responses as successful', () => {
    expect(responseTargetRate(2, 3)).toBe(67)
    expect(responseTargetRate(0, 2)).toBe(0)
    expect(responseTargetRate(0, 0)).toBeNull()
  })

  it('returns account-scoped channel message, open thread, and social comment counts for the selected rolling period', async () => {
    const now = new Date('2026-11-21T12:00:00.000Z')
    const result = await loadOmnichannelMetrics('account-1', 7, now)
    expect(result.periodStart).toBe('2026-11-14T12:00:00.000Z')
    expect(result.responseTargetMinutes).toBe(5)
    expect(result.campaigns).toEqual({ campaigns: 2, recipients: 50, sent: 48, delivered: 44, read: 30, replied: 8, failed: 2 })
    expect(result.campaignRows).toEqual([
      { campaignId: 'campaign-1', campaignName: 'Spring', campaigns: 1, recipients: 20, sent: 18, delivered: 16, read: 10, replied: 3, failed: 2 },
      { campaignId: 'campaign-2', campaignName: 'Winter', campaigns: 1, recipients: 30, sent: 30, delivered: 28, read: 20, replied: 5, failed: 0 },
    ])
    expect(result.teams).toEqual([
      { teamId: 'team-1', name: 'Support', openAssignedConversations: 7, channels: [
        { channel: 'whatsapp', openAssignedConversations: 2 },
        { channel: 'instagram', openAssignedConversations: 4 },
        { channel: 'messenger', openAssignedConversations: 1 },
      ] },
      { teamId: 'team-2', name: 'Sales', openAssignedConversations: 0, channels: [] },
    ])
    expect(h.teamListWhere).toEqual([{ accountId: 'account-1' }])
    expect(h.teamWhere).toHaveLength(3)
    expect(h.teamWhere.every((where) => where.accountId === 'account-1' && (where.assignedTeamId as { in: string[] }).in.join(',') === 'team-1,team-2')).toBe(true)
    expect(h.accountWhere).toEqual([{ id: 'account-1' }])
    expect(result.channels).toEqual([
      { channel: 'whatsapp', openConversations: 3, incomingMessages: 11, outgoingMessages: 7, commentsReceived: 0, commentRepliesSent: 0, averageFirstResponseSeconds: 90, firstResponses: 2, firstResponsesWithinTarget: 1, resolvedConversations: 2, averageResolutionSeconds: 3600 },
      { channel: 'instagram', openConversations: 2, incomingMessages: 5, outgoingMessages: 4, commentsReceived: 8, commentRepliesSent: 2, averageFirstResponseSeconds: 300, firstResponses: 1, firstResponsesWithinTarget: 1, resolvedConversations: 1, averageResolutionSeconds: 1800 },
      { channel: 'messenger', openConversations: 1, incomingMessages: 3, outgoingMessages: 2, commentsReceived: 6, commentRepliesSent: 1, averageFirstResponseSeconds: null, firstResponses: 0, firstResponsesWithinTarget: 0, resolvedConversations: 2, averageResolutionSeconds: 600 },
    ])
    expect(result.employees).toEqual([])
    expect(h.conversationWhere.every((where) => where.accountId === 'account-1')).toBe(true)
    expect(h.messageWhere.every((where) => (where.conversations as Record<string, unknown>).accountId === 'account-1')).toBe(true)
    expect(h.messageWhere.filter((where) => where.senderType === 'agent').every((where) =>
      JSON.stringify(where.status) === JSON.stringify({ in: ['sent', 'delivered', 'read'] }),
    )).toBe(true)
    expect(h.commentWhere.every((where) => where.externalCreatedAt && where.accountId === 'account-1')).toBe(true)
    expect(h.actionWhere.every((where) => where.status === 'completed' && where.accountId === 'account-1')).toBe(true)
    expect(h.responseQueries).toEqual(['whatsapp', 'instagram', 'messenger'])
    expect(h.responseSql[0]).toContain('withinTargetCount')
    expect(h.responseSql[0]).toContain("INTERVAL '1 minute'")
    expect(h.resolutionQueries).toEqual(['whatsapp', 'instagram', 'messenger'])
    expect(h.resolutionSql[0]).toContain("e.event_type = 'status_changed'")
    expect(h.resolutionSql[0]).toContain("e.status = 'closed'")
    expect(h.resolutionSql[0]).toContain('previous_close_at')
    expect(h.resolutionSql[0]).toContain('assigned_agent_id')
    expect(h.campaignWhere).toEqual([{
      accountId: 'account-1',
      createdAt: { gte: new Date('2026-11-14T12:00:00.000Z'), lte: now },
      status: { in: ['sending', 'sent', 'failed'] },
    }])
    expect(h.campaignRowWhere).toEqual(h.campaignWhere)
  })

  it('reports employee-authored sent messages separately from their current assigned workload', async () => {
    const result = await loadOmnichannelMetrics('account-1', 30, new Date('2026-11-21T12:00:00.000Z'), [
      { id: 'agent-1', name: 'Alex Agent' },
      { id: 'agent-2', name: 'Sam Agent' },
    ])
    expect(result.employees).toEqual([
      {
        employeeId: 'agent-1', name: 'Alex Agent', openAssignedConversations: 6, successfulOutgoingMessages: 13, averageFirstResponseSeconds: 160, firstResponses: 3, firstResponsesWithinTarget: 2, resolvedConversations: 3, averageResolutionSeconds: 3000,
        channels: [
          { channel: 'whatsapp', openAssignedConversations: 3, successfulOutgoingMessages: 7, averageFirstResponseSeconds: 90, firstResponses: 2, firstResponsesWithinTarget: 1, resolvedConversations: 2, averageResolutionSeconds: 3600 },
          { channel: 'instagram', openAssignedConversations: 2, successfulOutgoingMessages: 4, averageFirstResponseSeconds: 300, firstResponses: 1, firstResponsesWithinTarget: 1, resolvedConversations: 1, averageResolutionSeconds: 1800 },
          { channel: 'messenger', openAssignedConversations: 1, successfulOutgoingMessages: 2, averageFirstResponseSeconds: null, firstResponses: 0, firstResponsesWithinTarget: 0, resolvedConversations: 0, averageResolutionSeconds: null },
        ],
      },
      {
        employeeId: 'agent-2', name: 'Sam Agent', openAssignedConversations: 0, successfulOutgoingMessages: 0, averageFirstResponseSeconds: null, firstResponses: 0, firstResponsesWithinTarget: 0, resolvedConversations: 0, averageResolutionSeconds: null,
        channels: [
          { channel: 'whatsapp', openAssignedConversations: 0, successfulOutgoingMessages: 0, averageFirstResponseSeconds: null, firstResponses: 0, firstResponsesWithinTarget: 0, resolvedConversations: 0, averageResolutionSeconds: null },
          { channel: 'instagram', openAssignedConversations: 0, successfulOutgoingMessages: 0, averageFirstResponseSeconds: null, firstResponses: 0, firstResponsesWithinTarget: 0, resolvedConversations: 0, averageResolutionSeconds: null },
          { channel: 'messenger', openAssignedConversations: 0, successfulOutgoingMessages: 0, averageFirstResponseSeconds: null, firstResponses: 0, firstResponsesWithinTarget: 0, resolvedConversations: 0, averageResolutionSeconds: null },
        ],
      },
    ])
    expect(h.employeeWhere).toHaveLength(6)
    expect(h.employeeWhere.every((where) => where.accountId === 'account-1' || (where.conversations as Record<string, unknown>)?.accountId === 'account-1')).toBe(true)
    expect(h.employeeWhere.filter((where) => 'senderId' in where).every((where) => where.createdAt && where.status)).toBe(true)
  })
})
