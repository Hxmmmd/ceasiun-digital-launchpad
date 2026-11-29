import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  executeRaw: vi.fn(),
  updateMany: vi.fn(),
  transaction: vi.fn(),
  insertNote: vi.fn(),
  conversation: { id: '123e4567-e89b-42d3-a456-426614174000', contact_id: 'contact-1' } as { id: string; contact_id: string } | null,
}))

vi.mock('@/lib/prisma', () => ({
  prisma: { $transaction: h.transaction },
}))
vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({
    accountId: 'account-1',
    userId: 'actor-1',
    supabase: {
      from: (table: string) => {
        if (table === 'contact_notes') return { insert: h.insertNote }
        const filters: Record<string, string> = {}
        const builder = {
          select: () => builder,
          eq: (field: string, value: string) => { filters[field] = value; return builder },
          maybeSingle: async () => ({
            data: filters.id === h.conversation?.id && filters.account_id === 'account-1' ? h.conversation : null,
            error: null,
          }),
        }
        return builder
      },
    },
  })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))
vi.mock('@wacrm/lib/rate-limit', () => ({
  RATE_LIMITS: { send: { limit: 60, windowMs: 60_000 } },
  checkRateLimit: vi.fn(() => ({ success: true })),
  rateLimitResponse: vi.fn(() => Response.json({ error: 'limited' }, { status: 429 })),
}))

import { POST } from './route'

const conversationId = '123e4567-e89b-42d3-a456-426614174000'
const context = { params: Promise.resolve({ conversationId }) }

describe('AI takeover assignment actor history', () => {
  beforeEach(() => {
    h.conversation = { id: conversationId, contact_id: 'contact-1' }
    h.executeRaw.mockReset().mockResolvedValue(1)
    h.updateMany.mockReset().mockResolvedValue({ count: 1 })
    h.insertNote.mockReset().mockResolvedValue({ error: null })
    h.transaction.mockReset().mockImplementation(async (callback) => callback({
      $executeRaw: h.executeRaw,
      wacrmConversations: { updateMany: h.updateMany },
    }))
  })

  it('records a human takeover and individual assignment in one account-scoped transaction', async () => {
    const response = await POST(new Request('https://example.test', {
      method: 'POST',
      body: JSON.stringify({ paused: true, assign_to_me: true }),
    }), context)

    expect(response.status).toBe(200)
    expect(h.executeRaw).toHaveBeenCalledOnce()
    expect(h.updateMany).toHaveBeenCalledWith({
      where: { id: conversationId, accountId: 'account-1' },
      data: {
        aiAutoreplyDisabled: true,
        assignedAgentId: 'actor-1',
        assignedTeamId: null,
        updatedAt: expect.any(Date),
      },
    })
    expect(h.insertNote).toHaveBeenCalledWith(expect.objectContaining({
      contact_id: 'contact-1',
      account_id: 'account-1',
      user_id: 'actor-1',
    }))
  })

  it('records the human release when resuming AI and clears either ownership type', async () => {
    const response = await POST(new Request('https://example.test', {
      method: 'POST',
      body: JSON.stringify({ paused: false }),
    }), context)

    expect(response.status).toBe(200)
    expect(h.executeRaw).toHaveBeenCalledOnce()
    expect(h.updateMany).toHaveBeenCalledWith({
      where: { id: conversationId, accountId: 'account-1' },
      data: {
        aiAutoreplyDisabled: false,
        assignedAgentId: null,
        assignedTeamId: null,
        aiReplyCount: 0,
        aiHandoffSummary: null,
        updatedAt: expect.any(Date),
      },
    })
  })

  it('does not write when the conversation is outside the authenticated account', async () => {
    h.conversation = null
    const response = await POST(new Request('https://example.test', {
      method: 'POST',
      body: JSON.stringify({ paused: true, assign_to_me: true }),
    }), context)

    expect(response.status).toBe(404)
    expect(h.transaction).not.toHaveBeenCalled()
  })
})
