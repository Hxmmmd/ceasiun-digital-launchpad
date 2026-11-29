import { prisma } from '@/lib/prisma'

export const OMNICHANNEL_METRIC_DAYS = [1, 7, 30, 90] as const
export type OmnichannelMetricDays = (typeof OMNICHANNEL_METRIC_DAYS)[number]
export type MetricChannel = 'whatsapp' | 'instagram' | 'messenger'

export interface ChannelMetric {
  channel: MetricChannel
  openConversations: number
  incomingMessages: number
  outgoingMessages: number
  commentsReceived: number
  commentRepliesSent: number
  averageFirstResponseSeconds: number | null
  firstResponses: number
  firstResponsesWithinTarget: number
  resolvedConversations: number
  averageResolutionSeconds: number | null
}

export interface EmployeeChannelMetric {
  channel: MetricChannel
  openAssignedConversations: number
  successfulOutgoingMessages: number
  averageFirstResponseSeconds: number | null
  firstResponses: number
  firstResponsesWithinTarget: number
  resolvedConversations: number
  averageResolutionSeconds: number | null
}

export interface EmployeeMetric {
  employeeId: string
  name: string
  openAssignedConversations: number
  successfulOutgoingMessages: number
  averageFirstResponseSeconds: number | null
  firstResponses: number
  firstResponsesWithinTarget: number
  resolvedConversations: number
  averageResolutionSeconds: number | null
  channels: EmployeeChannelMetric[]
}

export interface TeamChannelMetric {
  channel: MetricChannel
  openAssignedConversations: number
}

export interface TeamMetric {
  teamId: string
  name: string
  openAssignedConversations: number
  channels: TeamChannelMetric[]
}

export interface AnalyticsTeamMember {
  id: string
  name: string
}

export interface FirstResponseSample {
  senderId: string
  responseSeconds: number
  responseCount: number
  withinTargetCount: number
}

export interface ResolutionSample {
  senderId: string | null
  resolutionSeconds: number
  resolutionCount: number
}

export interface CampaignPerformanceMetric {
  campaigns: number
  recipients: number
  sent: number
  delivered: number
  read: number
  replied: number
  failed: number
}

export interface CampaignPerformanceRow extends CampaignPerformanceMetric {
  campaignId: string
  campaignName: string
}

export function averageResponseSeconds(samples: Array<Pick<FirstResponseSample, 'responseSeconds' | 'responseCount'>>): number | null {
  if (!samples.length) return null
  const totalCount = samples.reduce((sum, sample) => sum + sample.responseCount, 0)
  if (!totalCount) return null
  const weightedTotal = samples.reduce((sum, sample) => sum + sample.responseSeconds * sample.responseCount, 0)
  return Math.round(weightedTotal / totalCount)
}

export interface OmnichannelMetrics {
  generatedAt: string
  periodStart: string
  days: OmnichannelMetricDays
  responseTargetMinutes: number
  channels: ChannelMetric[]
  employees: EmployeeMetric[]
  teams: TeamMetric[]
  campaigns: CampaignPerformanceMetric
  campaignRows: CampaignPerformanceRow[]
}

export function isOmnichannelMetricDays(value: number): value is OmnichannelMetricDays {
  return (OMNICHANNEL_METRIC_DAYS as readonly number[]).includes(value)
}

export async function loadOmnichannelMetrics(
  accountId: string,
  days: OmnichannelMetricDays,
  now = new Date(),
  teamMembers: AnalyticsTeamMember[] = [],
): Promise<OmnichannelMetrics> {
  const periodStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
  const account = await prisma.wacrmAccounts.findUnique({
    where: { id: accountId },
    select: { replyTargetMinutes: true },
  })
  const responseTargetMinutes = Math.max(1, Math.min(1440, account?.replyTargetMinutes ?? 5))
  const channels: MetricChannel[] = ['whatsapp', 'instagram', 'messenger']
  const responseSamplesByChannel = new Map<MetricChannel, FirstResponseSample[]>()
  const resolutionSamplesByChannel = new Map<MetricChannel, ResolutionSample[]>()
  const teams = await prisma.wacrmConversationTeams.findMany({
    where: { accountId },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  })
  const teamTotals = new Map(teams.map((team) => [team.id, {
    teamId: team.id,
    name: team.name,
    openAssignedConversations: 0,
    channels: [] as TeamChannelMetric[],
  }]))
  const metrics = await Promise.all(channels.map(async (channel): Promise<ChannelMetric> => {
    const [openConversations, incomingMessages, outgoingMessages, commentsReceived, commentRepliesSent, firstResponseSamples, resolutionSamples, teamAssignments] = await Promise.all([
      prisma.wacrmConversations.count({
        where: { accountId, channel, status: { in: ['open', 'pending'] } },
      }),
      prisma.wacrmMessages.count({
        where: {
          senderType: 'customer', createdAt: { gte: periodStart },
          conversations: { accountId, channel },
        },
      }),
      prisma.wacrmMessages.count({
        where: {
          senderType: 'agent', status: { in: ['sent', 'delivered', 'read'] }, createdAt: { gte: periodStart },
          conversations: { accountId, channel },
        },
      }),
      channel === 'whatsapp' ? Promise.resolve(0) : prisma.wacrmSocialComment.count({
        where: { accountId, channel, externalCreatedAt: { gte: periodStart } },
      }),
      channel === 'whatsapp' ? Promise.resolve(0) : prisma.wacrmSocialCommentAction.count({
        where: {
          accountId, action: { in: ['reply', 'private_reply'] }, status: 'completed', createdAt: { gte: periodStart },
          comment: { accountId, channel },
        },
      }),
      prisma.$queryRaw<FirstResponseSample[]>`
        WITH period_messages AS (
          SELECT m.id, m.conversation_id, m.sender_type, m.sender_id, m.created_at,
            COUNT(*) FILTER (WHERE m.sender_type = 'customer') OVER (
              PARTITION BY m.conversation_id ORDER BY m.created_at, m.id
              ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
            ) AS inbound_number
          FROM messages m
          INNER JOIN conversations c ON c.id = m.conversation_id
          WHERE c.account_id = ${accountId}::uuid
            AND c.channel = ${channel}
            AND m.created_at >= ${periodStart}
            AND (
              m.sender_type = 'customer'
              OR (m.sender_type = 'agent' AND m.sender_id IS NOT NULL AND m.status IN ('sent', 'delivered', 'read'))
            )
        ), grouped_messages AS (
          SELECT *, MAX(created_at) FILTER (WHERE sender_type = 'customer') OVER (
              PARTITION BY conversation_id, inbound_number
            ) AS inbound_at
          FROM period_messages
        ), first_responses AS (
          SELECT conversation_id, sender_id, inbound_number, created_at - inbound_at AS response_time,
            ROW_NUMBER() OVER (
              PARTITION BY conversation_id, inbound_number ORDER BY created_at, id
            ) AS response_order
          FROM grouped_messages
          WHERE sender_type = 'agent' AND sender_id IS NOT NULL AND inbound_number > 0 AND inbound_at IS NOT NULL
        )
        SELECT sender_id AS "senderId",
          AVG(EXTRACT(EPOCH FROM response_time))::double precision AS "responseSeconds",
          COUNT(*)::int AS "responseCount",
          COUNT(*) FILTER (
            WHERE response_time <= ${responseTargetMinutes} * INTERVAL '1 minute'
          )::int AS "withinTargetCount"
        FROM first_responses
        WHERE response_order = 1 AND response_time >= INTERVAL '0 seconds'
        GROUP BY sender_id
      `,
      prisma.$queryRaw<ResolutionSample[]>`
        WITH ordered_events AS (
          SELECT e.*,
            MAX(e.changed_at) FILTER (
              WHERE e.event_type = 'status_changed' AND e.status = 'closed'
            ) OVER (
              PARTITION BY e.conversation_id ORDER BY e.changed_at, e.id
              ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
            ) AS previous_close_at
          FROM wacrm_conversation_events e
          WHERE e.account_id = ${accountId}::uuid
        ), closures AS (
          SELECT e.id, e.conversation_id, e.assigned_agent_id, e.changed_at,
            COALESCE(
              (
                SELECT MAX(started.changed_at)
                FROM wacrm_conversation_events started
                WHERE started.conversation_id = e.conversation_id
                  AND started.event_type IN ('created', 'status_changed')
                  AND started.status IN ('open', 'pending')
                  AND started.changed_at < e.changed_at
                  AND (e.previous_close_at IS NULL OR started.changed_at > e.previous_close_at)
              ),
              c.first_inbound_at,
              c.created_at
            ) AS cycle_started_at
          FROM ordered_events e
          INNER JOIN conversations c ON c.id = e.conversation_id
          WHERE e.event_type = 'status_changed'
            AND e.status = 'closed'
            AND e.changed_at >= ${periodStart}
            AND c.account_id = ${accountId}::uuid
            AND c.channel = ${channel}
        ), measured_closures AS (
          SELECT closure.assigned_agent_id,
            closure.changed_at - GREATEST(
              closure.cycle_started_at,
              COALESCE((
                SELECT MAX(m.created_at)
                FROM messages m
                WHERE m.conversation_id = closure.conversation_id
                  AND m.sender_type = 'customer'
                  AND m.created_at >= closure.cycle_started_at
                  AND m.created_at < closure.changed_at
              ), closure.cycle_started_at)
            ) AS resolution_time
          FROM closures closure
          WHERE closure.cycle_started_at IS NOT NULL
        )
        SELECT assigned_agent_id AS "senderId",
          AVG(EXTRACT(EPOCH FROM resolution_time))::double precision AS "resolutionSeconds",
          COUNT(*)::int AS "resolutionCount"
        FROM measured_closures
        WHERE resolution_time >= INTERVAL '0 seconds'
        GROUP BY assigned_agent_id
      `,
      prisma.wacrmConversations.groupBy({
        by: ['assignedTeamId'],
        where: { accountId, channel, status: { in: ['open', 'pending'] }, assignedTeamId: { in: teams.map((team) => team.id) } },
        _count: { _all: true },
      }),
    ])
    for (const assignment of teamAssignments) {
      const team = assignment.assignedTeamId ? teamTotals.get(assignment.assignedTeamId) : null
      if (!team) continue
      const openAssignedConversations = assignment._count._all
      team.openAssignedConversations += openAssignedConversations
      team.channels.push({ channel, openAssignedConversations })
    }
    responseSamplesByChannel.set(channel, firstResponseSamples)
    resolutionSamplesByChannel.set(channel, resolutionSamples)
    const firstResponses = firstResponseSamples.reduce((sum, sample) => sum + sample.responseCount, 0)
    const firstResponsesWithinTarget = firstResponseSamples.reduce((sum, sample) => sum + sample.withinTargetCount, 0)
    const resolvedConversations = resolutionSamples.reduce((sum, sample) => sum + sample.resolutionCount, 0)
    return {
      channel,
      openConversations,
      incomingMessages,
      outgoingMessages,
      commentsReceived,
      commentRepliesSent,
      averageFirstResponseSeconds: averageResponseSeconds(firstResponseSamples),
      firstResponses,
      firstResponsesWithinTarget,
      resolvedConversations,
      averageResolutionSeconds: averageResponseSeconds(resolutionSamples.map((sample) => ({
        senderId: sample.senderId ?? '',
        responseSeconds: sample.resolutionSeconds,
        responseCount: sample.resolutionCount,
      }))),
    }
  }))

  const members = [...new Map(teamMembers.filter((member) => member.id).map((member) => [member.id, member])).values()]
  const memberIds = members.map((member) => member.id)
  const employeeTotals = new Map(members.map((member) => [member.id, {
    employeeId: member.id,
    name: member.name.trim() || 'Team member',
    openAssignedConversations: 0,
    successfulOutgoingMessages: 0,
    responseSecondsTotal: 0,
    resolutionSecondsTotal: 0,
    firstResponses: 0,
    firstResponsesWithinTarget: 0,
    resolvedConversations: 0,
    averageFirstResponseSeconds: null as number | null,
    averageResolutionSeconds: null as number | null,
    channels: [] as EmployeeChannelMetric[],
  }]))

  if (memberIds.length) {
    for (const channel of channels) {
      const [assignments, sentMessages] = await Promise.all([
        prisma.wacrmConversations.groupBy({
          by: ['assignedAgentId'],
          where: { accountId, channel, status: { in: ['open', 'pending'] }, assignedAgentId: { in: memberIds } },
          _count: { _all: true },
        }),
        prisma.wacrmMessages.groupBy({
          by: ['senderId'],
          where: {
            senderId: { in: memberIds },
            senderType: 'agent',
            status: { in: ['sent', 'delivered', 'read'] },
            createdAt: { gte: periodStart },
            conversations: { accountId, channel },
          },
          _count: { _all: true },
        }),
      ])
      const assignedByMember = new Map(assignments.flatMap((row) => row.assignedAgentId ? [[row.assignedAgentId, row._count._all] as const] : []))
      const sentByMember = new Map(sentMessages.flatMap((row) => row.senderId ? [[row.senderId, row._count._all] as const] : []))
      const channelResponseSamples = responseSamplesByChannel.get(channel) ?? []
      const channelResolutionSamples = resolutionSamplesByChannel.get(channel) ?? []
      const responseByMember = new Map<string, FirstResponseSample>()
      for (const sample of channelResponseSamples) {
        responseByMember.set(sample.senderId, sample)
      }
      const resolutionByMember = new Map(channelResolutionSamples.flatMap((sample) =>
        sample.senderId ? [[sample.senderId, sample] as const] : [],
      ))
      for (const member of members) {
        const total = employeeTotals.get(member.id)!
        const openAssignedConversations = assignedByMember.get(member.id) ?? 0
        const successfulOutgoingMessages = sentByMember.get(member.id) ?? 0
        const memberResponse = responseByMember.get(member.id)
        const firstResponses = memberResponse?.responseCount ?? 0
        const firstResponsesWithinTarget = memberResponse?.withinTargetCount ?? 0
        const averageFirstResponseSeconds = memberResponse?.responseSeconds ?? null
        const memberResolution = resolutionByMember.get(member.id)
        const resolvedConversations = memberResolution?.resolutionCount ?? 0
        const averageResolutionSeconds = memberResolution?.resolutionSeconds ?? null
        total.openAssignedConversations += openAssignedConversations
        total.successfulOutgoingMessages += successfulOutgoingMessages
        total.firstResponses += firstResponses
        total.firstResponsesWithinTarget += firstResponsesWithinTarget
        total.responseSecondsTotal += (memberResponse?.responseSeconds ?? 0) * firstResponses
        total.resolvedConversations += resolvedConversations
        total.resolutionSecondsTotal += (memberResolution?.resolutionSeconds ?? 0) * resolvedConversations
        total.channels.push({ channel, openAssignedConversations, successfulOutgoingMessages, averageFirstResponseSeconds, firstResponses, firstResponsesWithinTarget, resolvedConversations, averageResolutionSeconds })
      }
    }
  }

  const employees = [...employeeTotals.values()].map(({ responseSecondsTotal, resolutionSecondsTotal, ...member }) => ({
    ...member,
    averageFirstResponseSeconds: member.firstResponses ? Math.round(responseSecondsTotal / member.firstResponses) : null,
    averageResolutionSeconds: member.resolvedConversations ? Math.round(resolutionSecondsTotal / member.resolvedConversations) : null,
  }))
  const campaignTotals = await prisma.wacrmBroadcasts.aggregate({
    where: {
      accountId,
      createdAt: { gte: periodStart, lte: now },
      status: { in: ['sending', 'sent', 'failed'] },
    },
    _count: { _all: true },
    _sum: {
      totalRecipients: true,
      sentCount: true,
      deliveredCount: true,
      readCount: true,
      repliedCount: true,
      failedCount: true,
    },
  })
  const campaigns: CampaignPerformanceMetric = {
    campaigns: campaignTotals._count._all,
    recipients: campaignTotals._sum.totalRecipients ?? 0,
    sent: campaignTotals._sum.sentCount ?? 0,
    delivered: campaignTotals._sum.deliveredCount ?? 0,
    read: campaignTotals._sum.readCount ?? 0,
    replied: campaignTotals._sum.repliedCount ?? 0,
    failed: campaignTotals._sum.failedCount ?? 0,
  }
  const campaignRows = await prisma.wacrmBroadcasts.findMany({
    where: {
      accountId,
      createdAt: { gte: periodStart, lte: now },
      status: { in: ['sending', 'sent', 'failed'] },
    },
    select: { id: true, name: true, totalRecipients: true, sentCount: true, deliveredCount: true, readCount: true, repliedCount: true, failedCount: true },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
  })
  return {
    generatedAt: now.toISOString(), periodStart: periodStart.toISOString(), days, responseTargetMinutes,
    channels: metrics, employees, teams: [...teamTotals.values()], campaigns,
    campaignRows: campaignRows.map((campaign) => ({
      campaignId: campaign.id,
      campaignName: campaign.name,
      campaigns: 1,
      recipients: campaign.totalRecipients ?? 0,
      sent: campaign.sentCount ?? 0,
      delivered: campaign.deliveredCount ?? 0,
      read: campaign.readCount ?? 0,
      replied: campaign.repliedCount ?? 0,
      failed: campaign.failedCount ?? 0,
    })),
  }
}
