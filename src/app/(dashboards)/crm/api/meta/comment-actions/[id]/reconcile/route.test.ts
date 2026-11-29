import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  role: 'admin' as 'admin' | 'agent',
  updateMany: vi.fn(async () => ({ count: 1 })),
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => {
    if (h.role !== 'admin') throw new Error('Forbidden')
    return { accountId: 'account-1', userId: 'admin-1' }
  }),
  toErrorResponse: vi.fn(() => Response.json({ error: 'internal' }, { status: 500 })),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: { wacrmSocialCommentAction: { updateMany: h.updateMany } },
}))

import { POST } from './route'

const params = Promise.resolve({ id: 'action-1' })
const request = (resolution: string) => new Request('https://crm.test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ resolution }),
})

describe('social comment action reconciliation API', () => {
  beforeEach(() => {
    h.role = 'admin'
    h.updateMany.mockResolvedValue({ count: 1 })
  })

  it('records a verified sent outcome without sending another platform request', async () => {
    const response = await POST(request('confirmed_sent'), { params })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ reconciled: true, status: 'completed' })
    expect(h.updateMany).toHaveBeenCalledWith({
      where: { id: 'action-1', accountId: 'account-1', status: 'unknown' },
      data: { status: 'completed' },
    })
  })

  it('rejects unrecognized outcomes and refuses records outside unknown state', async () => {
    expect((await POST(request('retry'), { params })).status).toBe(400)
    h.updateMany.mockResolvedValueOnce({ count: 0 })
    expect((await POST(request('confirmed_not_sent'), { params })).status).toBe(409)
  })
})
