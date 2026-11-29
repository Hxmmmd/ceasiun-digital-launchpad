import { afterEach, describe, expect, it, vi } from 'vitest'

const identityMock = vi.hoisted(() => ({ create: vi.fn() }))

vi.mock('@/lib/wacrm-team-identity.server', () => ({
  createWacrmTeamClient: identityMock.create,
  WacrmTeamIdentityError: class WacrmTeamIdentityError extends Error {
    constructor(message: string, readonly status: 401 | 403 | 409 | 503 = 403) { super(message) }
  },
}))

const { getCurrentAccount, requireRole, UnauthorizedError, ForbiddenError } = await import('./account')

afterEach(() => vi.clearAllMocks())

function teamClient(role = 'owner') {
  return {
    supabase: { marker: 'team-prisma-data-client' },
    user: { id: 'team-user', email: 'user@example.com' },
    identity: { teamUserId: 'team-user', teamRole: role, accountRole: role, accountId: 'acct-1', accountName: 'Acme' },
  }
}

describe('getCurrentAccount', () => {
  it('maps the Team identity into CRM account context', async () => {
    const client = teamClient()
    identityMock.create.mockResolvedValue(client)
    await expect(getCurrentAccount()).resolves.toEqual({
      supabase: client.supabase,
      userId: 'team-user',
      accountId: 'acct-1',
      role: 'owner',
      account: { id: 'acct-1', name: 'Acme' },
    })
  })

  it('maps Team authentication failures to CRM errors', async () => {
    identityMock.create.mockRejectedValueOnce(new Error('sentinel'))
    await expect(getCurrentAccount()).rejects.toThrow('sentinel')
    const { WacrmTeamIdentityError } = await import('@/lib/wacrm-team-identity.server')
    identityMock.create.mockRejectedValueOnce(new WacrmTeamIdentityError('Sign in required.', 401))
    await expect(getCurrentAccount()).rejects.toBeInstanceOf(UnauthorizedError)
    identityMock.create.mockRejectedValueOnce(new WacrmTeamIdentityError('Account access required.', 403))
    await expect(getCurrentAccount()).rejects.toBeInstanceOf(ForbiddenError)
  })

  it('enforces minimum account role', async () => {
    identityMock.create.mockResolvedValueOnce(teamClient('viewer'))
    await expect(requireRole('admin')).rejects.toBeInstanceOf(ForbiddenError)
    identityMock.create.mockResolvedValueOnce(teamClient('owner'))
    await expect(requireRole('admin')).resolves.toMatchObject({ accountId: 'acct-1', role: 'owner' })
  })
})
