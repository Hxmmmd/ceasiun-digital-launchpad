import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  groupBy: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: { wacrmSocialComment: { groupBy: h.groupBy } },
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: 'account-1' })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unexpected' }, { status: 500 })),
}))

import { GET } from './route'

describe('social comment unread counts route', () => {
  beforeEach(() => h.groupBy.mockReset())

  it('returns channel counts scoped to unread top-level open or hidden comments in the account', async () => {
    h.groupBy.mockResolvedValue([
      { channel: 'instagram', _count: { _all: 3 } },
      { channel: 'messenger', _count: { _all: 2 } },
      { channel: 'whatsapp', _count: { _all: 100 } },
    ])

    const response = await GET()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ counts: { instagram: 3, messenger: 2 } })
    expect(h.groupBy).toHaveBeenCalledWith({
      by: ['channel'],
      where: {
        accountId: 'account-1', parentCommentId: null, readAt: null,
        status: { in: ['open', 'hidden'] },
      },
      _count: { _all: true },
    })
  })

  it('returns zero totals when there are no unread comments', async () => {
    h.groupBy.mockResolvedValue([])
    const response = await GET()
    expect(await response.json()).toEqual({ counts: { instagram: 0, messenger: 0 } })
  })
})
