import { describe, expect, it } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { assertConversationInAccount } from '@wacrm/lib/whatsapp/conversation-scope'

function database(row: Record<string, unknown> | null) {
  const query = {
    select: () => query,
    eq: () => query,
    maybeSingle: async () => ({ data: row, error: null }),
  }
  return { from: () => query } as unknown as SupabaseClient
}

describe('assertConversationInAccount', () => {
  it('allows automation sends on an account conversation without a takeover pause', async () => {
    await expect(assertConversationInAccount(
      database({ id: 'conversation-1', ai_autoreply_disabled: false }),
      'conversation-1',
      'account-1',
    )).resolves.toBeUndefined()
  })

  it('blocks automation sends while the human takeover flag is active', async () => {
    await expect(assertConversationInAccount(
      database({ id: 'conversation-1', ai_autoreply_disabled: true }),
      'conversation-1',
      'account-1',
    )).rejects.toThrow('Automated replies are paused while a teammate has taken over this conversation.')
  })
})
