import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  events: [] as string[],
  transactionCount: 0,
  automationRows: [] as { id: string }[],
  groupedLogs: [] as { automationId: string; status: string; _count: { _all: number } }[],
  groupBy: vi.fn(),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmAutomationLogs: {
      groupBy: h.groupBy,
    },
    $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => {
      h.transactionCount += 1
      return callback({
        wacrmAutomations: {
          create: vi.fn(async () => {
            h.events.push('automation')
            return {
              id: 'automation-new', userId: 'agent-1', accountId: 'account-1',
              name: 'Welcome', description: null, triggerType: 'keyword_match',
              triggerConfig: { keywords: ['hi'] }, isActive: false, executionCount: 0,
              lastExecutedAt: null, createdAt: new Date(), updatedAt: new Date(),
            }
          }),
        },
      })
    }),
  },
}))

vi.mock('next/server', () => ({
  NextResponse: { json: (body: unknown, init?: { status?: number }) => ({ body, status: init?.status ?? 200 }) },
}))

vi.mock('@/lib/wacrm-team-identity.server', () => ({
  createWacrmTeamClient: async () => ({
    identity: { accountId: 'account-1' },
    user: { id: 'agent-1' },
    supabase: {
      from: () => ({
        select: () => ({
          order: async () => ({ data: h.automationRows, error: null }),
        }),
      }),
    },
  }),
  WacrmTeamIdentityError: class WacrmTeamIdentityError extends Error {
    status = 403
  },
}))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: async () => ({ accountId: 'account-1', userId: 'agent-1', role: 'agent' }),
  toErrorResponse: (error: unknown) => ({ status: 403, body: { error: String(error) } }),
}))

vi.mock('@wacrm/lib/automations/admin-client', () => ({ supabaseAdmin: vi.fn() }))
vi.mock('@wacrm/lib/automations/templates', () => ({ getTemplate: () => null }))
vi.mock('@wacrm/lib/automations/validate', () => ({
  validateStepsForActivation: () => [],
  validateTriggerForActivation: () => [],
}))
vi.mock('@wacrm/lib/i18n/translate', () => ({ getT: () => (key: string) => key }))
vi.mock('@wacrm/lib/automations/steps-tree', () => ({
  replaceStepsInTransaction: vi.fn(async () => { h.events.push('steps') }),
}))
vi.mock('@wacrm/lib/automations/versions', () => ({
  captureAutomationVersionInTransaction: vi.fn(async () => {
    h.events.push('version')
    return { id: 'version-1', versionNumber: 1, changeType: 'initial', createdAt: new Date() }
  }),
}))

import { GET, POST } from './route'

describe('automation list analytics', () => {
  beforeEach(() => {
    h.groupBy.mockClear()
    h.automationRows = [{ id: 'automation-1' }, { id: 'automation-2' }]
    h.groupedLogs = [
      { automationId: 'automation-1', status: 'success', _count: { _all: 7 } },
      { automationId: 'automation-1', status: 'partial', _count: { _all: 1 } },
      { automationId: 'automation-1', status: 'failed', _count: { _all: 2 } },
      { automationId: 'automation-2', status: 'queued', _count: { _all: 1 } },
    ]
    h.groupBy.mockImplementation(async () => h.groupedLogs)
  })

  it('returns 30-day outcomes and scopes the aggregate to the current account', async () => {
    const response = await GET() as unknown as {
      status: number
      body: {
        analytics: {
          total: number
          successful: number
          partial: number
          failed: number
          other: number
          successRatePercent: number
          automations: { automationId: string; total: number; successRatePercent: number | null }[]
        }
      }
    }

    expect(response.status).toBe(200)
    expect(response.body.analytics).toMatchObject({
      total: 11,
      successful: 7,
      partial: 1,
      failed: 2,
      other: 1,
      successRatePercent: 64,
    })
    expect(response.body.analytics.automations).toEqual([
      { automationId: 'automation-1', total: 10, successful: 7, partial: 1, failed: 2, other: 0, successRatePercent: 70 },
      { automationId: 'automation-2', total: 1, successful: 0, partial: 0, failed: 0, other: 1, successRatePercent: 0 },
    ])
    expect(h.groupBy).toHaveBeenCalledWith(expect.objectContaining({
      by: ['automationId', 'status'],
      where: expect.objectContaining({
        accountId: 'account-1',
        automationId: { in: ['automation-1', 'automation-2'] },
        createdAt: { gte: expect.any(Date) },
      }),
    }))
  })

  it('does not query logs when the account has no automations', async () => {
    h.automationRows = []
    const response = await GET() as unknown as { body: { analytics: { total: number; successRatePercent: number | null } } }
    expect(response.body.analytics).toMatchObject({ total: 0, successRatePercent: null })
    expect(h.groupBy).not.toHaveBeenCalled()
  })
})

describe('automation creation transaction', () => {
  beforeEach(() => {
    h.events = []
    h.transactionCount = 0
  })

  it('creates the automation, steps, and initial version in one transaction', async () => {
    const response = await POST(new Request('http://crm.test/crm/api/automations', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Welcome',
        trigger_type: 'keyword_match',
        trigger_config: { keywords: ['hi'] },
        steps: [{ step_type: 'send_message', step_config: { text: 'Hello' } }],
      }),
    })) as unknown as { status: number; body: { automation: { id: string } } }

    expect(response.status).toBe(201)
    expect(response.body.automation.id).toBe('automation-new')
    expect(h.transactionCount).toBe(1)
    expect(h.events).toEqual(['automation', 'steps', 'version'])
  })
})
