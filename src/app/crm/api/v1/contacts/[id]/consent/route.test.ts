import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  contact: { id: 'contact-1' } as { id: string } | null,
  createCount: 1,
  consent: null as null | Record<string, unknown>,
  createArgs: null as unknown,
}))

vi.mock('@wacrm/lib/auth/api-context', () => ({
  requireApiKey: vi.fn(async () => ({ accountId: 'account-1', keyId: 'key-1' })),
}))
vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmContacts: { findFirst: vi.fn(async () => h.contact) },
    wacrmMarketingConsent: {
      createMany: vi.fn(async (args: unknown) => { h.createArgs = args; return { count: h.createCount } }),
      findFirst: vi.fn(async () => h.consent),
    },
  },
}))

import { POST } from './route'

const params = Promise.resolve({ id: '11111111-1111-4111-8111-111111111111' })
const makeRequest = (payload: unknown) => new Request('https://crm.test/api/v1/contacts/contact-1/consent', {
  method: 'POST',
  headers: { authorization: 'Bearer wacrm_live_test', 'content-type': 'application/json' },
  body: JSON.stringify(payload),
})

describe('public API marketing consent capture', () => {
  beforeEach(() => {
    h.contact = { id: 'contact-1' }
    h.createCount = 1
    h.consent = {
      id: 'consent-1', contactId: '11111111-1111-4111-8111-111111111111', channel: 'whatsapp',
      status: 'granted', source: 'website checkbox', evidenceRef: 'submission-42', occurredAt: new Date(), createdAt: new Date(),
    }
    h.createArgs = null
  })

  it('appends an account-scoped consent event with retry protection', async () => {
    const response = await POST(makeRequest({
      channel: 'whatsapp', status: 'granted', source: 'website checkbox',
      evidence_ref: 'submission-42', idempotency_key: 'submission-42',
    }), { params })

    expect(response.status).toBe(201)
    expect(h.createArgs).toMatchObject({ data: [{
      accountId: 'account-1', contactId: '11111111-1111-4111-8111-111111111111',
      channel: 'whatsapp', purpose: 'marketing', status: 'granted',
      source: 'api_key:key-1:website checkbox', evidenceRef: 'submission-42',
      idempotencyKey: 'submission-42', capturedBy: null,
    }], skipDuplicates: true })
  })

  it('returns the prior event for an idempotent retry', async () => {
    h.createCount = 0
    const response = await POST(makeRequest({
      channel: 'whatsapp', status: 'granted', source: 'website checkbox', idempotency_key: 'submission-42',
    }), { params })

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ data: { duplicate: true, record: { id: 'consent-1' } } })
  })

  it('does not reveal an existing event when a key is reused for another contact', async () => {
    h.createCount = 0
    h.consent = { id: 'other-event', contactId: '22222222-2222-4222-8222-222222222222' }
    const response = await POST(makeRequest({
      channel: 'whatsapp', status: 'granted', source: 'website checkbox', idempotency_key: 'submission-42',
    }), { params })

    expect(response.status).toBe(409)
  })

  it('rejects missing idempotency, invalid status, and contacts outside the account', async () => {
    const missingKey = await POST(makeRequest({ channel: 'whatsapp', status: 'granted', source: 'website' }), { params })
    expect(missingKey.status).toBe(400)
    const invalidStatus = await POST(makeRequest({ channel: 'whatsapp', status: 'pending', source: 'website', idempotency_key: 'x' }), { params })
    expect(invalidStatus.status).toBe(400)
    h.contact = null
    const missingContact = await POST(makeRequest({ channel: 'whatsapp', status: 'granted', source: 'website', idempotency_key: 'submission-43' }), { params })
    expect(missingContact.status).toBe(404)
  })

  it('rejects malformed and oversized request bodies', async () => {
    const malformed = await POST(new Request('https://crm.test', {
      method: 'POST', headers: { authorization: 'Bearer wacrm_live_test' }, body: '{',
    }), { params })
    expect(malformed.status).toBe(400)
    const oversized = await POST(new Request('https://crm.test', {
      method: 'POST', headers: { authorization: 'Bearer wacrm_live_test' }, body: 'x'.repeat(9000),
    }), { params })
    expect(oversized.status).toBe(413)
  })
})
