import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  existing: { id: '123e4567-e89b-42d3-a456-426614174000', status: 'open', assignedAgentId: null as string | null },
  update: vi.fn(),
  audit: vi.fn(),
  transaction: vi.fn(),
  memberId: 'agent-2',
  accountId: '',
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: (callback: (tx: unknown) => Promise<unknown>) => h.transaction(callback),
  },
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({
    accountId: 'account-1',
    userId: 'actor-1',
    supabase: {
      from: () => {
        const filters: Record<string, string> = {}
        const builder = {
          select: () => builder,
          eq: (field: string, value: string) => { filters[field] = value; h.accountId = field === 'account_id' ? value : h.accountId; return builder },
          maybeSingle: async () => ({
            data: filters.account_id === 'account-1' && filters.user_id === h.memberId ? { user_id: filters.user_id } : null,
            error: null,
          }),
        }
        return builder
      },
    },
  })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))

import { PATCH } from './route'

const commentId = '123e4567-e89b-42d3-a456-426614174000'

describe('social comment assignment route', () => {
  beforeEach(() => {
    h.existing = { id: commentId, status: 'open', assignedAgentId: null }
    h.update = vi.fn()
    h.audit = vi.fn()
    h.transaction = vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => callback({
      wacrmSocialComment: {
        findFirst: vi.fn(async (args: { where: Record<string, unknown> }) => {
          expect(args.where).toMatchObject({ id: commentId, accountId: 'account-1', parentCommentId: null })
          return h.existing
        }),
        update: h.update,
      },
      wacrmSocialCommentAssignment: { create: h.audit },
    }))
    h.accountId = ''
  })

  it('assigns an open comment to an account member and records who changed it', async () => {
    h.update.mockResolvedValue({})
    h.audit.mockResolvedValue({})
    const response = await PATCH(new Request('https://example.test', {
      method: 'PATCH',
      body: JSON.stringify({ assigned_agent_id: 'agent-2' }),
    }), { params: Promise.resolve({ id: commentId }) })

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ assignedAgentId: 'agent-2' })
    expect(h.accountId).toBe('account-1')
    expect(h.update).toHaveBeenCalledWith({ where: { id: commentId }, data: { assignedAgentId: 'agent-2', readAt: expect.any(Date) } })
    expect(h.audit).toHaveBeenCalledWith({ data: {
      accountId: 'account-1', commentId, actorUserId: 'actor-1', previousAssigneeId: null, assignedAgentId: 'agent-2',
    } })
  })

  it('rejects an assignee outside the account before changing the comment', async () => {
    const response = await PATCH(new Request('https://example.test', {
      method: 'PATCH',
      body: JSON.stringify({ assigned_agent_id: 'outside-user' }),
    }), { params: Promise.resolve({ id: commentId }) })

    expect(response.status).toBe(400)
    expect(h.transaction).not.toHaveBeenCalled()
  })

  it('allows clearing a current assignment and records the former assignee', async () => {
    h.existing = { id: commentId, status: 'open', assignedAgentId: 'agent-2' }
    h.update.mockResolvedValue({})
    h.audit.mockResolvedValue({})
    const response = await PATCH(new Request('https://example.test', {
      method: 'PATCH',
      body: JSON.stringify({ assigned_agent_id: null }),
    }), { params: Promise.resolve({ id: commentId }) })

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ assignedAgentId: null })
    expect(h.update).toHaveBeenCalledWith({ where: { id: commentId }, data: { assignedAgentId: null, readAt: expect.any(Date) } })
    expect(h.audit).toHaveBeenCalledWith({ data: {
      accountId: 'account-1', commentId, actorUserId: 'actor-1', previousAssigneeId: 'agent-2', assignedAgentId: null,
    } })
  })

  it('does not reassign a resolved or deleted comment', async () => {
    h.existing = { id: commentId, status: 'resolved', assignedAgentId: null }
    const response = await PATCH(new Request('https://example.test', {
      method: 'PATCH',
      body: JSON.stringify({ assigned_agent_id: 'agent-2' }),
    }), { params: Promise.resolve({ id: commentId }) })

    expect(response.status).toBe(409)
    expect(h.update).not.toHaveBeenCalled()
    expect(h.audit).not.toHaveBeenCalled()
  })
})
