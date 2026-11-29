import { describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ roleError: null as Error | null }))

vi.mock('@wacrm/lib/auth/account', () => ({
  requireRole: vi.fn(async () => { if (h.roleError) throw h.roleError; return { accountId: 'account-1' } }),
  toErrorResponse: vi.fn(() => Response.json({ error: 'unauthorized' }, { status: 403 })),
}))

import { POST } from './route'

describe('automation test mode API', () => {
  it('matches a sample keyword and previews only the selected condition branch', async () => {
    const response = await POST(new Request('https://example.test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trigger_type: 'keyword_match',
        trigger_config: { keywords: ['pricing'], match_type: 'contains' },
        sample: { channel: 'whatsapp', message_text: 'I need pricing details' },
        steps: [{
          step_type: 'condition',
          step_config: { subject: 'message_content', value: 'pricing' },
          branches: {
            yes: [{ step_type: 'send_message', step_config: { text: 'We can help with {{ message.text }}' } }],
            no: [{ step_type: 'close_conversation', step_config: {} }],
          },
        }],
      }),
    }))
    const payload = await response.json()

    expect(response.status).toBe(200)
    expect(payload).toMatchObject({
      valid: true,
      triggerMatched: true,
      notice: expect.stringContaining('no message'),
      steps: [
        { path: '1', outcome: true },
        { path: '1.yes.1', description: 'Would send: We can help with I need pricing details' },
      ],
    })
  })

  it('passes the sample prior-interaction flag into condition simulation', async () => {
    const response = await POST(new Request('https://example.test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trigger_type: 'keyword_match',
        trigger_config: { keywords: ['hello'], match_type: 'contains' },
        sample: { message_text: 'hello', contact_linked: true, previous_interaction: true },
        steps: [{
          step_type: 'condition',
          step_config: { subject: 'previous_interaction', operand: 'has_previous' },
          branches: {
            yes: [{ step_type: 'close_conversation', step_config: {} }],
            no: [],
          },
        }],
      }),
    }))

    expect((await response.json()).steps).toMatchObject([
      { path: '1', outcome: true },
      { path: '1.yes.1', stepType: 'close_conversation' },
    ])
  })

  it('reports a nonmatching trigger and refuses malformed or unauthorized test requests', async () => {
    const mismatch = await POST(new Request('https://example.test', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trigger_type: 'keyword_match', trigger_config: { keywords: ['pricing'], match_type: 'exact' }, sample: { message_text: 'need pricing' }, steps: [{ step_type: 'close_conversation', step_config: {} }] }),
    }))
    expect((await mismatch.json()).triggerMatched).toBe(false)

    const invalid = await POST(new Request('https://example.test', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trigger_type: 'keyword_match', trigger_config: {}, steps: [] }),
    }))
    expect((await invalid.json()).valid).toBe(false)

    h.roleError = new Error('denied')
    const denied = await POST(new Request('https://example.test', { method: 'POST', body: '{}' }))
    expect(denied.status).toBe(403)
    h.roleError = null
  })
})
