import { decrypt } from '@wacrm/lib/whatsapp/encryption'
import { metaGraphApiBase } from '@wacrm/lib/meta/graph-api'
import { prisma } from '@/lib/prisma'

const STALE_REPLY_MS = 5 * 60 * 1000

export async function recoverStaleInstagramMentionReplies(now = new Date()) {
  const result = await prisma.wacrmInstagramMention.updateMany({
    where: { replyStatus: 'sending', updatedAt: { lt: new Date(now.getTime() - STALE_REPLY_MS) } },
    data: { replyStatus: 'unknown' },
  })
  return result.count
}

export class InstagramMentionActionError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'InstagramMentionActionError'
  }
}

export async function replyToInstagramMention(input: {
  accountId: string
  mentionId: string
  connectionId?: string
  mentionKey?: string
  text: string
  fetcher?: typeof fetch
}) {
  const text = input.text.trim()
  if (!text || new TextEncoder().encode(text).byteLength > 1000) {
    throw new InstagramMentionActionError('Enter a reply of 1,000 bytes or fewer.', 400)
  }
  const mention = await prisma.wacrmInstagramMention.findFirst({
    where: {
      id: input.mentionId,
      accountId: input.accountId,
      ...(input.connectionId ? { connectionId: input.connectionId } : {}),
      ...(input.mentionKey ? { mentionKey: input.mentionKey } : {}),
    },
    select: {
      id: true, accountId: true, connectionId: true, type: true, externalId: true,
      mediaId: true, replyStatus: true,
      connection: {
        select: {
          id: true, platformAccountId: true, encryptedAccessToken: true,
          tokenExpiresAt: true, grantedPermissions: true, status: true,
        },
      },
    },
  })
  if (!mention) throw new InstagramMentionActionError('Instagram mention was not found in this workspace.', 404)
  if (mention.replyStatus !== 'open') {
    throw new InstagramMentionActionError('This mention already has a reply attempt recorded and cannot be sent again automatically.', 409)
  }
  const connection = mention.connection
  if (connection.status !== 'connected') throw new InstagramMentionActionError('Reconnect the Instagram account before replying.', 409)
  if (connection.tokenExpiresAt && connection.tokenExpiresAt.getTime() <= Date.now()) {
    throw new InstagramMentionActionError('The Instagram access token has expired. Reconnect before replying.', 409)
  }
  if (!connection.grantedPermissions.includes('instagram_business_manage_comments')) {
    throw new InstagramMentionActionError('Reconnect with instagram_business_manage_comments to reply to mentions.', 403)
  }

  const reservation = await prisma.wacrmInstagramMention.updateMany({
    where: { id: mention.id, accountId: input.accountId, replyStatus: 'open' },
    data: { replyStatus: 'sending', replyText: text },
  })
  if (reservation.count !== 1) throw new InstagramMentionActionError('Another reply attempt is already in progress.', 409)

  const url = new URL(`${metaGraphApiBase('graph.instagram.com')}/${encodeURIComponent(connection.platformAccountId)}/mentions`)
  url.searchParams.set('media_id', mention.mediaId)
  if (mention.type === 'comment') url.searchParams.set('comment_id', mention.externalId)
  url.searchParams.set('message', text)
  let response: Response
  try {
    response = await (input.fetcher ?? fetch)(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${decrypt(connection.encryptedAccessToken)}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(12_000),
    })
  } catch {
    await prisma.wacrmInstagramMention.updateMany({
      where: { id: mention.id, accountId: input.accountId, replyStatus: 'sending' },
      data: { replyStatus: 'unknown' },
    })
    return { status: 'unknown' as const, deliveryPending: true }
  }
  const body = await response.json().catch(() => null) as { id?: string } | null
  if (!response.ok || !body || typeof body.id !== 'string') {
    await prisma.wacrmInstagramMention.updateMany({
      where: { id: mention.id, accountId: input.accountId, replyStatus: 'sending' },
      data: { replyStatus: response.status >= 500 || response.status === 429 ? 'unknown' : 'failed' },
    })
    throw new InstagramMentionActionError(
      response.status >= 500 || response.status === 429
        ? 'Meta could not confirm the reply. Check Instagram before taking another action.'
        : 'Instagram could not send this mention reply. Check the account permissions and try again on Instagram.',
      response.status >= 500 || response.status === 429 ? 502 : 422,
    )
  }

  const repliedAt = new Date()
  await prisma.wacrmInstagramMention.updateMany({
    where: { id: mention.id, accountId: input.accountId, replyStatus: 'sending' },
    data: { replyStatus: 'completed', replyExternalId: body.id, repliedAt },
  })
  return { status: 'completed' as const, replyExternalId: body.id, repliedAt: repliedAt.toISOString(), deliveryPending: false }
}
