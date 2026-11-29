import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  created: [] as Array<Record<string, unknown>>,
  stepRows: [] as Array<Record<string, unknown>>,
  maxVersion: 0,
  latest: null as Record<string, unknown> | null,
  lock: vi.fn(async () => []),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: vi.fn(async (callback: (tx: unknown) => Promise<unknown>) => callback({
      $queryRaw: h.lock,
      wacrmAutomations: {
        findFirst: vi.fn(async () => ({
          id: 'automation-1', name: 'Welcome', description: null,
          triggerType: 'keyword_match', triggerConfig: { keywords: ['hello'] }, isActive: false,
        })),
      },
      wacrmAutomationSteps: { findMany: vi.fn(async () => h.stepRows) },
      wacrmAutomationVersions: {
        findFirst: vi.fn(async () => h.latest),
        aggregate: vi.fn(async () => ({ _max: { versionNumber: h.maxVersion || null } })),
        create: vi.fn(async (args: Record<string, unknown>) => {
          h.created.push(args)
          return { id: 'version-1', versionNumber: h.maxVersion + 1, changeType: 'save', createdAt: new Date('2026-11-22T12:00:00Z') }
        }),
      },
    })),
  },
}))

import { captureAutomationVersion } from './versions'

describe('captureAutomationVersion', () => {
  beforeEach(() => {
    h.created = []
    h.maxVersion = 2
    h.latest = null
    h.stepRows = [
      { id: 'condition-1', parentStepId: null, branch: null, stepType: 'condition', stepConfig: { subject: 'message_content' }, position: 0 },
      { id: 'yes-1', parentStepId: 'condition-1', branch: 'yes', stepType: 'send_message', stepConfig: { text: 'Hi' }, position: 0 },
      { id: 'no-1', parentStepId: 'condition-1', branch: 'no', stepType: 'close_conversation', stepConfig: {}, position: 0 },
    ]
  })

  it('captures a nested immutable snapshot with account, actor, and monotonic version number', async () => {
    const version = await captureAutomationVersion({
      accountId: 'account-1', automationId: 'automation-1', actorUserId: 'agent-1', changeType: 'save',
    })
    const args = h.created[0]
    const data = args.data as Record<string, unknown>
    const snapshot = data.snapshot as Record<string, unknown>
    const steps = snapshot.steps as Array<Record<string, unknown>>

    expect(version.versionNumber).toBe(3)
    expect(data).toMatchObject({ accountId: 'account-1', automationId: 'automation-1', actorUserId: 'agent-1', versionNumber: 3 })
    expect(steps[0].branches).toEqual({
      yes: [{ id: 'yes-1', step_type: 'send_message', step_config: { text: 'Hi' }, branches: { yes: [], no: [] } }],
      no: [{ id: 'no-1', step_type: 'close_conversation', step_config: {}, branches: { yes: [], no: [] } }],
    })
    expect(h.lock).toHaveBeenCalledOnce()
  })

  it('keeps snapshots account-scoped before generating a version', async () => {
    await captureAutomationVersion({
      accountId: 'account-1', automationId: 'automation-1', actorUserId: 'agent-1', changeType: 'initial',
    })
    expect(h.created[0].data).toMatchObject({ accountId: 'account-1', changeType: 'initial' })
  })

  it('does not create a duplicate version for an unchanged automation', async () => {
    h.latest = {
      id: 'version-current', versionNumber: 2, changeType: 'save',
      createdAt: new Date('2026-11-22T11:00:00Z'),
      snapshot: {
        name: 'Welcome', description: null, trigger_type: 'keyword_match',
        trigger_config: { keywords: ['hello'] }, is_active: false,
        steps: [
          { id: 'condition-1', step_type: 'condition', step_config: { subject: 'message_content' }, branches: {
            yes: [{ id: 'yes-1', step_type: 'send_message', step_config: { text: 'Hi' }, branches: { yes: [], no: [] } }],
            no: [{ id: 'no-1', step_type: 'close_conversation', step_config: {}, branches: { yes: [], no: [] } }],
          } },
        ],
      },
    }

    const result = await captureAutomationVersion({
      accountId: 'account-1', automationId: 'automation-1', actorUserId: 'agent-1', changeType: 'save',
    })

    expect(result).toMatchObject({ id: 'version-current', versionNumber: 2 })
    expect(h.created).toHaveLength(0)
  })
})
