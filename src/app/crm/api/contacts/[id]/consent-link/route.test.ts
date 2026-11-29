import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ accountId: '123e4567-e89b-42d3-a456-426614174000', contactExists: true, where: null as unknown }))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: h.accountId })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'internal' }, { status: 500 })),
}))
vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmContacts: {
      findFirst: vi.fn(async (args: { where: unknown }) => {
        h.where = args.where
        return h.contactExists ? { id: '123e4567-e89b-42d3-a456-426614174001' } : null
      }),
    },
  },
}))

import { POST } from './route'
import { verifyCustomerConsentLink } from '@wacrm/lib/marketing/consent-link'

const contactId = '123e4567-e89b-42d3-a456-426614174001'

describe('POST /api/contacts/[id]/consent-link', () => {
  beforeEach(() => {
    h.accountId = '123e4567-e89b-42d3-a456-426614174000'
    h.contactExists = true
    h.where = null
    process.env.BETTER_AUTH_SECRET = 'unit-test-customer-consent-secret-with-32-plus-chars'
  })

  it('creates a short-lived customer link for a contact in the active account', async () => {
    const response = await POST(new Request('https://crm.test/api', { method: 'POST', body: JSON.stringify({ channel: 'whatsapp', status: 'granted' }) }), { params: Promise.resolve({ id: contactId }) })
    expect(response.status).toBe(200)
    expect(h.where).toEqual({ id: contactId, accountId: h.accountId })
    const { path } = await response.json()
    expect(path).toMatch(/^\/consent\//)
    const payload = verifyCustomerConsentLink(path.split('/').pop()!)
    expect(payload).toMatchObject({ accountId: h.accountId, contactId, channel: 'whatsapp', status: 'granted' })
  })

  it('rejects unsupported choices and contacts outside the active account', async () => {
    const invalidChoice = await POST(new Request('https://crm.test/api', { method: 'POST', body: JSON.stringify({ channel: 'email', status: 'granted' }) }), { params: Promise.resolve({ id: contactId }) })
    expect(invalidChoice.status).toBe(400)
    h.contactExists = false
    const missing = await POST(new Request('https://crm.test/api', { method: 'POST', body: JSON.stringify({ channel: 'whatsapp', status: 'revoked' }) }), { params: Promise.resolve({ id: contactId }) })
    expect(missing.status).toBe(404)
  })
})
