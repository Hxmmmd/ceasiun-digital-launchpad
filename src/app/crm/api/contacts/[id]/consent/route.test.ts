import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ contactExists: true, createArgs: null as unknown, records: [] as unknown[] }))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => ({ accountId: 'account-1', userId: 'agent-1' })),
  toErrorResponse: vi.fn(() => Response.json({ error: 'internal' }, { status: 500 })),
}))

vi.mock('@/lib/prisma', () => ({
  prisma: {
    wacrmContacts: { findFirst: vi.fn(async () => h.contactExists ? { id: 'contact-1' } : null) },
    wacrmMarketingConsent: {
      findMany: vi.fn(async () => h.records),
      create: vi.fn(async (args: unknown) => { h.createArgs = args; return { id: 'consent-1', channel: 'whatsapp', status: 'granted', source: 'website form' } }),
    },
  },
}))

import { GET, POST } from './route'

const params = Promise.resolve({ id: '11111111-1111-4111-8111-111111111111' })

describe('contact marketing consent API', () => {
  beforeEach(() => { h.contactExists = true; h.createArgs = null; h.records = [] })

  it('lists an account-scoped append-only history', async () => {
    h.records = [{ id: 'event-1', channel: 'whatsapp', status: 'revoked' }]
    const response = await GET(new Request('https://crm.test'), { params })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ records: h.records })
  })

  it('records a sourced permission event with authenticated actor and exact contact scope', async () => {
    const response = await POST(new Request('https://crm.test', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: 'whatsapp', status: 'granted', source: 'website form', evidence_ref: 'submission-42' }),
    }), { params })
    expect(response.status).toBe(201)
    expect(h.createArgs).toMatchObject({ data: {
      accountId: 'account-1', contactId: '11111111-1111-4111-8111-111111111111', channel: 'whatsapp',
      status: 'granted', source: 'website form', evidenceRef: 'submission-42', capturedBy: 'agent-1',
    } })
  })

  it('rejects an unsupported channel and rejects contacts outside the workspace', async () => {
    const badChannel = await POST(new Request('https://crm.test', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: 'email', status: 'granted', source: 'website form' }),
    }), { params })
    expect(badChannel.status).toBe(400)
    h.contactExists = false
    const missingContact = await POST(new Request('https://crm.test', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: 'whatsapp', status: 'granted', source: 'website form' }),
    }), { params })
    expect(missingContact.status).toBe(404)
  })
})
