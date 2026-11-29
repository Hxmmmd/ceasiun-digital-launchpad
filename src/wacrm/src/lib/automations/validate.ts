import type { AutomationTriggerType } from '@wacrm/types'
import { validateInteractivePayload } from '@wacrm/lib/whatsapp/interactive'
import { getT } from '@wacrm/lib/i18n/translate'
import { isValidTimeZone } from './time-of-day'

const t = getT('Validation.automations')

// ------------------------------------------------------------
// Pre-flight config validation for automations about to be activated.
//
// Activating a broken automation (e.g. an add_tag step with tag_id="")
// used to succeed silently — every trigger then produced a failed log
// row with a cryptic "add_tag needs contact + tag_id" message, and
// users often didn't notice until reviewing logs. This module lets
// the API refuse activation with a useful 400 response instead.
//
// The rules here mirror the runtime checks in engine.ts's runStep;
// they're the same invariants, enforced one step earlier so failures
// surface at save time.
// ------------------------------------------------------------

export interface ValidationIssue {
  /** Dot-path for the UI to highlight; stable enough to build a table. */
  path: string
  message: string
}

const AUTOMATION_CHANNELS = ['whatsapp', 'instagram', 'messenger'] as const
type AutomationChannelValue = typeof AUTOMATION_CHANNELS[number]
const CHANNEL_FILTER_TRIGGERS = new Set([
  'new_message_received', 'first_inbound_message', 'keyword_match', 'interactive_reply', 'tag_added',
  'social_comment_received',
])

interface StepLike {
  step_type: string
  step_config: Record<string, unknown>
  branches?: { yes?: StepLike[]; no?: StepLike[] }
}

export function validateStepsForActivation(
  steps: StepLike[],
  channels: readonly string[] = ['whatsapp'],
  triggerType?: string,
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  if (!Array.isArray(steps) || steps.length === 0) {
    issues.push({
      path: 'steps',
      message: t('needsStep'),
    })
    return issues
  }
  walk(steps, '', issues, triggerType)
  if (channels.includes('instagram') || channels.includes('messenger')) {
    walkSocialCompatibility(steps, '', issues)
  }
  return issues
}

function walkSocialCompatibility(steps: StepLike[], prefix: string, issues: ValidationIssue[]): void {
  steps.forEach((step, index) => {
    const path = `${prefix}steps[${index}]`
    if (['send_buttons', 'send_list', 'send_template'].includes(step.step_type)) {
      issues.push({
        path: `${path}.step_type`,
        message: 'Interactive and template send steps are currently WhatsApp-only.',
      })
    }
    if (step.step_type === 'condition' && step.branches) {
      if (step.branches.yes) walkSocialCompatibility(step.branches.yes, `${path}.yes.`, issues)
      if (step.branches.no) walkSocialCompatibility(step.branches.no, `${path}.no.`, issues)
    }
  })
}

function walk(steps: StepLike[], prefix: string, issues: ValidationIssue[], triggerType?: string): void {
  steps.forEach((s, i) => {
    const path = `${prefix}steps[${i}]`
    validateOne(s, path, issues, triggerType)
    if (s.step_type === 'condition' && s.branches) {
      if (s.branches.yes) walk(s.branches.yes, `${path}.yes.`, issues, triggerType)
      if (s.branches.no) walk(s.branches.no, `${path}.no.`, issues, triggerType)
    }
  })
}

function validateOne(step: StepLike, path: string, issues: ValidationIssue[], triggerType?: string): void {
  const c = step.step_config ?? {}
  switch (step.step_type) {
    case 'send_message':
      if (!nonEmpty(c.text)) {
        issues.push({ path: `${path}.text`, message: t('messageTextRequired') })
      }
      break
    case 'add_internal_note':
      if (!nonEmpty(c.text)) {
        issues.push({ path: `${path}.text`, message: 'Enter the internal note text.' })
      } else if (String(c.text).length > 2000) {
        issues.push({ path: `${path}.text`, message: 'Internal notes can be up to 2000 characters.' })
      }
      break
    case 'send_internal_notification':
      if (!nonEmpty(c.user_id)) {
        issues.push({ path: `${path}.user_id`, message: 'Choose a notification recipient.' })
      }
      if (!nonEmpty(c.title)) {
        issues.push({ path: `${path}.title`, message: 'Enter the notification title.' })
      } else if (String(c.title).length > 120) {
        issues.push({ path: `${path}.title`, message: 'Notification titles can be up to 120 characters.' })
      }
      if (c.body !== undefined && typeof c.body !== 'string') {
        issues.push({ path: `${path}.body`, message: 'Notification details must be text.' })
      } else if (typeof c.body === 'string' && c.body.length > 1000) {
        issues.push({ path: `${path}.body`, message: 'Notification details can be up to 1000 characters.' })
      }
      break
    case 'schedule_follow_up': {
      if (!nonEmpty(c.title)) {
        issues.push({ path: `${path}.title`, message: 'Enter the follow-up title.' })
      } else if (String(c.title).length > 200) {
        issues.push({ path: `${path}.title`, message: 'Follow-up titles can be up to 200 characters.' })
      }
      if (typeof c.amount !== 'number' || !Number.isInteger(c.amount) || c.amount <= 0) {
        issues.push({ path: `${path}.amount`, message: 'Enter a positive whole-number delay.' })
      }
      if (!['minutes', 'hours', 'days'].includes(String(c.unit))) {
        issues.push({ path: `${path}.unit`, message: 'Choose minutes, hours, or days.' })
      } else if (typeof c.amount === 'number' && c.amount > 0) {
        const multiplier = c.unit === 'minutes' ? 60_000 : c.unit === 'hours' ? 3_600_000 : 86_400_000
        if (c.amount * multiplier > 365 * 24 * 60 * 60 * 1000) {
          issues.push({ path: `${path}.amount`, message: 'Follow-ups can be scheduled up to 365 days ahead.' })
        }
      }
      if (c.assigned_to !== undefined && !nonEmpty(c.assigned_to)) {
        issues.push({ path: `${path}.assigned_to`, message: 'Choose a valid team member.' })
      }
      break
    }
    case 'social_comment_reply':
      if (!nonEmpty(c.text)) {
        issues.push({ path: `${path}.text`, message: 'Enter the comment reply text.' })
      }
      if (c.visibility !== 'public' && c.visibility !== 'private') {
        issues.push({ path: `${path}.visibility`, message: 'Choose a public or private reply.' })
      }
      if (triggerType !== 'social_comment_received') {
        issues.push({ path: `${path}.step_type`, message: 'Comment replies require a social comment trigger.' })
      }
      break
    case 'social_mention_reply':
      if (!nonEmpty(c.text)) {
        issues.push({ path: `${path}.text`, message: 'Enter the Instagram mention reply text.' })
      }
      if (triggerType !== 'social_mention_received') {
        issues.push({ path: `${path}.step_type`, message: 'Instagram mention replies require an Instagram mention trigger.' })
      }
      break
    case 'send_buttons':
    case 'send_list': {
      // The whole step_config IS the interactive payload; validate it
      // against Meta's limits (same check the engine runs before send).
      const result = validateInteractivePayload(c)
      if (!result.ok) {
        issues.push({ path: `${path}.interactive`, message: result.error })
      }
      break
    }
    case 'send_template':
      if (!nonEmpty(c.template_name)) {
        issues.push({ path: `${path}.template_name`, message: t('templateNameRequired') })
      }
      break
    case 'add_tag':
    case 'remove_tag':
      if (!nonEmpty(c.tag_id)) {
        issues.push({ path: `${path}.tag_id`, message: t('tagRequired') })
      }
      break
    case 'assign_conversation':
      if (c.mode === 'specific' && !nonEmpty(c.agent_id)) {
        issues.push({
          path: `${path}.agent_id`,
          message: t('agentRequired'),
        })
      }
      break
    case 'update_contact_field':
      if (!nonEmpty(c.field)) {
        issues.push({ path: `${path}.field`, message: t('fieldNameRequired') })
      }
      if (c.value === undefined || c.value === null || c.value === '') {
        issues.push({ path: `${path}.value`, message: t('fieldValueRequired') })
      }
      break
    case 'create_deal':
      if (!nonEmpty(c.pipeline_id)) {
        issues.push({ path: `${path}.pipeline_id`, message: t('pipelineRequired') })
      }
      if (!nonEmpty(c.stage_id)) {
        issues.push({ path: `${path}.stage_id`, message: t('stageRequired') })
      }
      if (!nonEmpty(c.title)) {
        issues.push({ path: `${path}.title`, message: t('titleRequired') })
      }
      break
    case 'update_deal_stage':
      if (!nonEmpty(c.pipeline_id)) {
        issues.push({ path: `${path}.pipeline_id`, message: 'Choose a pipeline.' })
      }
      if (!nonEmpty(c.stage_id)) {
        issues.push({ path: `${path}.stage_id`, message: 'Choose a destination stage.' })
      }
      break
    case 'wait':
      if (typeof c.amount !== 'number' || !Number.isFinite(c.amount) || c.amount <= 0) {
        issues.push({ path: `${path}.amount`, message: t('waitAmountInvalid') })
      }
      if (!['minutes', 'hours', 'days'].includes(String(c.unit))) {
        issues.push({
          path: `${path}.unit`,
          message: t('waitUnitInvalid'),
        })
      }
      break
    case 'condition':
      if (!nonEmpty(c.subject)) {
        issues.push({ path: `${path}.subject`, message: t('conditionSubjectRequired') })
      }
      if (c.subject !== 'message_content' && !nonEmpty(c.operand)) {
        issues.push({ path: `${path}.operand`, message: t('conditionOperandRequired') })
      }
      if (c.subject === 'previous_interaction' && !['has_previous', 'first'].includes(String(c.operand))) {
        issues.push({ path: `${path}.operand`, message: t('conditionPreviousInteractionInvalid') })
      }
      if (
        (c.subject === 'message_content' || c.subject === 'contact_field') &&
        !nonEmpty(c.value)
      ) {
        issues.push({ path: `${path}.value`, message: t('conditionValueRequired') })
      }
      if (c.subject === 'business_hours') {
        const timeWindow = String(c.operand ?? '')
        const [from, to, extra] = timeWindow.split('-')
        const validClock = (value: string | undefined) => {
          if (!value || !/^\d{2}:\d{2}$/.test(value)) return false
          const [hour, minute] = value.split(':').map(Number)
          return hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59
        }
        if (extra !== undefined || !validClock(from) || !validClock(to)) {
          issues.push({ path: `${path}.operand`, message: t('conditionBusinessHoursInvalid') })
        }
        const days = c.days_of_week
        if (!Array.isArray(days) || days.length === 0 || days.some((day) => !Number.isInteger(day) || Number(day) < 0 || Number(day) > 6) || new Set(days).size !== days.length) {
          issues.push({ path: `${path}.days_of_week`, message: t('conditionBusinessDaysInvalid') })
        }
      }
      if ((c.subject === 'time_of_day' || c.subject === 'business_hours') && c.timezone !== undefined && !isValidTimeZone(c.timezone)) {
        issues.push({ path: `${path}.timezone`, message: t('conditionTimezoneInvalid') })
      }
      break
    case 'send_webhook':
      if (!nonEmpty(c.url)) {
        issues.push({ path: `${path}.url`, message: t('webhookUrlRequired') })
        break
      }
      try {
        const u = new URL(String(c.url))
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          issues.push({
            path: `${path}.url`,
            message: t('webhookUrlScheme'),
          })
        }
      } catch {
        issues.push({ path: `${path}.url`, message: t('webhookUrlInvalid') })
      }
      break
    case 'close_conversation':
      // No config required.
      break
    default:
      issues.push({ path, message: t('unknownStepType', { type: step.step_type }) })
  }
}

export function validateTriggerForActivation(
  triggerType: AutomationTriggerType | string,
  triggerConfig: unknown,
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const cfg = (triggerConfig ?? {}) as Record<string, unknown>

  if (triggerType === 'deal_created' || triggerType === 'deal_stage_changed') {
    if (cfg.pipeline_id !== undefined && !/^[0-9a-f-]{36}$/i.test(String(cfg.pipeline_id))) {
      issues.push({ path: 'trigger.pipeline_id', message: 'Choose a valid pipeline.' })
    }
    if (cfg.stage_id !== undefined && !/^[0-9a-f-]{36}$/i.test(String(cfg.stage_id))) {
      issues.push({ path: 'trigger.stage_id', message: 'Choose a valid pipeline stage.' })
    }
  }

  if (CHANNEL_FILTER_TRIGGERS.has(triggerType) && cfg.channels !== undefined) {
    if (!Array.isArray(cfg.channels) || cfg.channels.length === 0) {
      issues.push({ path: 'trigger.channels', message: 'Select at least one channel.' })
    } else if (cfg.channels.some((channel) => !AUTOMATION_CHANNELS.includes(channel as AutomationChannelValue))) {
      issues.push({ path: 'trigger.channels', message: 'One or more channels are not supported.' })
    }
  }

  if (triggerType === 'social_comment_received') {
    if (cfg.connection_id !== undefined && !/^[0-9a-f-]{36}$/i.test(String(cfg.connection_id))) {
      issues.push({ path: 'trigger.connection_id', message: 'Choose a connected social account.' })
    }
    const channels = cfg.channels === undefined ? ['instagram', 'messenger'] : cfg.channels
    if (!Array.isArray(channels) || channels.length === 0) {
      issues.push({ path: 'trigger.channels', message: 'Select at least one social channel.' })
    } else if (channels.some((channel) => channel !== 'instagram' && channel !== 'messenger')) {
      issues.push({ path: 'trigger.channels', message: 'Comment automations support Instagram and Messenger.' })
    }
    if (cfg.keywords !== undefined && (!Array.isArray(cfg.keywords) || cfg.keywords.some((value) => typeof value !== 'string' || !value.trim()))) {
      issues.push({ path: 'trigger.keywords', message: 'Keywords must be non-empty text values.' })
    }
    if (cfg.match_type !== undefined && !['exact', 'contains', 'word'].includes(String(cfg.match_type))) {
      issues.push({ path: 'trigger.match_type', message: 'Choose exact, contains, or whole word matching.' })
    }
    if (cfg.media_id !== undefined && !nonEmpty(cfg.media_id)) {
      issues.push({ path: 'trigger.media_id', message: 'Choose a valid post or media ID.' })
    }
    if (cfg.contact_status !== undefined && !['any', 'existing', 'new'].includes(String(cfg.contact_status))) {
      issues.push({ path: 'trigger.contact_status', message: 'Choose any, existing contact, or new contact.' })
    }
  } else if (triggerType === 'social_mention_received') {
    if (cfg.connection_id !== undefined && !/^[0-9a-f-]{36}$/i.test(String(cfg.connection_id))) {
      issues.push({ path: 'trigger.connection_id', message: 'Choose a connected Instagram account.' })
    }
    if (cfg.mention_type !== undefined && !['any', 'comment', 'caption'].includes(String(cfg.mention_type))) {
      issues.push({ path: 'trigger.mention_type', message: 'Choose any mention, a comment mention, or a caption mention.' })
    }
    if (cfg.keywords !== undefined && (!Array.isArray(cfg.keywords) || cfg.keywords.some((value) => typeof value !== 'string' || !value.trim()))) {
      issues.push({ path: 'trigger.keywords', message: 'Keywords must be non-empty text values.' })
    }
    if (cfg.match_type !== undefined && !['exact', 'contains', 'word'].includes(String(cfg.match_type))) {
      issues.push({ path: 'trigger.match_type', message: 'Choose exact, contains, or whole word matching.' })
    }
    if (cfg.media_id !== undefined && !nonEmpty(cfg.media_id)) {
      issues.push({ path: 'trigger.media_id', message: 'Choose a valid post or media ID.' })
    }
    if (cfg.contact_status !== undefined && !['any', 'existing', 'new'].includes(String(cfg.contact_status))) {
      issues.push({ path: 'trigger.contact_status', message: 'Choose any, existing contact, or new contact.' })
    }
  }

  if (triggerType === 'keyword_match') {
    const k = cfg.keywords
    if (!Array.isArray(k) || k.length === 0) {
      issues.push({ path: 'trigger.keywords', message: t('keywordRequired') })
    } else if (k.some((v) => typeof v !== 'string' || v.trim() === '')) {
      issues.push({ path: 'trigger.keywords', message: t('keywordsEmpty') })
    }
    // A missing match_type defaults to "contains" at runtime (see
    // automations/engine.ts and flows/engine.ts, which both read
    // `match_type ?? "contains"`), so only an explicit, unrecognised
    // value is invalid here. This keeps activation validation in step
    // with the engine and with the builder's "Contains" default — an
    // automation that shows the default in the UI must not be rejected.
    if (
      cfg.match_type != null &&
      cfg.match_type !== 'exact' &&
      cfg.match_type !== 'contains' &&
      cfg.match_type !== 'word'
    ) {
      issues.push({
        path: 'trigger.match_type',
        message: t('matchTypeInvalid'),
      })
    }
  } else if (triggerType === 'time_based') {
    if (!nonEmpty(cfg.schedule)) {
      issues.push({ path: 'trigger.schedule', message: t('scheduleRequired') })
    }
  } else if (triggerType === 'tag_added') {
    if (!nonEmpty(cfg.tag_id)) {
      issues.push({ path: 'trigger.tag_id', message: t('tagRequired') })
    }
  } else if (triggerType === 'interactive_reply') {
    const ids = cfg.reply_ids
    if (!Array.isArray(ids) || ids.length === 0) {
      issues.push({
        path: 'trigger.reply_ids',
        message: t('replyIdRequired'),
      })
    } else if (ids.some((v) => typeof v !== 'string' || v.trim() === '')) {
      issues.push({
        path: 'trigger.reply_ids',
        message: t('replyIdsEmpty'),
      })
    }
  }

  return issues
}

function nonEmpty(v: unknown): boolean {
  return typeof v === 'string' && v.trim().length > 0
}
