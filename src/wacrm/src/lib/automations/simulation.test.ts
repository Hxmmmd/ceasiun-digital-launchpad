import { describe, expect, it } from 'vitest'
import { simulateAutomationSteps, type AutomationSimulationSample } from './simulation'

const sample: AutomationSimulationSample = {
  messageText: 'I need help with pricing',
  contactLinked: true,
  contactFields: { company: 'Ceasiun' },
  tags: ['vip'],
  at: new Date('2026-11-22T12:00:00Z'),
}

describe('simulateAutomationSteps', () => {
  it('follows the matching condition branch and interpolates sample message text', () => {
    const result = simulateAutomationSteps([{
      step_type: 'condition',
      step_config: { subject: 'message_content', value: 'pricing' },
      branches: {
        yes: [{ step_type: 'send_message', step_config: { text: 'Thanks for asking about {{ message.text }}' } }],
        no: [{ step_type: 'close_conversation', step_config: {} }],
      },
    }], sample)

    expect(result).toEqual([
      { path: '1', stepType: 'condition', description: 'Condition is true; would follow the Yes branch.', outcome: true },
      { path: '1.yes.1', stepType: 'send_message', description: 'Would send: Thanks for asking about I need help with pricing' },
    ])
  })

  it('uses provided contact fields and tags, and plans side effects without performing them', () => {
    const result = simulateAutomationSteps([
      { step_type: 'condition', step_config: { subject: 'contact_field', operand: 'company', value: 'Ceasiun' }, branches: { yes: [], no: [] } },
      { step_type: 'send_webhook', step_config: { url: 'https://example.test', headers: { authorization: 'secret' } } },
    ], sample)

    expect(result[0].outcome).toBe(true)
    expect(result[1].description).toContain('no request is sent')
    expect(JSON.stringify(result)).not.toContain('secret')
  })

  it('simulates previous interaction only for a linked contact', () => {
    const steps = [{
      step_type: 'condition',
      step_config: { subject: 'previous_interaction', operand: 'has_previous' },
      branches: { yes: [], no: [] },
    }]
    expect(simulateAutomationSteps(steps, { ...sample, previousInteraction: true })[0].outcome).toBe(true)
    expect(simulateAutomationSteps(steps, { ...sample, contactLinked: false, previousInteraction: true })[0].outcome).toBe(false)
    expect(simulateAutomationSteps([{ ...steps[0], step_config: { subject: 'previous_interaction', operand: 'first' } }], sample)[0].outcome).toBe(true)
  })

  it('simulates business hours using the sample event time and selected weekdays', () => {
    const result = simulateAutomationSteps([{
      step_type: 'condition',
      step_config: { subject: 'business_hours', operand: '09:00-17:00', timezone: 'UTC', days_of_week: [1, 2, 3, 4, 5] },
      branches: { yes: [], no: [] },
    }], { ...sample, at: new Date('2026-11-24T10:00:00Z') })
    expect(result[0].outcome).toBe(true)
  })

  it('describes a pipeline move without performing it in test mode', () => {
    const result = simulateAutomationSteps([
      { step_type: 'update_deal_stage', step_config: { pipeline_id: 'pipeline-1', stage_id: 'stage-2' } },
    ], sample)

    expect(result[0].description).toContain('Would move the matching open deal')
  })

  it('rejects automation trees beyond the bounded step count', () => {
    const manySteps = Array.from({ length: 201 }, () => ({ step_type: 'close_conversation', step_config: {} }))
    expect(() => simulateAutomationSteps(manySteps, sample)).toThrow('too many steps')
  })
})
