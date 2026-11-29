import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ updateMany: vi.fn() }))
vi.mock('@/lib/prisma', () => ({ prisma: { wacrmSocialComment: { updateMany: h.updateMany } } }))
vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: 'account-1' })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))

import { PATCH } from './route'

const id = '123e4567-e89b-42d3-a456-426614174000'

describe('social comment read status route', () => {
  beforeEach(() => h.updateMany.mockReset())

  it('marks only a top-level open comment in the active account read or unread', async () => {
    h.updateMany.mockResolvedValue({ count: 1 })
    const response = await PATCH(new Request('https://example.test', {
      method: 'PATCH', body: JSON.stringify({ is_read: true }),
    }), { params: Promise.resolve({ id }) })

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ isRead: true })
    expect(h.updateMany).toHaveBeenCalledWith({
      where: { id, accountId: 'account-1', parentCommentId: null, status: { in: ['open', 'hidden'] } },
      data: { readAt: expect.any(Date) },
    })
  })

  it('does not expose comments outside the account and validates the flag', async () => {
    h.updateMany.mockResolvedValue({ count: 0 })
    const missing = await PATCH(new Request('https://example.test', {
      method: 'PATCH', body: JSON.stringify({ is_read: false }),
    }), { params: Promise.resolve({ id }) })
    expect(missing.status).toBe(404)

    const invalid = await PATCH(new Request('https://example.test', {
      method: 'PATCH', body: JSON.stringify({ is_read: 'yes' }),
    }), { params: Promise.resolve({ id }) })
    expect(invalid.status).toBe(400)
    expect(h.updateMany).toHaveBeenCalledTimes(1)
  })
})
