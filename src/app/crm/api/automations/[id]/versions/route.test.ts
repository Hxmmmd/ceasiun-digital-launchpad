import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  automationWhere: null as Record<string, unknown> | null,
  versionWhere: null as Record<string, unknown> | null,
  automationExists: true,
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmAutomations: {
      findFirst: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.automationWhere = args.where
        return h.automationExists ? { id: '11111111-1111-4111-8111-111111111111' } : null
      }),
    },
    wacrmAutomationVersions: {
      findMany: vi.fn(async (args: { where: Record<string, unknown> }) => {
        h.versionWhere = args.where
        return [{ id: 'version-1', versionNumber: 1, changeType: 'initial', snapshot: { name: 'Welcome' }, createdAt: new Date('2026-11-22T12:00:00Z'), actor: { name: 'Alex' } }]
      }),
    },
  },
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: 'account-1' })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unauthorized' }, { status: 403 })),
}))

import { GET } from './route'

describe('automation version history API', () => {
  beforeEach(() => {
    h.automationWhere = null
    h.versionWhere = null
    h.automationExists = true
  })

  it('returns only versions for an automation in the active account', async () => {
    const response = await GET(new Request('https://example.test'), { params: Promise.resolve({ id: '11111111-1111-4111-8111-111111111111' }) })
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(h.automationWhere).toEqual({ id: '11111111-1111-4111-8111-111111111111', accountId: 'account-1' })
    expect(h.versionWhere).toEqual({ automationId: '11111111-1111-4111-8111-111111111111', accountId: 'account-1' })
    expect(payload.versions[0]).toMatchObject({ versionNumber: 1, actor: { name: 'Alex' } })
  })

  it('does not disclose history for another account or a malformed automation id', async () => {
    h.automationExists = false
    const foreign = await GET(new Request('https://example.test'), { params: Promise.resolve({ id: '11111111-1111-4111-8111-111111111111' }) })
    expect(foreign.status).toBe(404)
    expect(h.versionWhere).toBeNull()

    const malformed = await GET(new Request('https://example.test'), { params: Promise.resolve({ id: 'not-a-uuid' }) })
    expect(malformed.status).toBe(404)
    expect(h.versionWhere).toBeNull()
  })
})
