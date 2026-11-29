import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from '@wacrm/lib/rate-limit'
import { sendMetaMediaMessage, sendMetaTextMessage, MetaTextSendError } from '@wacrm/lib/meta/send-text'

export async function POST(request: Request) {
  try {
    const { accountId, userId } = await requireRole('agent')
    const limit = checkRateLimit(`meta-send:${userId}`, RATE_LIMITS.send)
    if (!limit.success) return rateLimitResponse(limit)

    const body = await request.json().catch(() => null)
    const conversationId = typeof body?.conversation_id === 'string' ? body.conversation_id : ''
    const clientMessageId = typeof body?.client_message_id === 'string' ? body.client_message_id : ''
    const text = typeof body?.text === 'string' ? body.text : ''
    if (!conversationId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(clientMessageId)) {
      return NextResponse.json({ error: 'A conversation and valid send key are required.' }, { status: 400 })
    }

    const mediaKind = body?.media_kind
    const result = mediaKind === 'image' || mediaKind === 'video' || mediaKind === 'audio' || mediaKind === 'document'
      ? await sendMetaMediaMessage({
          accountId,
          userId,
          conversationId,
          clientMessageId,
          kind: mediaKind,
          path: typeof body?.media_path === 'string' ? body.media_path : '',
          caption: typeof body?.caption === 'string' ? body.caption : undefined,
          filename: typeof body?.filename === 'string' ? body.filename : undefined,
        })
      : await sendMetaTextMessage({ accountId, userId, conversationId, clientMessageId, text })
    const status = result.message.status
    return NextResponse.json({ success: true, message_id: result.message.id, status }, {
      status: result.deliveryPending ? 202 : 200,
    })
  } catch (error) {
    if (error instanceof MetaTextSendError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    return toErrorResponse(error)
  }
}
