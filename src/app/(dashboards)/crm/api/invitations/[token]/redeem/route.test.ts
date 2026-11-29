import { describe, expect, it } from 'vitest'
import { POST } from './route'

describe('retired CRM invitation redemption', () => {
  it('directs membership management to Team user management', async () => {
    const response = await POST(new Request('https://app.test/crm/api/invitations/legacy/redeem', { method: 'POST' }), {
      params: Promise.resolve({ token: 'legacy' }),
    })
    expect(response.status).toBe(410)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(await response.json()).toEqual({ error: 'Customer Operations access is managed from Team user management.' })
  })
})
