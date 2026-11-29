import { NextResponse } from 'next/server'
import { requireRole, toErrorResponse } from '@wacrm/lib/auth/account'
import { triggerMatches, type AutomationContext } from '@wacrm/lib/automations/engine'
import { simulateAutomationSteps, type AutomationSimulationSample, type SimulationStep } from '@wacrm/lib/automations/simulation'
import { validateStepsForActivation, validateTriggerForActivation } from '@wacrm/lib/automations/validate'
import type { AutomationChannel, AutomationTriggerType } from '@wacrm/types'

const TRIGGERS: AutomationTriggerType[] = [
  'new_message_received', 'first_inbound_message', 'keyword_match', 'new_contact_created',
  'deal_created', 'deal_stage_changed', 'conversation_assigned', 'tag_added', 'time_based',
  'interactive_reply', 'social_comment_received', 'social_mention_received',
]
const CHANNELS: AutomationChannel[] = ['whatsapp', 'instagram', 'messenger']
const TEST_ID = 'simulation-record'

function hasBoundedStepTree(value: unknown) {
  let count = 0
  function walk(nodes: unknown, depth: number): boolean {
    if (!Array.isArray(nodes) || depth > 12) return false
    for (const node of nodes) {
      count += 1
      if (count > 200 || !node || typeof node !== 'object' || Array.isArray(node)) return false
      const step = node as Record<string, unknown>
      if (typeof step.step_type !== 'string' || !step.step_config || typeof step.step_config !== 'object' || Array.isArray(step.step_config)) return false
      if (step.branches !== undefined) {
        if (!step.branches || typeof step.branches !== 'object' || Array.isArray(step.branches)) return false
        const branches = step.branches as Record<string, unknown>
        if ((branches.yes !== undefined && !walk(branches.yes, depth + 1)) || (branches.no !== undefined && !walk(branches.no, depth + 1))) return false
      }
    }
    return true
  }
  return walk(value, 0)
}

function safeRecord(value: unknown, maxEntries = 20): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(Object.entries(value)
    .slice(0, maxEntries)
    .filter(([key, entry]) => /^[\w.-]{1,80}$/.test(key) && typeof entry === 'string')
    .map(([key, entry]) => [key, (entry as string).slice(0, 256)]))
}

function makeTriggerContext(type: AutomationTriggerType, config: Record<string, unknown>, sample: Record<string, unknown>): AutomationContext {
  const configuredChannels = Array.isArray(config.channels) ? config.channels.filter((channel): channel is AutomationChannel => CHANNELS.includes(channel as AutomationChannel)) : []
  const defaultChannel = type === 'social_mention_received'
    ? 'instagram'
    : type === 'social_comment_received'
      ? configuredChannels[0] ?? 'instagram'
      : configuredChannels[0] ?? 'whatsapp'
  const channel = CHANNELS.includes(sample.channel as AutomationChannel) ? sample.channel as AutomationChannel : defaultChannel
  const messageText = typeof sample.message_text === 'string' ? sample.message_text.slice(0, 4000) : ''
  const contactLinked = sample.contact_linked === true
  const context: AutomationContext = {
    channel,
    message_text: messageText,
    vars: { contact_linked: contactLinked },
  }

  if (type === 'tag_added') context.tag_id = typeof config.tag_id === 'string' ? config.tag_id : undefined
  if (type === 'interactive_reply') {
    const replyIds = Array.isArray(config.reply_ids) ? config.reply_ids : []
    context.interactive_reply_id = typeof sample.interactive_reply_id === 'string'
      ? sample.interactive_reply_id.slice(0, 200)
      : typeof replyIds[0] === 'string' ? replyIds[0] : undefined
  }
  if (type === 'deal_created' || type === 'deal_stage_changed') {
    context.deal_id = TEST_ID
    context.deal_pipeline_id = typeof config.pipeline_id === 'string' ? config.pipeline_id : 'simulation-pipeline'
    context.deal_stage_id = typeof config.stage_id === 'string' ? config.stage_id : 'simulation-stage'
    if (type === 'deal_stage_changed') context.deal_previous_stage_id = 'simulation-previous-stage'
  }
  if (type === 'social_comment_received') {
    context.social_comment_created = true
    context.social_comment_id = TEST_ID
    context.social_comment_connection_id = typeof config.connection_id === 'string' ? config.connection_id : 'simulation-connection'
    context.social_comment_media_id = typeof config.media_id === 'string' ? config.media_id : 'simulation-media'
    context.social_comment_author_id = TEST_ID
  }
  if (type === 'social_mention_received') {
    context.social_mention_key = TEST_ID
    context.social_mention_id = TEST_ID
    context.social_mention_type = sample.mention_type === 'caption' ? 'caption' : 'comment'
    context.social_mention_connection_id = typeof config.connection_id === 'string' ? config.connection_id : 'simulation-connection'
    context.social_mention_media_id = typeof config.media_id === 'string' ? config.media_id : 'simulation-media'
    context.social_mention_external_id = TEST_ID
    context.social_mention_author_id = TEST_ID
  }
  return context
}

export async function POST(request: Request) {
  try {
    await requireRole('agent')
    const body = await request.json().catch(() => null)
    if (!body || !TRIGGERS.includes(body.trigger_type)) {
      return NextResponse.json({ error: 'Choose a valid automation trigger.' }, { status: 400 })
    }
    if (!body.trigger_config || typeof body.trigger_config !== 'object' || Array.isArray(body.trigger_config) || !hasBoundedStepTree(body.steps)) {
      return NextResponse.json({ error: 'Automation test configuration is invalid.' }, { status: 400 })
    }
    if (JSON.stringify(body).length > 100_000) return NextResponse.json({ error: 'The automation test request is too large.' }, { status: 413 })

    const triggerType = body.trigger_type as AutomationTriggerType
    const triggerConfig = body.trigger_config as Record<string, unknown>
    const steps = body.steps as SimulationStep[]
    const channels = Array.isArray(triggerConfig.channels) ? triggerConfig.channels as string[] : undefined
    const issues = [
      ...validateTriggerForActivation(triggerType, triggerConfig),
      ...validateStepsForActivation(steps, channels ?? (triggerType === 'social_comment_received' ? ['instagram', 'messenger'] : triggerType === 'social_mention_received' ? ['instagram'] : ['whatsapp']), triggerType),
    ]
    const sampleValue = body.sample && typeof body.sample === 'object' && !Array.isArray(body.sample) ? body.sample as Record<string, unknown> : {}
    const sample: AutomationSimulationSample = {
      messageText: typeof sampleValue.message_text === 'string' ? sampleValue.message_text.slice(0, 4000) : '',
      contactLinked: sampleValue.contact_linked === true,
      previousInteraction: sampleValue.previous_interaction === true,
      contactFields: safeRecord(sampleValue.contact_fields),
      tags: Array.isArray(sampleValue.tags) ? sampleValue.tags.filter((tag): tag is string => typeof tag === 'string').slice(0, 50) : [],
      at: typeof sampleValue.at === 'string' && Number.isFinite(Date.parse(sampleValue.at)) ? new Date(sampleValue.at) : new Date(),
    }
    if (issues.length) return NextResponse.json({ valid: false, issues, triggerMatched: false, steps: [] })

    const context = makeTriggerContext(triggerType, triggerConfig, sampleValue)
    const triggerMatched = triggerMatches({ trigger_type: triggerType, trigger_config: triggerConfig }, context)
    const simulatedSteps = triggerMatched ? simulateAutomationSteps(steps, sample) : []
    return NextResponse.json({
      valid: true,
      triggerMatched,
      simulatedAt: new Date().toISOString(),
      steps: simulatedSteps,
      notice: 'Test mode only: no message, webhook, assignment, contact, deal, or tag changes were performed.',
    }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    return toErrorResponse(error)
  }
}
