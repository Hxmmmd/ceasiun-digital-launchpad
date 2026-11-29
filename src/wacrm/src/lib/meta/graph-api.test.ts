import { describe, expect, it } from 'vitest'
import { getMetaGraphApiVersion, metaGraphApiBase } from './graph-api'

describe('Meta Graph API configuration', () => {
  it('defaults to the current configured platform version', () => {
    expect(getMetaGraphApiVersion('')).toBe('v27.0')
    expect(metaGraphApiBase()).toBe('https://graph.facebook.com/v27.0')
  })

  it('allows a valid deployment override for a staged rollout', () => {
    expect(getMetaGraphApiVersion(' v26.0 ')).toBe('v26.0')
    expect(metaGraphApiBase('graph.instagram.com', 'v27.0')).toBe(
      'https://graph.instagram.com/v27.0',
    )
  })

  it('rejects malformed versions and unapproved hosts', () => {
    expect(() => getMetaGraphApiVersion('27.0')).toThrow(/META_GRAPH_API_VERSION/)
    expect(() => metaGraphApiBase('example.com')).toThrow(/Unsupported Meta Graph API host/)
  })
})
