import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import {
  listConnectedSocialCommentAccounts,
  listSocialCommentMedia,
  SocialCommentSyncError,
} from '@wacrm/lib/meta/sync-social-comments'

export async function GET(request: Request) {
  try {
    const { accountId } = await requireRole('agent')
    const connectionId = new URL(request.url).searchParams.get('connection_id')
    if (!connectionId) {
      const connections = await listConnectedSocialCommentAccounts(accountId)
      return NextResponse.json({ connections }, { headers: { 'Cache-Control': 'private, no-store' } })
    }
    if (!/^[0-9a-f-]{36}$/i.test(connectionId)) {
      return NextResponse.json({ error: 'Select a connected Instagram or Facebook Page account.' }, { status: 400 })
    }
    const result = await listSocialCommentMedia({ accountId, connectionId })
    return NextResponse.json(result, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    if (error instanceof SocialCommentSyncError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    return toErrorResponse(error)
  }
}
