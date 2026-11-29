import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ accountId: 'account-1', pipelines: [] as unknown[], broadcasts: [] as unknown[] }))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: h.accountId })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'internal' }, { status: 500 })),
}))
vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmPipelines: {
      findMany: vi.fn(async (args: { where: unknown }) => {
        expect(args.where).toEqual({ accountId: h.accountId })
        return h.pipelines
      }),
    },
    wacrmBroadcasts: {
      findMany: vi.fn(async (args: { where: unknown }) => {
        expect(args.where).toEqual({ accountId: h.accountId })
        return h.broadcasts
      }),
    },
  },
}))

import { GET } from './route'

describe('GET /api/contacts/segments/options', () => {
  beforeEach(() => { h.accountId = 'account-1'; h.pipelines = []; h.broadcasts = [] })

  it('returns the active account pipelines and stages', async () => {
    h.pipelines = [{ id: 'pipeline-1', name: 'Sales', pipeline_stages: [{ id: 'stage-1', name: 'Qualified', position: 1 }] }]
    h.broadcasts = [{ id: 'broadcast-1', name: 'Welcome', status: 'sent', createdAt: new Date('2026-11-20T00:00:00Z') }]
    const response = await GET()
    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('private, no-store')
    expect(await response.json()).toEqual({
      pipelines: h.pipelines,
      broadcasts: [{ id: 'broadcast-1', name: 'Welcome', status: 'sent', createdAt: '2026-11-20T00:00:00.000Z' }],
    })
  })
})
