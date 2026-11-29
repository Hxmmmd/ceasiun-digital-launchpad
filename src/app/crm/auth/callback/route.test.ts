import { describe, expect, it } from 'vitest'
import { GET } from './route'

describe('retired CRM auth callback', () => {
  it('sends legacy email links to Team authentication', async () => {
    const response = await GET(new Request('https://app.test/crm/auth/callback?code=old&next=%2Fcrm%2Fdashboard'))
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('https://app.test/auth?notice=team-auth-required')
  })

  it('does not accept legacy tokens or attacker-controlled redirects', async () => {
    const response = await GET(new Request('https://app.test/crm/auth/callback?token_hash=old&next=https%3A%2F%2Fevil.test'))
    expect(response.headers.get('location')).toBe('https://app.test/auth?notice=team-auth-required')
  })
})
