import { describe, expect, it } from 'vitest'
import { CHANNEL_CAPABILITIES, getChannelCapabilities } from './capabilities'

describe('channel capability declarations', () => {
  it('declares exactly the supported Meta CRM channels', () => {
    expect(Object.keys(CHANNEL_CAPABILITIES).sort()).toEqual([
      'instagram',
      'messenger',
      'whatsapp',
    ])
  })

  it('does not imply unrestricted outbound campaigns for social channels', () => {
    expect(getChannelCapabilities('instagram').outboundPolicy).toBe('user-initiated')
    expect(getChannelCapabilities('messenger').outboundPolicy).toBe('opt-in-only')
    expect(getChannelCapabilities('whatsapp').outboundPolicy).toBe('session-and-template')
  })

  it('exposes only the implemented WhatsApp campaign path', () => {
    expect(getChannelCapabilities('whatsapp').supportsCampaigns).toBe(true)
    expect(getChannelCapabilities('instagram').supportsCampaigns).toBe(false)
    expect(getChannelCapabilities('messenger').supportsCampaigns).toBe(false)
  })

  it('keeps comment support channel-specific', () => {
    expect(getChannelCapabilities('whatsapp').supportsComments).toBe(false)
    expect(getChannelCapabilities('instagram').supportsComments).toBe(true)
    expect(getChannelCapabilities('messenger').supportsPrivateReplies).toBe(true)
  })
})
