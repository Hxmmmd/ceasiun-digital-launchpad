import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { accountId, userId, supabase } = await requireRole('agent')
    const { id: commentId } = await params
    if (!UUID.test(commentId)) return NextResponse.json({ error: 'Invalid comment.' }, { status: 400 })

    const rawBody = await request.text()
    if (rawBody.length > 2048) return NextResponse.json({ error: 'Assignment request is too large.' }, { status: 413 })
    const body = JSON.parse(rawBody || 'null') as Record<string, unknown> | null
    if (!body || !Object.hasOwn(body, 'assigned_agent_id')) {
      return NextResponse.json({ error: 'Choose a team member or clear the assignment.' }, { status: 400 })
    }
    const assignedAgentId = body.assigned_agent_id
    if (assignedAgentId !== null && (typeof assignedAgentId !== 'string' || !assignedAgentId.trim() || assignedAgentId.length > 200)) {
      return NextResponse.json({ error: 'Choose a valid team member.' }, { status: 400 })
    }

    if (typeof assignedAgentId === 'string') {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('account_id', accountId)
        .eq('user_id', assignedAgentId)
        .maybeSingle()
      if (error) {
        console.error('[social-comment-assignment] member lookup failed:', error.message)
        return NextResponse.json({ error: 'Could not verify that team member.' }, { status: 500 })
      }
      if (!data) return NextResponse.json({ error: 'That team member is not in this workspace.' }, { status: 400 })
    }

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.wacrmSocialComment.findFirst({
        where: { id: commentId, accountId, parentCommentId: null },
        select: { id: true, status: true, assignedAgentId: true },
      })
      if (!existing) return { kind: 'missing' as const }
      if (existing.status === 'resolved' || existing.status === 'deleted') return { kind: 'closed' as const }
      if (existing.assignedAgentId === assignedAgentId) return { kind: 'unchanged' as const, assignedAgentId: existing.assignedAgentId }

      await tx.wacrmSocialComment.update({
        where: { id: commentId },
        data: { assignedAgentId: assignedAgentId as string | null, readAt: new Date() },
      })
      await tx.wacrmSocialCommentAssignment.create({
        data: {
          accountId,
          commentId,
          actorUserId: userId,
          previousAssigneeId: existing.assignedAgentId,
          assignedAgentId: assignedAgentId as string | null,
        },
      })
      return { kind: 'updated' as const, assignedAgentId }
    })

    if (result.kind === 'missing') return NextResponse.json({ error: 'Open comment was not found in this workspace.' }, { status: 404 })
    if (result.kind === 'closed') return NextResponse.json({ error: 'Resolved or deleted comments cannot be reassigned.' }, { status: 409 })
    return NextResponse.json({ assignedAgentId: result.assignedAgentId }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid assignment request.' }, { status: 400 })
    return toErrorResponse(error)
  }
}
