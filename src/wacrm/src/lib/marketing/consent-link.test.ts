import { beforeEach, describe, expect, it } from 'vitest'
import { createCustomerConsentLink, verifyCustomerConsentLink } from './consent-link'

const accountId = '123e4567-e89b-42d3-a456-426614174000'
const contactId = '123e4567-e89b-42d3-a456-426614174001'

describe('customer consent links', () => {
  beforeEach(() => { process.env.BETTER_AUTH_SECRET = 'unit-test-customer-consent-secret-with-32-plus-chars' })

  it('creates a signed channel/action-specific link that expires after 30 days', () => {
    const now = Date.UTC(2026, 10, 23)
    const { token, payload } = createCustomerConsentLink({ accountId, contactId, channel: 'whatsapp', status: 'granted', now })
    expect(verifyCustomerConsentLink(token, now)).toEqual(payload)
    expect(payload.expiresAt).toBe(Math.floor(now / 1000) + 30 * 24 * 60 * 60)
    expect(payload.nonce).toMatch(/^[0-9a-f]{32}$/)
  })

  it('rejects modified, malformed, expired, and oversized tokens', () => {
    const now = Date.UTC(2026, 10, 23)
    const { token } = createCustomerConsentLink({ accountId, contactId, channel: 'instagram', status: 'revoked', now })
    expect(verifyCustomerConsentLink(`${token}x`, now)).toBeNull()
    expect(verifyCustomerConsentLink('not-a-token', now)).toBeNull()
    expect(verifyCustomerConsentLink(token, now + 31 * 24 * 60 * 60 * 1000)).toBeNull()
    expect(verifyCustomerConsentLink('x'.repeat(2049), now)).toBeNull()
  })

  it('refuses to sign invalid identifiers or unsupported channels', () => {
    expect(() => createCustomerConsentLink({ accountId: 'account', contactId, channel: 'whatsapp', status: 'granted' })).toThrow()
    expect(() => createCustomerConsentLink({ accountId, contactId, channel: 'email' as 'whatsapp', status: 'granted' })).toThrow()
  })
})
