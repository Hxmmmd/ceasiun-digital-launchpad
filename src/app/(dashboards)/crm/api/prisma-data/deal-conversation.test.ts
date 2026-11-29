import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({ findFirst: vi.fn() }))
vi.mock('@/lib/prisma', () => ({ prisma: { wacrmConversations: { findFirst: h.findFirst } } }))

import { assertDealConversationReferences, type WacrmDataIdentity } from '@/lib/wacrm-prisma-data.server'

const identity: WacrmDataIdentity = {
  teamUserId: 'employee-1',
  teamRole: 'Employee',
  accountId: 'account-1',
  accountRole: 'agent',
}

describe('deal conversation reference authorization', () => {
  beforeEach(() => h.findFirst.mockReset())

  it('allows a conversation only when it belongs to the deal contact and account', async () => {
    h.findFirst.mockResolvedValue({ id: 'conversation-1' })
    await expect(assertDealConversationReferences([
      { contactId: 'contact-1', conversationId: 'conversation-1' },
    ], identity)).resolves.toBeUndefined()
    expect(h.findFirst).toHaveBeenCalledWith({
      where: { id: 'conversation-1', accountId: 'account-1', contactId: 'contact-1' },
      select: { id: true },
    })
  })

  it('rejects a conversation from another contact or account', async () => {
    h.findFirst.mockResolvedValue(null)
    await expect(assertDealConversationReferences([
      { contactId: 'contact-1', conversationId: 'foreign-conversation' },
    ], identity)).rejects.toThrow('same account and contact')
  })

  it('rejects a conversation without a selected contact', async () => {
    await expect(assertDealConversationReferences([
      { contactId: null, conversationId: 'conversation-1' },
    ], identity)).rejects.toThrow("belong to the deal's contact")
    expect(h.findFirst).not.toHaveBeenCalled()
  })
})
