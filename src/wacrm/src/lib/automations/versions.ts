import { isDeepStrictEqual } from 'node:util'
import { prisma } from '@/lib/prisma'
import type { Prisma } from '../../../../../generated/prisma/client'

interface VersionNode {
  id: string
  step_type: string
  step_config: Record<string, unknown>
  branches: { yes: VersionNode[]; no: VersionNode[] }
}

function buildVersionTree(rows: Array<{
  id: string
  parentStepId: string | null
  branch: string | null
  stepType: string
  stepConfig: Prisma.JsonValue
  position: number
}>): VersionNode[] {
  const nodes = new Map<string, VersionNode>()
  for (const row of rows) {
    nodes.set(row.id, {
      id: row.id,
      step_type: row.stepType,
      step_config: (row.stepConfig ?? {}) as Record<string, unknown>,
      branches: { yes: [], no: [] },
    })
  }
  const roots: VersionNode[] = []
  for (const row of rows) {
    const node = nodes.get(row.id)!
    const parent = row.parentStepId ? nodes.get(row.parentStepId) : null
    if (!parent) {
      roots.push(node)
    } else {
      parent.branches[row.branch === 'no' ? 'no' : 'yes'].push(node)
    }
  }
  return roots
}

export async function captureAutomationVersion(input: {
  accountId: string
  automationId: string
  actorUserId: string
  changeType: 'initial' | 'save'
}) {
  return prisma.$transaction((tx) => captureAutomationVersionInTransaction(tx, input))
}

export async function captureAutomationVersionInTransaction(
  tx: Prisma.TransactionClient,
  input: {
    accountId: string
    automationId: string
    actorUserId: string
    changeType: 'initial' | 'save'
  },
) {
    const lockKey = `${input.accountId}:${input.automationId}`
    await tx.$queryRaw`SELECT 1::int AS locked FROM (SELECT pg_advisory_xact_lock(hashtextextended(${lockKey}, 0))) AS advisory_lock`

    const automation = await tx.wacrmAutomations.findFirst({
      where: { id: input.automationId, accountId: input.accountId },
      select: { id: true, name: true, description: true, triggerType: true, triggerConfig: true, isActive: true },
    })
    if (!automation) throw new Error('Automation was not found in this account.')

    const stepRows = await tx.wacrmAutomationSteps.findMany({
      where: { automationId: automation.id },
      orderBy: [{ parentStepId: 'asc' }, { position: 'asc' }, { id: 'asc' }],
      select: { id: true, parentStepId: true, branch: true, stepType: true, stepConfig: true, position: true },
    })
    const snapshot = {
      name: automation.name,
      description: automation.description,
      trigger_type: automation.triggerType,
      trigger_config: automation.triggerConfig,
      is_active: automation.isActive,
      steps: buildVersionTree(stepRows),
    }
    const latest = await tx.wacrmAutomationVersions.findFirst({
      where: { accountId: input.accountId, automationId: input.automationId },
      orderBy: { versionNumber: 'desc' },
      select: { id: true, versionNumber: true, changeType: true, createdAt: true, snapshot: true },
    })
    if (latest && isDeepStrictEqual(latest.snapshot, snapshot)) {
      return {
        id: latest.id,
        versionNumber: latest.versionNumber,
        changeType: latest.changeType,
        createdAt: latest.createdAt,
      }
    }
    const aggregate = await tx.wacrmAutomationVersions.aggregate({
      where: { accountId: input.accountId, automationId: input.automationId },
      _max: { versionNumber: true },
    })
    const versionNumber = (aggregate._max.versionNumber ?? 0) + 1
    const snapshotJson = JSON.parse(JSON.stringify(snapshot)) as Prisma.InputJsonValue
    return tx.wacrmAutomationVersions.create({
      data: {
        automationId: automation.id,
        accountId: input.accountId,
        actorUserId: input.actorUserId,
        versionNumber,
        changeType: latest ? input.changeType : 'initial',
        snapshot: snapshotJson,
      },
      select: { id: true, versionNumber: true, changeType: true, createdAt: true },
    })
}
