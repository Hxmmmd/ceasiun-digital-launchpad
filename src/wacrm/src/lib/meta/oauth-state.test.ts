import { describe, expect, it } from 'vitest'
import { createMetaOAuthState, verifyMetaOAuthState } from './oauth-state'

const input = {
  channel: 'instagram' as const,
  accountId: 'workspace-123',
  userId: 'team-user-456',
}
const secret = 'test-only-signing-secret'
const now = 1_800_000_000_000

describe('Meta OAuth state', () => {
  it('signs an account and user bound state with a short expiry', () => {
    const state = createMetaOAuthState(input, secret, now)
    expect(verifyMetaOAuthState(state, secret, now + 1000)).toMatchObject(input)
    expect(verifyMetaOAuthState(state, secret, now + 10 * 60 * 1000 + 1)).toBeNull()
  })

  it('rejects tampering, a different signing secret and future timestamps', () => {
    const state = createMetaOAuthState(input, secret, now)
    const [encoded, signature] = state.split('.')
    const changedPayload = `${encoded[0] === 'a' ? 'b' : 'a'}${encoded.slice(1)}.${signature}`
    expect(verifyMetaOAuthState(changedPayload, secret, now)).toBeNull()
    expect(verifyMetaOAuthState(state, 'another-secret', now)).toBeNull()
    expect(verifyMetaOAuthState(state, secret, now - 61_000)).toBeNull()
  })

  it('does not allow WhatsApp to enter the social OAuth flow', () => {
    expect(() => createMetaOAuthState({ ...input, channel: 'whatsapp' as never }, secret, now)).toThrow(
      /Unsupported Meta OAuth channel/,
    )
  })
})
