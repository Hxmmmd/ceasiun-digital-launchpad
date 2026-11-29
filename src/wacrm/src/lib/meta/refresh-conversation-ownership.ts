import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { metaGraphApiBase } from '@wacrm/lib/meta/graph-api'
import { prisma } from '@/lib/prisma'

type OwnershipRow = { id?: string; is_owner?: boolean; updated_time?: string }
type ConversationList = { data?: OwnershipRow[]; error?: { message?: string } }

export class MetaOwnershipRefreshError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'MetaOwnershipRefreshError'
  }
}

export async function refreshMessengerConversationOwnership(input: {
  accountId: string
  conversationId: string
  fetcher?: typeof fetch
}) {
  const conversation = await prisma.wacrmConversations.findFirst({
    where: { id: input.conversationId, accountId: input.accountId, channel: 'messenger' },
    select: {
      id: true, accountId: true, contactId: true, channelConnectionId: true,
      metaThreadControlStatus: true,
    },
  })
  if (!conversation) throw new MetaOwnershipRefreshError('Messenger conversation was not found.', 404)
  if (!conversation.channelConnectionId) {
    return { supported: false, status: conversation.metaThreadControlStatus, checkedAt: null }
  }

  const [connection, lastInbound, identities] = await Promise.all([
    prisma.wacrmChannelConnection.findFirst({
      where: {
        id: conversation.channelConnectionId, accountId: input.accountId,
        channel: 'messenger', status: 'connected',
      },
      select: {
        id: true, platformAccountId: true, encryptedAccessToken: true,
        tokenExpiresAt: true, grantedPermissions: true, connectionMetadata: true,
      },
    }),
    prisma.wacrmMessages.findFirst({
      where: { conversationId: conversation.id, senderType: 'customer', senderId: { not: null } },
      orderBy: { createdAt: 'desc' },
      select: { senderId: true },
    }),
    prisma.wacrmContactIdentity.findMany({
      where: {
        accountId: input.accountId, channelConnectionId: conversation.channelConnectionId,
        contactId: conversation.contactId, channel: 'messenger',
      },
      select: { externalId: true },
      take: 2,
    }),
  ])
  if (!connection) throw new MetaOwnershipRefreshError('The connected Facebook Page is unavailable.', 409)
  if (connection.tokenExpiresAt && connection.tokenExpiresAt.getTime() <= Date.now()) {
    throw new MetaOwnershipRefreshError('Reconnect the Facebook Page before checking thread ownership.', 409)
  }
  const required = ['pages_messaging', 'pages_manage_metadata', 'pages_read_engagement']
  if (required.some((permission) => !connection.grantedPermissions.includes(permission))) {
    return { supported: false, status: conversation.metaThreadControlStatus, checkedAt: null }
  }
  const metadata = connection.connectionMetadata && typeof connection.connectionMetadata === 'object'
    ? connection.connectionMetadata as Record<string, unknown>
    : {}
  const pageTasks = Array.isArray(metadata.pageTasks) ? metadata.pageTasks : []
  if (!pageTasks.includes('MESSAGING')) {
    return { supported: false, status: conversation.metaThreadControlStatus, checkedAt: null }
  }

  const recentSenderId = lastInbound?.senderId
  const recipientId = typeof recentSenderId === 'string' && identities.some((identity) => identity.externalId === recentSenderId)
    ? recentSenderId
    : identities.length === 1 ? identities[0].externalId : null
  if (!recipientId) return { supported: false, status: conversation.metaThreadControlStatus, checkedAt: null }

  const url = new URL(`${metaGraphApiBase()}/${encodeURIComponent(connection.platformAccountId)}/conversations`)
  url.searchParams.set('platform', 'MESSENGER')
  url.searchParams.set('user_id', recipientId)
  url.searchParams.set('fields', 'id,is_owner,updated_time')

  let response: Response
  try {
    response = await (input.fetcher ?? fetch)(url, {
      headers: { Authorization: `Bearer ${decrypt(connection.encryptedAccessToken)}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(12_000),
    })
  } catch {
    throw new MetaOwnershipRefreshError('Meta thread ownership could not be checked. Try again shortly.', 502)
  }
  const body = await response.json().catch(() => null) as ConversationList | null
  if (!response.ok || !body) {
    if (response.status === 401 || response.status === 403) {
      await prisma.wacrmConversations.updateMany({
        where: { id: conversation.id, accountId: input.accountId, channelConnectionId: connection.id },
        data: { metaThreadControlStatus: 'unknown', metaThreadOwnerAppId: null },
      })
    }
    throw new MetaOwnershipRefreshError('Meta thread ownership could not be checked. Confirm the Page permissions and try again.', response.status >= 400 && response.status < 500 ? 403 : 502)
  }

  const result = (body.data ?? []).find((row) => typeof row.is_owner === 'boolean')
  if (!result || typeof result.is_owner !== 'boolean') {
    return { supported: false, status: conversation.metaThreadControlStatus, checkedAt: null }
  }

  const checkedAt = new Date()
  const status = result.is_owner ? 'owned' : 'not_owned'
  await prisma.wacrmConversations.updateMany({
    where: { id: conversation.id, accountId: input.accountId, channelConnectionId: connection.id },
    data: {
      metaThreadControlStatus: status,
      metaThreadOwnerAppId: result.is_owner ? process.env.META_APP_ID?.trim() || null : null,
    },
  })
  return { supported: true, status, checkedAt: checkedAt.toISOString() }
}
