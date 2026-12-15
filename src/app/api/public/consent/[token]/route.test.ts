import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  contactExists: true,
  consent: null as Record<string, unknown> | null,
  createCount: 1,
  createMany: vi.fn(async (args: { data: Array<Record<string, unknown>> }) => {
    h.consent = args.data[0]
    return { count: h.createCount }
  }),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmContacts: { findFirst: vi.fn(async () => h.contactExists ? { id: '123e4567-e89b-42d3-a456-426614174001' } : null) },
    wacrmMarketingConsent: {
      createMany: h.createMany,
      findFirst: vi.fn(async () => h.consent ? { contactId: h.consent.contactId, status: h.consent.status } : null),
    },
  },
}))

import { POST } from './route'
import { createCustomerConsentLink } from '@wacrm/lib/marketing/consent-link'

const accountId = '123e4567-e89b-42d3-a456-426614174000'
const contactId = '123e4567-e89b-42d3-a456-426614174001'

describe('POST /api/public/consent/[token]', () => {
  beforeEach(() => {
    h.contactExists = true
    h.consent = null
    h.createCount = 1
    h.createMany.mockClear()
    process.env.BETTER_AUTH_SECRET = 'unit-test-customer-consent-secret-with-32-plus-chars'
  })

  function token(status: 'granted' | 'revoked' = 'granted') {
    return createCustomerConsentLink({ accountId, contactId, channel: 'instagram', status }).token
  }

  function request(confirmed: unknown) {
    return new Request('https://crm.test/api', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ confirmed }) })
  }

  it('records only the consent action explicitly confirmed by the customer', async () => {
    const signedToken = token('granted')
    const response = await POST(request(true), { params: Promise.resolve({ token: signedToken }) })
    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ status: 'granted', duplicate: false })
    expect(h.createMany).toHaveBeenCalledWith(expect.objectContaining({
      skipDuplicates: true,
      data: [expect.objectContaining({
        accountId,
        contactId,
        channel: 'instagram',
        purpose: 'marketing',
        status: 'granted',
        source: 'customer_public_form',
        capturedBy: null,
      })],
    }))
  })

  it('requires confirmation, rejects invalid links, and returns 404 for missing contacts', async () => {
    expect((await POST(request(false), { params: Promise.resolve({ token: token() }) })).status).toBe(400)
    expect(h.createMany).not.toHaveBeenCalled()
    expect((await POST(request(true), { params: Promise.resolve({ token: 'invalid' }) })).status).toBe(404)
    h.contactExists = false
    expect((await POST(request(true), { params: Promise.resolve({ token: token('revoked') }) })).status).toBe(404)
  })

  it('rejects malformed and oversized public requests', async () => {
    expect((await POST(new Request('https://crm.test/api', { method: 'POST', body: '{' }), { params: Promise.resolve({ token: token() }) })).status).toBe(400)
    expect((await POST(new Request('https://crm.test/api', { method: 'POST', body: 'x'.repeat(2049) }), { params: Promise.resolve({ token: token() }) })).status).toBe(413)
  })

  it('returns the existing result on a duplicate submission', async () => {
    const signedToken = token('revoked')
    const response = await POST(request(true), { params: Promise.resolve({ token: signedToken }) })
    expect(response.status).toBe(201)
    h.createCount = 0
    const duplicate = await POST(request(true), { params: Promise.resolve({ token: signedToken }) })
    expect(duplicate.status).toBe(200)
    expect(await duplicate.json()).toEqual({ status: 'revoked', duplicate: true })
  })
})
