import { isWithinBusinessHours, isWithinTimeWindow } from './time-of-day'

export interface SimulationStep {
  id?: string
  step_type: string
  step_config: Record<string, unknown>
  branches?: { yes?: SimulationStep[]; no?: SimulationStep[] }
}

export interface AutomationSimulationSample {
  messageText: string
  contactLinked: boolean
  previousInteraction?: boolean
  contactFields: Record<string, string>
  tags: string[]
  at: Date
}

export interface SimulatedStep {
  path: string
  stepType: string
  description: string
  outcome?: boolean
}

const MAX_SIMULATED_STEPS = 200
const MAX_DEPTH = 12

function interpolate(text: string, sample: AutomationSimulationSample) {
  return text.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_match, key: string) => {
    const [namespace, property] = key.split('.')
    if (namespace === 'message' && property === 'text') return sample.messageText
    if (namespace === 'contact' && property) return sample.contactFields[property] ?? ''
    if (namespace === 'vars' && property === 'contact_linked') return String(sample.contactLinked)
    return ''
  })
}

function conditionMatches(config: Record<string, unknown>, sample: AutomationSimulationSample) {
  switch (config.subject) {
    case 'message_content':
      return sample.messageText.toLocaleLowerCase().includes(String(config.value ?? '').trim().toLocaleLowerCase())
    case 'contact_field':
      return sample.contactFields[String(config.operand ?? '')] === String(config.value ?? '')
    case 'tag_presence':
      return sample.tags.includes(String(config.operand ?? ''))
    case 'time_of_day':
      return isWithinTimeWindow(String(config.operand ?? ''), sample.at, typeof config.timezone === 'string' ? config.timezone : undefined)
    case 'business_hours':
      return isWithinBusinessHours(String(config.operand ?? ''), sample.at, typeof config.timezone === 'string' ? config.timezone : undefined, config.days_of_week)
    case 'previous_interaction': {
      const hasPrevious = sample.contactLinked && sample.previousInteraction === true
      return config.operand === 'has_previous' ? hasPrevious : config.operand === 'first' ? !hasPrevious : false
    }
    default:
      return false
  }
}

function describeStep(step: SimulationStep, sample: AutomationSimulationSample): string {
  const config = step.step_config ?? {}
  switch (step.step_type) {
    case 'send_message': return `Would send: ${interpolate(String(config.text ?? ''), sample)}`
    case 'add_internal_note': return `Would add internal note: ${interpolate(String(config.text ?? ''), sample)}`
    case 'send_internal_notification': return `Would notify ${String(config.user_id ?? 'the selected team member')}: ${interpolate(String(config.title ?? ''), sample)}`
    case 'schedule_follow_up': return `Would schedule follow-up “${interpolate(String(config.title ?? ''), sample)}” in ${String(config.amount ?? '')} ${String(config.unit ?? '')}.`
    case 'send_buttons': return 'Would send interactive buttons (not sent in test mode).'
    case 'send_list': return 'Would send an interactive list (not sent in test mode).'
    case 'send_template': return `Would send template: ${String(config.template_name ?? '')}`
    case 'social_comment_reply': return `Would post a ${config.visibility === 'private' ? 'private' : 'public'} comment reply: ${interpolate(String(config.text ?? ''), sample)}`
    case 'social_mention_reply': return `Would reply to the Instagram mention: ${interpolate(String(config.text ?? ''), sample)}`
    case 'add_tag': return `Would add tag ${String(config.tag_id ?? '')}.`
    case 'remove_tag': return `Would remove tag ${String(config.tag_id ?? '')}.`
    case 'assign_conversation': return `Would assign the conversation (${String(config.mode ?? 'round_robin')} mode).`
    case 'update_contact_field': return `Would update ${String(config.field ?? 'contact field')} to “${interpolate(String(config.value ?? ''), sample)}”.`
    case 'create_deal': return `Would create lead: ${interpolate(String(config.title ?? ''), sample)}`
    case 'update_deal_stage': return `Would move the matching open deal to stage ${String(config.stage_id ?? '')}.`
    case 'wait': return `Would wait ${String(config.amount ?? '')} ${String(config.unit ?? '')}, then continue.`
    case 'send_webhook': return 'Would call the configured webhook; no request is sent in test mode.'
    case 'close_conversation': return 'Would close the conversation.'
    default: return 'This step would run; no changes are made in test mode.'
  }
}

export function simulateAutomationSteps(
  steps: SimulationStep[],
  sample: AutomationSimulationSample,
): SimulatedStep[] {
  const result: SimulatedStep[] = []
  let visited = 0

  function walk(nodes: SimulationStep[], prefix: string, depth: number) {
    if (depth > MAX_DEPTH) throw new Error('Automation nesting exceeds the test limit.')
    nodes.forEach((step, index) => {
      visited += 1
      if (visited > MAX_SIMULATED_STEPS) throw new Error('Automation has too many steps to test at once.')
      const path = prefix ? `${prefix}.${index + 1}` : String(index + 1)
      if (step.step_type === 'condition') {
        const outcome = conditionMatches(step.step_config ?? {}, sample)
        result.push({ path, stepType: step.step_type, description: `Condition is ${outcome ? 'true' : 'false'}; would follow the ${outcome ? 'Yes' : 'No'} branch.`, outcome })
        walk(step.branches?.[outcome ? 'yes' : 'no'] ?? [], `${path}.${outcome ? 'yes' : 'no'}`, depth + 1)
      } else {
        result.push({ path, stepType: step.step_type, description: describeStep(step, sample) })
      }
    })
  }

  walk(steps, '', 0)
  return result
}
