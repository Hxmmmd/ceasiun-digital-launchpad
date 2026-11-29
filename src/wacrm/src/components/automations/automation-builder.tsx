"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { useRouter } from "next/navigation"
import { getEnglish } from "@wacrm/lib/i18n/translate"
import { toast } from "sonner"
import {
  ArrowLeft,
  ChevronDown,
  Plus,
  Trash2,
  GripVertical,
  MessageSquare,
  FileText,
  Tag,
  TagIcon,
  UserCheck,
  PencilLine,
  Briefcase,
  Hourglass,
  GitBranch,
  Webhook,
  CircleSlash,
  Zap,
  Loader2,
  ArrowDown,
  ArrowUp,
  MousePointerClick,
  List,
  AtSign,
  Play,
  History,
  StickyNote,
  Bell,
  CalendarClock,
} from "lucide-react"

import { Button } from "@wacrm/components/ui/button"
import { Input } from "@wacrm/components/ui/input"
import { Textarea } from "@wacrm/components/ui/textarea"
import { Switch } from "@wacrm/components/ui/switch"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@wacrm/components/ui/dropdown-menu"
import type {
  AccountMember,
  AutomationStepType,
  AutomationChannel,
  AutomationTriggerType,
  CustomField,
  InteractiveMessagePayload,
  KeywordMatchTriggerConfig,
  MessageTemplate,
  Tag as TagRecord,
} from "@wacrm/types"
import {
  InteractiveBuilder,
  blankButtonsPayload,
  blankListPayload,
} from "@wacrm/components/interactive/interactive-builder"
import { interactivePayloadPreviewText } from "@wacrm/lib/whatsapp/interactive"
import { createClient } from "@wacrm/lib/supabase/client"
import {
  childPath,
  insertAt,
  mapAtPath,
  moveAt,
  removeAt,
  type ParentScope,
  type StepPath,
} from "@wacrm/lib/automations/builder-tree"
import { cn } from "@wacrm/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@wacrm/components/ui/select"
import {
  LEGACY_CONDITION_TIMEZONE,
  browserTimeZone,
  editConditionConfig,
  listTimeZones,
} from "@wacrm/lib/automations/time-of-day"

// ------------------------------------------------------------
// Types (builder-local — mirror the flattened rows we POST)
// ------------------------------------------------------------

export interface BuilderStep {
  /** Client id; the API assigns real UUIDs server-side. */
  cid: string
  id?: string
  step_type: AutomationStepType
  step_config: Record<string, unknown>
  branches?: { yes: BuilderStep[]; no: BuilderStep[] }
}

export interface BuilderInitial {
  id?: string
  name: string
  description: string
  trigger_type: AutomationTriggerType
  trigger_config: Record<string, unknown>
  is_active: boolean
  steps: BuilderStep[]
}

interface AutomationTestResult {
  valid: boolean
  triggerMatched: boolean
  notice?: string
  issues?: Array<{ path: string; message: string }>
  steps?: Array<{ path: string; stepType: string; description: string; outcome?: boolean }>
}

interface AutomationVersionRecord {
  id: string
  versionNumber: number
  changeType: string
  createdAt: string
  actor: { name: string } | null
  snapshot: Record<string, unknown>
}

// ------------------------------------------------------------
// Step metadata — one source of truth for icon + label + border color
// ------------------------------------------------------------

interface StepMeta {
  label: string
  icon: typeof Zap
  /** Left-border accent color per spec. */
  border: string
}

const STEP_META: Record<AutomationStepType, StepMeta> = {
  send_message: { label: "send_message", icon: MessageSquare, border: "border-l-primary" },
  send_buttons: { label: "send_buttons", icon: MousePointerClick, border: "border-l-primary" },
  send_list: { label: "send_list", icon: List, border: "border-l-primary" },
  send_template: { label: "send_template", icon: FileText, border: "border-l-primary" },
  add_internal_note: { label: "add_internal_note", icon: StickyNote, border: "border-l-primary" },
  send_internal_notification: { label: "send_internal_notification", icon: Bell, border: "border-l-primary" },
  schedule_follow_up: { label: "schedule_follow_up", icon: CalendarClock, border: "border-l-primary" },
  add_tag: { label: "add_tag", icon: Tag, border: "border-l-primary" },
  remove_tag: { label: "remove_tag", icon: TagIcon, border: "border-l-primary" },
  assign_conversation: { label: "assign_conversation", icon: UserCheck, border: "border-l-primary" },
  update_contact_field: { label: "update_contact_field", icon: PencilLine, border: "border-l-primary" },
  create_deal: { label: "create_deal", icon: Briefcase, border: "border-l-primary" },
  update_deal_stage: { label: "update_deal_stage", icon: Briefcase, border: "border-l-primary" },
  wait: { label: "wait", icon: Hourglass, border: "border-l-border" },
  condition: { label: "condition", icon: GitBranch, border: "border-l-amber-500" },
  send_webhook: { label: "send_webhook", icon: Webhook, border: "border-l-primary" },
  close_conversation: { label: "close_conversation", icon: CircleSlash, border: "border-l-primary" },
  social_comment_reply: { label: "social_comment_reply", icon: AtSign, border: "border-l-primary" },
  social_mention_reply: { label: "social_mention_reply", icon: AtSign, border: "border-l-primary" },
}

const ADDABLE_STEPS: AutomationStepType[] = [
  "send_message",
  "send_buttons",
  "send_list",
  "send_template",
  "add_internal_note",
  "send_internal_notification",
  "schedule_follow_up",
  "add_tag",
  "remove_tag",
  "assign_conversation",
  "update_contact_field",
  "create_deal",
  "update_deal_stage",
  "wait",
  "condition",
  "send_webhook",
  "close_conversation",
  "social_comment_reply",
  "social_mention_reply",
]

const TRIGGER_OPTIONS: { value: AutomationTriggerType }[] = [
  { value: "new_message_received" },
  { value: "first_inbound_message" },
  { value: "keyword_match" },
  { value: "interactive_reply" },
  { value: "social_comment_received" },
  { value: "social_mention_received" },
  { value: "new_contact_created" },
  { value: "deal_created" },
  { value: "deal_stage_changed" },
  { value: "conversation_assigned" },
  { value: "tag_added" },
  { value: "time_based" },
]

const CHANNEL_FILTER_TRIGGERS = new Set<AutomationTriggerType>([
  "new_message_received",
  "first_inbound_message",
  "keyword_match",
  "interactive_reply",
  "tag_added",
])

function cid(): string {
  return (
    "c_" +
    (typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36))
  )
}

function newStepId(): string | undefined {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : undefined
}

// The send_buttons / send_list step_config IS an InteractiveMessagePayload,
// but step_config is typed generically as Record<string, unknown>. These two
// helpers hold the single unavoidable structural cast in one place so a
// payload-shape change has one seam to update instead of four scattered
// `as unknown as` sites.
function toStepConfig(p: InteractiveMessagePayload): Record<string, unknown> {
  return p as unknown as Record<string, unknown>
}
function asInteractive(cfg: Record<string, unknown>): InteractiveMessagePayload {
  return cfg as unknown as InteractiveMessagePayload
}

function blankConfig(type: AutomationStepType): Record<string, unknown> {
  switch (type) {
    case "send_message":
      return { text: "" }
    case "add_internal_note":
      return { text: "" }
    case "send_internal_notification":
      return { user_id: "", title: "", body: "" }
    case "schedule_follow_up":
      return { title: "", amount: 1, unit: "days", assigned_to: "" }
    case "send_buttons":
      return toStepConfig(blankButtonsPayload())
    case "send_list":
      return toStepConfig(blankListPayload())
    case "send_template":
      return { template_name: "", language: "en_US" }
    case "add_tag":
    case "remove_tag":
      return { tag_id: "" }
    case "assign_conversation":
      return { mode: "round_robin" }
    case "update_contact_field":
      return { field: "name", value: "" }
    case "create_deal":
      return { pipeline_id: "", stage_id: "", title: "", value: 0 }
    case "update_deal_stage":
      return { pipeline_id: "", stage_id: "" }
    case "wait":
      return { amount: 1, unit: "hours" }
    case "condition":
      return { subject: "tag_presence", operand: "", value: "" }
    case "send_webhook":
      return { url: "", headers: {}, body_template: "" }
    case "close_conversation":
      return {}
    case "social_comment_reply":
      return { visibility: "public", text: "" }
    case "social_mention_reply":
      return { text: "" }
    default:
      return {}
  }
}

// ------------------------------------------------------------
// Account resources (tags, members, approved templates, pipelines)
//
// Loaded once at the builder root and shared via context so the
// tag / agent / template pickers below can offer existing resources
// by name instead of asking the user to paste raw UUIDs. Every picker
// falls back to a raw input when its list is empty (fresh account or
// an older deployment), so an automation is always authorable.
// ------------------------------------------------------------

interface AutomationResources {
  tags: TagRecord[]
  members: AccountMember[]
  templates: MessageTemplate[]
  customFields: CustomField[]
  pipelines: PipelineOption[]
  stages: PipelineStageOption[]
}

interface PipelineOption {
  id: string
  name: string
}

interface PipelineStageOption {
  id: string
  name: string
  pipeline_id: string
  position: number
}

const ResourcesContext = createContext<AutomationResources>({
  tags: [],
  members: [],
  templates: [],
  customFields: [],
  pipelines: [],
  stages: [],
})

function useResources(): AutomationResources {
  return useContext(ResourcesContext)
}

function ResourcesProvider({ children }: { children: ReactNode }) {
  const [tags, setTags] = useState<TagRecord[]>([])
  const [members, setMembers] = useState<AccountMember[]>([])
  const [templates, setTemplates] = useState<MessageTemplate[]>([])
  const [customFields, setCustomFields] = useState<CustomField[]>([])
  const [pipelines, setPipelines] = useState<PipelineOption[]>([])
  const [stages, setStages] = useState<PipelineStageOption[]>([])

  useEffect(() => {
    let cancelled = false
    const supabase = createClient()

    // Tags, templates and custom fields come straight from the DB — RLS
    // scopes them to the caller's account. Only APPROVED templates can
    // actually be sent (anything else 400s at send time), matching the
    // broadcast picker.
    void (async () => {
      const [tagsRes, templatesRes, customFieldsRes, pipelinesRes, stagesRes] =
        await Promise.all([
          supabase.from("tags").select("*").order("name"),
          supabase
            .from("message_templates")
            .select("*")
            .eq("status", "APPROVED")
            .order("name"),
          supabase.from("custom_fields").select("*").order("field_name"),
          supabase.from("pipelines").select("id, name").order("name"),
          supabase
            .from("pipeline_stages")
            .select("id, name, pipeline_id, position")
            .order("position"),
        ])
      if (cancelled) return
      setTags((tagsRes.data as TagRecord[] | null) ?? [])
      setTemplates((templatesRes.data as MessageTemplate[] | null) ?? [])
      setCustomFields((customFieldsRes.data as CustomField[] | null) ?? [])
      setPipelines((pipelinesRes.data as PipelineOption[] | null) ?? [])
      setStages((stagesRes.data as PipelineStageOption[] | null) ?? [])
    })()

    // Members go through the API so we inherit its email-visibility
    // rules (agents/viewers don't see emails). Unreachable on older
    // deployments → pickers fall back to a raw agent-id input.
    void (async () => {
      try {
        const res = await fetch("/crm/api/account/members", { cache: "no-store" })
        if (!res.ok) return
        const json = (await res.json()) as { members?: AccountMember[] }
        if (!cancelled) setMembers(json.members ?? [])
      } catch {
        // Members endpoint absent — caller falls back to raw input.
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <ResourcesContext.Provider
      value={{ tags, members, templates, customFields, pipelines, stages }}
    >
      {children}
    </ResourcesContext.Provider>
  )
}

const SELECT_CLASS =
  "w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"

/** Tag dropdown by name + color, storing the tag's id. Falls back to a
 *  raw id input when no tags exist yet. */
function TagSelect({
  value,
  onChange,
  t,
}: {
  value: string
  onChange: (v: string) => void
  t: ReturnType<typeof getEnglish>
}) {
  const { tags } = useResources()
  if (tags.length === 0) {
    return (
      <Input
        placeholder={t("tags.placeholder")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-muted text-foreground"
      />
    )
  }
  const selected = tags.find((t) => t.id === value)
  return (
    <div className="flex items-center gap-2">
      <span
        className="h-3 w-3 shrink-0 rounded-full border border-border"
        style={{ backgroundColor: selected?.color ?? "transparent" }}
        aria-hidden
      />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={SELECT_CLASS}
      >
        <option value="">{t("tags.select")}</option>
        {tags.map((tg) => (
          <option key={tg.id} value={tg.id}>
            {tg.name}
          </option>
        ))}
        {/* Preserve a saved tag that's since been deleted so editing an
            existing automation doesn't silently drop it. */}
        {value && !selected && (
          <option value={value}>{t("tags.unknown", { id: value })}</option>
        )}
      </select>
    </div>
  )
}

/** Contact-field dropdown for "Update Contact Field": built-in columns plus
 *  any account custom fields (stored as `custom:<id>`). A saved custom field
 *  that's since been deleted is preserved as a labelled option so editing an
 *  existing automation doesn't silently drop it. */
function ContactFieldSelect({
  value,
  onChange,
  t,
}: {
  value: string
  onChange: (v: string) => void
  t: ReturnType<typeof getEnglish>
}) {
  const { customFields } = useResources()
  const customValue = value.startsWith("custom:") ? value : ""
  const knownCustom =
    customValue && customFields.some((f) => `custom:${f.id}` === customValue)
  return (
    <select
      value={value || "name"}
      onChange={(e) => onChange(e.target.value)}
      className={SELECT_CLASS}
    >
      <option value="name">{t("fields.name")}</option>
      <option value="email">{t("fields.email")}</option>
      <option value="company">{t("fields.company")}</option>
      {customFields.length > 0 && (
        <optgroup label={t("fields.customFields")}>
          {customFields.map((f) => (
            <option key={f.id} value={`custom:${f.id}`}>
              {f.field_name}
            </option>
          ))}
        </optgroup>
      )}
      {customValue && !knownCustom && (
        <option value={customValue}>{t("fields.unknown", { id: customValue })}</option>
      )}
    </select>
  )
}

/** Agent dropdown by name, storing the member's user_id. Falls back to
 *  a raw id input when the member list is unavailable. */
function AgentSelect({
  value,
  onChange,
  t,
}: {
  value: string
  onChange: (v: string) => void
  t: ReturnType<typeof getEnglish>
}) {
  const { members } = useResources()
  if (members.length === 0) {
    return (
      <Input
        placeholder={t("agents.placeholder")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-muted text-foreground"
      />
    )
  }
  const selected = members.find((m) => m.user_id === value)
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={SELECT_CLASS}
    >
      <option value="">{t("agents.select")}</option>
      {members.map((m) => (
        <option key={m.user_id} value={m.user_id}>
          {m.full_name || m.email || m.user_id}
        </option>
      ))}
      {value && !selected && (
        <option value={value}>{t("agents.unknown", { id: value })}</option>
      )}
    </select>
  )
}

/** Pipeline + stage picker for Create Deal. The automation stores ids because
 *  the engine writes directly to deals, but authors should choose by name. */
function DealPipelineFields({
  pipelineId,
  stageId,
  onChange,
  t,
}: {
  pipelineId: string
  stageId: string
  onChange: (patch: { pipeline_id: string; stage_id: string }) => void
  t: ReturnType<typeof getEnglish>
}) {
  const { pipelines, stages } = useResources()

  if (pipelines.length === 0) {
    return (
      <>
        <FieldBlock label={t("pipelines.pipelineIdLabel")}>
          <Input
            value={pipelineId}
            onChange={(e) =>
              onChange({ pipeline_id: e.target.value, stage_id: stageId })
            }
            className="bg-muted text-foreground"
          />
        </FieldBlock>
        <FieldBlock label={t("pipelines.stageIdLabel")}>
          <Input
            value={stageId}
            onChange={(e) =>
              onChange({ pipeline_id: pipelineId, stage_id: e.target.value })
            }
            className="bg-muted text-foreground"
          />
        </FieldBlock>
      </>
    )
  }

  const selectedPipeline = pipelines.find((p) => p.id === pipelineId)
  const stageOptions = stages.filter((s) => s.pipeline_id === pipelineId)
  const selectedStage = stageOptions.find((s) => s.id === stageId)

  return (
    <>
      <FieldBlock label={t("pipelines.pipelineLabel")}>
        <select
          value={pipelineId}
          onChange={(e) => {
            const nextPipelineId = e.target.value
            const firstStage = stages.find(
              (s) => s.pipeline_id === nextPipelineId
            )
            onChange({
              pipeline_id: nextPipelineId,
              stage_id: firstStage?.id ?? "",
            })
          }}
          className={SELECT_CLASS}
        >
          <option value="">{t("pipelines.selectPipeline")}</option>
          {pipelines.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
          {pipelineId && !selectedPipeline && (
            <option value={pipelineId}>{t("pipelines.unknownPipeline", { id: pipelineId })}</option>
          )}
        </select>
      </FieldBlock>
      <FieldBlock label={t("pipelines.stageLabel")}>
        <select
          value={stageId}
          onChange={(e) =>
            onChange({ pipeline_id: pipelineId, stage_id: e.target.value })
          }
          className={SELECT_CLASS}
          disabled={!pipelineId || stageOptions.length === 0}
        >
          <option value="">
            {pipelineId ? t("pipelines.selectStage") : t("pipelines.selectPipelineFirst")}
          </option>
          {stageOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
          {stageId && pipelineId && !selectedStage && (
            <option value={stageId}>{t("pipelines.unknownStage", { id: stageId })}</option>
          )}
        </select>
      </FieldBlock>
    </>
  )
}

/** Template dropdown showing approved templates by name + language,
 *  storing both template_name and language. Falls back to manual name +
 *  language inputs when no approved templates are synced yet. */
function SendTemplateFields({
  templateName,
  language,
  onChange,
  t,
}: {
  templateName: string
  language: string
  onChange: (patch: { template_name: string; language: string }) => void
  t: ReturnType<typeof getEnglish>
}) {
  const { templates } = useResources()

  if (templates.length === 0) {
    return (
      <>
        <FieldBlock label={t("templates.templateNameLabel")}>
          <Input
            value={templateName}
            onChange={(e) =>
              onChange({ template_name: e.target.value, language })
            }
            className="bg-muted text-foreground"
          />
        </FieldBlock>
        <FieldBlock label={t("templates.languageLabel")}>
          <Input
            value={language}
            onChange={(e) =>
              onChange({ template_name: templateName, language: e.target.value })
            }
            className="bg-muted text-foreground"
          />
        </FieldBlock>
      </>
    )
  }

  // Encode name + language in the option value so two templates that
  // share a name across languages stay distinct.
  const toValue = (name: string, lang: string) => `${name}::${lang}`
  const current = templateName ? toValue(templateName, language) : ""
  const hasMatch = templates.some(
    (t) => toValue(t.name, t.language ?? "en_US") === current,
  )

  return (
    <FieldBlock label={t("templates.templateLabel")}>
      <select
        value={current}
        onChange={(e) => {
          const [name, lang] = e.target.value.split("::")
          onChange({ template_name: name ?? "", language: lang ?? "" })
        }}
        className={SELECT_CLASS}
      >
        <option value="">{t("templates.select")}</option>
        {templates.map((tmpl) => {
          const lang = tmpl.language ?? "en_US"
          return (
            <option key={tmpl.id} value={toValue(tmpl.name, lang)}>
              {tmpl.name} ({lang})
            </option>
          )
        })}
        {current && !hasMatch && (
          <option value={current}>
            {t("templates.unknown", { name: templateName, lang: language || t("templates.unknownLang") })}
          </option>
        )}
      </select>
    </FieldBlock>
  )
}

// ------------------------------------------------------------
// Main builder component
// ------------------------------------------------------------

export function AutomationBuilder({ initial }: { initial: BuilderInitial }) {
  const router = useRouter()
  const t = getEnglish("Automations.builder")
  const isEditing = !!initial.id
  const [state, setState] = useState<BuilderInitial>(initial)
  const [saving, setSaving] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [testOpen, setTestOpen] = useState(false)
  const [testBusy, setTestBusy] = useState(false)
  const [testError, setTestError] = useState("")
  const [testResult, setTestResult] = useState<AutomationTestResult | null>(null)
  const [testChannel, setTestChannel] = useState<AutomationChannel>("whatsapp")
  const [testMessage, setTestMessage] = useState("")
  const [testContactLinked, setTestContactLinked] = useState(false)
  const [testPreviousInteraction, setTestPreviousInteraction] = useState(false)
  const [testTags, setTestTags] = useState("")
  const [testFieldName, setTestFieldName] = useState("")
  const [testFieldValue, setTestFieldValue] = useState("")
  const [historyOpen, setHistoryOpen] = useState(false)
  const [historyBusy, setHistoryBusy] = useState(false)
  const [historyError, setHistoryError] = useState("")
  const [versions, setVersions] = useState<AutomationVersionRecord[]>([])

  async function runTest() {
    setTestBusy(true)
    setTestError("")
    setTestResult(null)
    try {
      const contactFields = testFieldName.trim() ? { [testFieldName.trim()]: testFieldValue } : {}
      const response = await fetch("/crm/api/automations/test", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          trigger_type: state.trigger_type,
          trigger_config: state.trigger_config,
          steps: toApiSteps(state.steps),
          sample: {
            channel: testChannel,
            message_text: testMessage,
            contact_linked: testContactLinked,
            previous_interaction: testPreviousInteraction,
            tags: testTags.split(",").map((tag) => tag.trim()).filter(Boolean),
            contact_fields: contactFields,
          },
        }),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error ?? t("testFailed"))
      setTestResult(payload as AutomationTestResult)
    } catch (error) {
      setTestError(error instanceof Error ? error.message : t("testFailed"))
    } finally {
      setTestBusy(false)
    }
  }

  async function openHistory() {
    if (!initial.id) return
    setTestOpen(false)
    setHistoryOpen(true)
    setHistoryBusy(true)
    setHistoryError("")
    try {
      const response = await fetch(`/crm/api/automations/${initial.id}/versions`, { cache: "no-store" })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error ?? t("historyLoadFailed"))
      setVersions(Array.isArray(payload.versions) ? payload.versions as AutomationVersionRecord[] : [])
    } catch (error) {
      setHistoryError(error instanceof Error ? error.message : t("historyLoadFailed"))
    } finally {
      setHistoryBusy(false)
    }
  }

  function loadVersion(version: AutomationVersionRecord) {
    const snapshot = version.snapshot
    const triggerType = snapshot.trigger_type
    const triggerConfig = snapshot.trigger_config
    const steps = snapshot.steps
    if (typeof triggerType !== "string" || !triggerConfig || typeof triggerConfig !== "object" || !Array.isArray(steps)) {
      setHistoryError(t("historyInvalidVersion"))
      return
    }
    setState((current) => ({
      ...current,
      name: typeof snapshot.name === "string" ? snapshot.name : current.name,
      description: typeof snapshot.description === "string" ? snapshot.description : "",
      trigger_type: triggerType as AutomationTriggerType,
      trigger_config: triggerConfig as Record<string, unknown>,
      is_active: typeof snapshot.is_active === "boolean" ? snapshot.is_active : current.is_active,
      steps: fromServerSteps(steps as ServerStepNode[]),
    }))
    setHistoryOpen(false)
    toast.success(t("historyLoaded"))
  }

  function patchTop<K extends keyof BuilderInitial>(key: K, value: BuilderInitial[K]) {
    setState((s) => ({ ...s, [key]: value }))
  }

  // --- Step tree mutations (immutable) ---

  function updateStep(path: StepPath, updater: (s: BuilderStep) => BuilderStep) {
    setState((s) => ({ ...s, steps: mapAtPath(s.steps, path, updater) }))
  }

  function addStepAt(parent: ParentScope, index: number, type: AutomationStepType) {
    const node: BuilderStep = {
      cid: cid(),
      id: newStepId(),
      step_type: type,
      step_config: blankConfig(type),
      branches: type === "condition" ? { yes: [], no: [] } : undefined,
    }
    setState((s) => ({ ...s, steps: insertAt(s.steps, parent, index, node) }))
    setExpandedId(node.cid)
  }

  function deleteStepAt(path: StepPath) {
    setState((s) => ({ ...s, steps: removeAt(s.steps, path) }))
  }

  function moveStepAt(path: StepPath, direction: -1 | 1) {
    setState((s) => ({ ...s, steps: moveAt(s.steps, path, direction) }))
  }

  async function save() {
    setSaving(true)
    try {
      const payload = {
        name: state.name || t("untitled"),
        description: state.description || null,
        trigger_type: state.trigger_type,
        trigger_config: state.trigger_config,
        is_active: state.is_active,
        steps: toApiSteps(state.steps),
      }

      const res = isEditing
        ? await fetch(`/crm/api/automations/${initial.id}`, {
            method: "PATCH",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/crm/api/automations`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
          })

      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        // If the server blocked activation with validation issues,
        // surface the first concrete problem so the user can fix it
        // without opening DevTools for the full array.
        const firstIssue: { path?: string; message?: string } | undefined =
          body?.issues?.[0]
        if (firstIssue?.message) {
          toast.error(firstIssue.message, {
            description: firstIssue.path ? t("toasts.issueAt", { path: firstIssue.path }) : undefined,
          })
        } else {
          toast.error(body?.error ?? t("toasts.saveFailed"))
        }
        return
      }
      toast.success(isEditing ? t("toasts.saved") : t("toasts.created"))
      if (!isEditing && body?.automation?.id) {
        router.replace(`/crm/automations/${body.automation.id}/edit`)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-background">
      {/* Top bar. At sub-sm widths the "Active" label is hidden and the
          switch moves to the right of the save button, so the name input
          gets maximum width. */}
      <header className="flex flex-shrink-0 items-center gap-2 border-b border-border bg-card/80 px-3 py-3 sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={() => router.push("/crm/automations")}
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label={t("backToAutomations")}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <input
          value={state.name}
          onChange={(e) => patchTop("name", e.target.value)}
          placeholder={t("untitled")}
          className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 text-sm font-semibold text-foreground placeholder:text-muted-foreground focus:bg-muted focus:outline-none sm:text-base"
        />
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="hidden sm:inline">{t("active")}</span>
          <Switch
            checked={state.is_active}
            onCheckedChange={(v) => patchTop("is_active", !!v)}
            aria-label={t("activeAria")}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const channels = Array.isArray(state.trigger_config.channels) ? state.trigger_config.channels : []
            const defaultChannel = state.trigger_type === "social_mention_received"
              ? "instagram"
              : state.trigger_type === "social_comment_received"
                ? channels[0] ?? "instagram"
                : channels[0] ?? "whatsapp"
            setTestChannel(defaultChannel as AutomationChannel)
            setTestResult(null)
            setTestError("")
            setTestOpen(true)
          }}
          className="gap-1.5"
        >
          <Play className="h-4 w-4" />
          {t("test")}
        </Button>
        {isEditing ? (
          <Button type="button" variant="outline" onClick={() => void openHistory()} className="gap-1.5">
            <History className="h-4 w-4" />
            {t("versionHistory")}
          </Button>
        ) : null}
        <Button
          onClick={save}
          disabled={saving}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {isEditing ? t("save") : t("saveDraft")}
        </Button>
      </header>

      {testOpen ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="automation-test-title">
          <section className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
            <header className="flex items-start justify-between border-b border-border px-5 py-4">
              <div>
                <h2 id="automation-test-title" className="font-semibold text-foreground">{t("testTitle")}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{t("testDescription")}</p>
              </div>
              <button type="button" onClick={() => setTestOpen(false)} className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted">{t("closeTest")}</button>
            </header>
            <div className="space-y-4 overflow-y-auto p-5">
              <label className="block text-xs font-medium text-muted-foreground">
                {t("testChannel")}
                <select value={testChannel} onChange={(event) => setTestChannel(event.target.value as AutomationChannel)} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground">
                  <option value="whatsapp">WhatsApp</option>
                  <option value="instagram">Instagram</option>
                  <option value="messenger">Messenger</option>
                </select>
              </label>
              <label className="block text-xs font-medium text-muted-foreground">
                {t("testMessage")}
                <Textarea value={testMessage} onChange={(event) => setTestMessage(event.target.value)} maxLength={4000} className="mt-1 min-h-20 bg-background text-foreground" />
              </label>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" checked={testContactLinked} onChange={(event) => setTestContactLinked(event.target.checked)} className="accent-primary" />
                {t("testExistingContact")}
              </label>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" checked={testPreviousInteraction} onChange={(event) => setTestPreviousInteraction(event.target.checked)} disabled={!testContactLinked} className="accent-primary" />
                {t("testPreviousInteraction")}
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-xs font-medium text-muted-foreground">
                  {t("testTags")}
                  <Input value={testTags} onChange={(event) => setTestTags(event.target.value)} placeholder={t("testTagsPlaceholder")} className="mt-1 bg-background text-foreground" />
                </label>
                <label className="text-xs font-medium text-muted-foreground">
                  {t("testFieldName")}
                  <Input value={testFieldName} onChange={(event) => setTestFieldName(event.target.value)} className="mt-1 bg-background text-foreground" />
                </label>
                <label className="text-xs font-medium text-muted-foreground">
                  {t("testFieldValue")}
                  <Input value={testFieldValue} onChange={(event) => setTestFieldValue(event.target.value)} className="mt-1 bg-background text-foreground" />
                </label>
              </div>
              <Button type="button" onClick={() => void runTest()} disabled={testBusy} className="gap-2 bg-primary text-primary-foreground">
                {testBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                {testBusy ? t("testing") : t("runTest")}
              </Button>
              {testError ? <p role="alert" className="text-sm text-destructive">{testError}</p> : null}
              {testResult ? (
                <div className="rounded-lg border border-border bg-muted/20 p-4" aria-live="polite">
                  <p className={`font-medium ${testResult.valid && testResult.triggerMatched ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>
                    {!testResult.valid ? t("testInvalid") : testResult.triggerMatched ? t("testMatched") : t("testNotMatched")}
                  </p>
                  {testResult.issues?.map((issue) => <p key={`${issue.path}:${issue.message}`} className="mt-2 text-xs text-destructive">{issue.path}: {issue.message}</p>)}
                  {testResult.steps?.map((step) => (
                    <div key={step.path} className="mt-3 border-l-2 border-primary/40 pl-3">
                      <p className="text-[11px] font-medium text-muted-foreground">{step.path} · {step.stepType}</p>
                      <p className="mt-0.5 text-sm text-foreground">{step.description}</p>
                    </div>
                  ))}
                  {testResult.notice ? <p className="mt-4 text-xs text-muted-foreground">{testResult.notice}</p> : null}
                </div>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

      {historyOpen ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="automation-history-title">
          <section className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
            <header className="flex items-start justify-between border-b border-border px-5 py-4">
              <div>
                <h2 id="automation-history-title" className="font-semibold text-foreground">{t("versionHistory")}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{t("versionHistoryDescription")}</p>
              </div>
              <button type="button" onClick={() => setHistoryOpen(false)} className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted">{t("closeTest")}</button>
            </header>
            <div className="space-y-3 overflow-y-auto p-5">
              {historyBusy ? <p className="text-sm text-muted-foreground">{t("historyLoading")}</p> : null}
              {historyError ? <p role="alert" className="text-sm text-destructive">{historyError}</p> : null}
              {!historyBusy && !historyError && versions.length === 0 ? <p className="text-sm text-muted-foreground">{t("historyEmpty")}</p> : null}
              {versions.map((version) => (
                <article key={version.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{t("versionLabel", { number: version.versionNumber })} · {version.snapshot.name as string}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(version.createdAt).toLocaleString()} · {version.actor?.name ?? t("unknownActor")} · {version.changeType}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {String(version.snapshot.trigger_type ?? "")} · {Array.isArray(version.snapshot.steps) ? version.snapshot.steps.length : 0} {t("historySteps")}
                    </p>
                  </div>
                  <button type="button" onClick={() => loadVersion(version)} className="rounded-md border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-muted">
                    {t("loadVersion")}
                  </button>
                </article>
              ))}
              <p className="text-xs text-muted-foreground">{t("historyRestoreHint")}</p>
            </div>
          </section>
        </div>
      ) : null}

      {/* Canvas */}
      <div className="relative flex-1 overflow-y-auto">
        <div className="absolute inset-0 bg-[radial-gradient(circle,var(--border)_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-0 px-4 py-10">
          <ResourcesProvider>
            <TriggerCard
              type={state.trigger_type}
              config={state.trigger_config}
              onTypeChange={(tVal) => patchTop("trigger_type", tVal)}
              onConfigChange={(c) => patchTop("trigger_config", c)}
              t={t}
            />
            <StepList
              steps={state.steps}
              basePath={[]}
              scope={{ kind: "root" }}
              expandedId={expandedId}
              setExpandedId={setExpandedId}
              updateStep={updateStep}
              addStepAt={addStepAt}
              deleteStepAt={deleteStepAt}
              moveStepAt={moveStepAt}
            />
          </ResourcesProvider>
        </div>
      </div>
    </div>
  )
}

// ------------------------------------------------------------
// Trigger card
// ------------------------------------------------------------

function TriggerCard({
  type,
  config,
  onTypeChange,
  onConfigChange,
  t,
}: {
  type: AutomationTriggerType
  config: Record<string, unknown>
  onTypeChange: (t: AutomationTriggerType) => void
  onConfigChange: (c: Record<string, unknown>) => void
  t: ReturnType<typeof getEnglish>
}) {
  const [open, setOpen] = useState(false)
  return (
    // Card width: full on mobile, fixed 320px on sm+. The canvas wrapper
    // (max-w-2xl + px-4) keeps this tidy on tablet/desktop.
    <div className="z-10 w-full max-w-[320px] sm:w-80">
      <div className="rounded-lg border border-border border-l-4 border-l-blue-500 bg-card shadow-lg">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-3 px-4 py-3 text-left"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-500/10 text-blue-400">
            <Zap className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] uppercase tracking-wide text-blue-300">{t("trigger")}</div>
            <div className="truncate text-sm font-medium text-foreground">
              {t(`triggers.${type}.label`)}
            </div>
          </div>
          <ChevronDown
            className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")}
          />
        </button>
        {open && (
          <div className="space-y-3 border-t border-border px-4 py-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                {t("triggerType")}
              </label>
              <select
                value={type}
                onChange={(e) => onTypeChange(e.target.value as AutomationTriggerType)}
                className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {TRIGGER_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {t(`triggers.${o.value}.label`)}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-muted-foreground">
                {t(`triggers.${type}.hint`)}
              </p>
            </div>
            {type === "keyword_match" && (
              <KeywordMatchConfig
                config={config as unknown as KeywordMatchTriggerConfig}
                onChange={onConfigChange}
                t={t}
              />
            )}
            {type === "interactive_reply" && (
              <InteractiveReplyConfig config={config} onChange={onConfigChange} t={t} />
            )}
            {type === "social_comment_received" && (
              <SocialCommentConfig config={config} onChange={onConfigChange} t={t} />
            )}
            {type === "social_mention_received" && (
              <SocialMentionConfig config={config} onChange={onConfigChange} t={t} />
            )}
            {(type === "deal_created" || type === "deal_stage_changed") && (
              <DealAutomationConfig type={type} config={config} onChange={onConfigChange} t={t} />
            )}
            {CHANNEL_FILTER_TRIGGERS.has(type) && (
              <AutomationChannelConfig config={config} onChange={onConfigChange} />
            )}
            {type === "tag_added" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t("config.tagLabel")}
                </label>
                <TagSelect
                  value={(config.tag_id as string) ?? ""}
                  onChange={(v) => onConfigChange({ ...config, tag_id: v })}
                  t={t}
                />
              </div>
            )}
            {type === "time_based" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  {t("schedule")}
                </label>
                <Input
                  placeholder={t("schedulePlaceholder")}
                  value={(config.schedule as string) ?? ""}
                  onChange={(e) =>
                    onConfigChange({ ...config, schedule: e.target.value })
                  }
                  className="bg-muted text-foreground"
                />
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {t("scheduleHint")}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function DealAutomationConfig({
  type,
  config,
  onChange,
  t,
}: {
  type: "deal_created" | "deal_stage_changed"
  config: Record<string, unknown>
  onChange: (config: Record<string, unknown>) => void
  t: ReturnType<typeof getEnglish>
}) {
  const { pipelines, stages } = useResources()
  const pipelineId = typeof config.pipeline_id === "string" ? config.pipeline_id : ""
  const stageId = typeof config.stage_id === "string" ? config.stage_id : ""
  const visibleStages = stages.filter((stage) => !pipelineId || stage.pipeline_id === pipelineId)
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-muted-foreground">
        {t("dealConfig.pipeline")}
        <select
          value={pipelineId}
          onChange={(event) => onChange({ ...config, pipeline_id: event.target.value || undefined, stage_id: undefined })}
          className={`${SELECT_CLASS} mt-1`}
        >
          <option value="">{t("dealConfig.allPipelines")}</option>
          {pipelines.map((pipeline) => <option key={pipeline.id} value={pipeline.id}>{pipeline.name}</option>)}
        </select>
      </label>
      {type === "deal_stage_changed" && (
        <label className="block text-xs font-medium text-muted-foreground">
          {t("dealConfig.targetStage")}
          <select
            value={stageId}
            onChange={(event) => onChange({ ...config, stage_id: event.target.value || undefined })}
            className={`${SELECT_CLASS} mt-1`}
          >
            <option value="">{t("dealConfig.allStages")}</option>
            {visibleStages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
          </select>
        </label>
      )}
    </div>
  )
}

function SocialCommentConfig({
  config,
  onChange,
  t,
}: {
  config: Record<string, unknown>
  onChange: (config: Record<string, unknown>) => void
  t: ReturnType<typeof getEnglish>
}) {
  const selected = Array.isArray(config.channels)
    ? config.channels.filter((value): value is string => value === "instagram" || value === "messenger")
    : ["instagram", "messenger"]
  const [keywordDraft, setKeywordDraft] = useState(
    Array.isArray(config.keywords) ? config.keywords.join(", ") : "",
  )
  return (
    <div className="space-y-3">
      <fieldset className="rounded-md border border-border p-3">
        <legend className="px-1 text-xs font-medium text-muted-foreground">{t("config.commentChannels")}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {[{ id: "instagram", label: "Instagram" }, { id: "messenger", label: "Messenger" }].map((channel) => (
            <label key={channel.id} className="flex items-center gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                checked={selected.includes(channel.id)}
                onChange={(event) => {
                  const next = event.target.checked
                    ? [...selected, channel.id]
                    : selected.filter((value) => value !== channel.id)
                  onChange({ ...config, channels: next })
                }}
                className="accent-primary"
              />
              {channel.label}
            </label>
          ))}
        </div>
      </fieldset>
      <FieldBlock label={t("config.commentKeywords")}>
        <Input
          value={keywordDraft}
          placeholder={t.raw("config.commentKeywordsPlaceholder")}
          onChange={(event) => setKeywordDraft(event.target.value)}
          onBlur={() => onChange({ ...config, keywords: keywordDraft.split(",").map((value) => value.trim()).filter(Boolean) })}
          className="bg-muted text-foreground"
        />
      </FieldBlock>
      <FieldBlock label={t("config.commentMatchType")}>
        <select
          value={(config.match_type as string) ?? "contains"}
          onChange={(event) => onChange({ ...config, match_type: event.target.value })}
          className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
        >
          <option value="contains">{t("config.matchContains")}</option>
          <option value="exact">{t("config.matchExact")}</option>
          <option value="word">{t("config.matchWord")}</option>
        </select>
      </FieldBlock>
      <SocialMediaRulePicker
        channels={selected}
        connectionId={typeof config.connection_id === "string" ? config.connection_id : ""}
        mediaId={typeof config.media_id === "string" ? config.media_id : ""}
        onChange={(connectionId, mediaId) => onChange({ ...config, connection_id: connectionId, media_id: mediaId })}
        t={t}
      />
      <FieldBlock label={t("config.commentContactStatus")}>
        <select
          value={(config.contact_status as string) ?? "any"}
          onChange={(event) => onChange({ ...config, contact_status: event.target.value })}
          className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
        >
          <option value="any">{t("config.commentAnyContact")}</option>
          <option value="existing">{t("config.commentExistingContact")}</option>
          <option value="new">{t("config.commentNewContact")}</option>
        </select>
      </FieldBlock>
    </div>
  )
}

function SocialMentionConfig({
  config,
  onChange,
  t,
}: {
  config: Record<string, unknown>
  onChange: (config: Record<string, unknown>) => void
  t: ReturnType<typeof getEnglish>
}) {
  const [keywordDraft, setKeywordDraft] = useState(
    Array.isArray(config.keywords) ? config.keywords.join(", ") : "",
  )
  return (
    <div className="space-y-3">
      <p className="text-[11px] text-muted-foreground">{t("config.instagramMentionsOnly")}</p>
      <FieldBlock label={t("config.mentionType")}>
        <select
          value={(config.mention_type as string) ?? "any"}
          onChange={(event) => onChange({ ...config, mention_type: event.target.value })}
          className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
        >
          <option value="any">{t("config.mentionAny")}</option>
          <option value="comment">{t("config.mentionComment")}</option>
          <option value="caption">{t("config.mentionCaption")}</option>
        </select>
      </FieldBlock>
      <FieldBlock label={t("config.commentKeywords")}>
        <Input
          value={keywordDraft}
          placeholder={t.raw("config.commentKeywordsPlaceholder")}
          onChange={(event) => setKeywordDraft(event.target.value)}
          onBlur={() => onChange({ ...config, keywords: keywordDraft.split(",").map((value) => value.trim()).filter(Boolean) })}
          className="bg-muted text-foreground"
        />
      </FieldBlock>
      <FieldBlock label={t("config.commentMatchType")}>
        <select
          value={(config.match_type as string) ?? "contains"}
          onChange={(event) => onChange({ ...config, match_type: event.target.value })}
          className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
        >
          <option value="contains">{t("config.matchContains")}</option>
          <option value="exact">{t("config.matchExact")}</option>
          <option value="word">{t("config.matchWord")}</option>
        </select>
      </FieldBlock>
      <SocialMediaRulePicker
        channels={["instagram"]}
        connectionId={typeof config.connection_id === "string" ? config.connection_id : ""}
        mediaId={typeof config.media_id === "string" ? config.media_id : ""}
        onChange={(connectionId, mediaId) => onChange({ ...config, connection_id: connectionId, media_id: mediaId })}
        t={t}
      />
      <FieldBlock label={t("config.commentContactStatus")}>
        <select
          value={(config.contact_status as string) ?? "any"}
          onChange={(event) => onChange({ ...config, contact_status: event.target.value })}
          className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
        >
          <option value="any">{t("config.commentAnyContact")}</option>
          <option value="existing">{t("config.commentExistingContact")}</option>
          <option value="new">{t("config.commentNewContact")}</option>
        </select>
      </FieldBlock>
    </div>
  )
}

type SocialRuleConnection = { id: string; channel: "instagram" | "messenger"; displayName: string | null };
type SocialRuleMedia = { id: string; permalink: string | null; mediaType: string | null; createdAt: string | null };

function SocialMediaRulePicker({
  channels,
  connectionId,
  mediaId,
  onChange,
  t,
}: {
  channels: string[];
  connectionId: string;
  mediaId: string;
  onChange: (connectionId: string, mediaId: string) => void;
  t: ReturnType<typeof getEnglish>;
}) {
  const [connections, setConnections] = useState<SocialRuleConnection[]>([]);
  const [media, setMedia] = useState<SocialRuleMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listId = `social-media-options-${connectionId || "none"}`;
  const channelKey = channels.join("|");

  useEffect(() => {
    let alive = true;
    fetch("/crm/api/meta/comments/media", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error ?? "Could not load connected social accounts.");
        if (alive) setConnections((payload.connections ?? []) as SocialRuleConnection[]);
      })
      .catch((reason) => { if (alive) setError(reason instanceof Error ? reason.message : "Could not load connected social accounts."); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const connection = connections.find((item) => item.id === connectionId && channelKey.split("|").includes(item.channel));
    if (!connectionId || !connection) {
      setMedia([]);
      return;
    }
    let alive = true;
    setLoading(true);
    setError("");
    fetch(`/crm/api/meta/comments/media?connection_id=${encodeURIComponent(connectionId)}`, { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error ?? "Could not load recent media.");
        if (alive) setMedia((payload.media ?? []) as SocialRuleMedia[]);
      })
      .catch((reason) => { if (alive) setError(reason instanceof Error ? reason.message : "Could not load recent media."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [channelKey, connectionId, connections]);

  const availableConnections = connections.filter((item) => channelKey.split("|").includes(item.channel));
  return (
    <div className="space-y-2">
      <FieldBlock label={t("config.socialAccount")}>
        <select
          value={connectionId}
          onChange={(event) => onChange(event.target.value, "")}
          className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
        >
          <option value="">{t("config.selectSocialAccount")}</option>
          {availableConnections.map((connection) => (
            <option key={connection.id} value={connection.id}>
              {(connection.channel === "instagram" ? "Instagram" : "Messenger") + " · " + (connection.displayName || connection.channel)}
            </option>
          ))}
        </select>
      </FieldBlock>
      <FieldBlock label={t("config.commentMediaId")}>
        <Input
          list={listId}
          value={mediaId}
          onChange={(event) => onChange(connectionId, event.target.value)}
          placeholder={t.raw("config.commentMediaIdPlaceholder")}
          className="bg-muted text-foreground"
        />
        <datalist id={listId}>
          {media.map((item) => {
            const date = item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "";
            const label = [item.mediaType, date, item.permalink].filter(Boolean).join(" · ");
            return <option key={item.id} value={item.id} label={label} />;
          })}
        </datalist>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {loading ? t("config.loadingSocialMedia") : t("config.socialMediaPickerHint")}
        </p>
        {error && <p className="mt-1 text-[11px] text-destructive">{error}</p>}
      </FieldBlock>
    </div>
  );
}

function AutomationChannelConfig({
  config,
  onChange,
}: {
  config: Record<string, unknown>
  onChange: (config: Record<string, unknown>) => void
}) {
  const selected = Array.isArray(config.channels)
    ? config.channels.filter((value): value is string => typeof value === "string")
    : ["whatsapp"]
  const channels = [
    { id: "whatsapp", label: "WhatsApp" },
    { id: "instagram", label: "Instagram" },
    { id: "messenger", label: "Messenger" },
  ]
  return (
    <fieldset className="rounded-md border border-border p-3">
      <legend className="px-1 text-xs font-medium text-muted-foreground">Run on channels</legend>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {channels.map((channel) => (
          <label key={channel.id} className="flex items-center gap-2 text-xs text-foreground">
            <input
              type="checkbox"
              checked={selected.includes(channel.id)}
              onChange={(event) => {
                const next = event.target.checked
                  ? [...selected, channel.id]
                  : selected.filter((value) => value !== channel.id)
                onChange({ ...config, channels: next })
              }}
              className="accent-primary"
            />
            {channel.label}
          </label>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        Existing automations stay on WhatsApp unless another channel is selected. Social channels support text replies; buttons, lists, and WhatsApp templates remain WhatsApp-only.
      </p>
    </fieldset>
  )
}

function KeywordMatchConfig({
  config,
  onChange,
  t,
}: {
  config: KeywordMatchTriggerConfig
  onChange: (c: Record<string, unknown>) => void
  t: ReturnType<typeof getEnglish>
}) {
  const keywords = config?.keywords ?? []
  // Keep a local draft string so the comma and trailing space aren't
  // stripped on every keystroke (which made multi-word, comma-separated
  // entry like "SEO, search engine optimization" impossible to type).
  // We only parse into the keywords array on blur, then re-display the
  // cleaned, rejoined form. Seeded once on mount; this component remounts
  // when the trigger type changes, so the seed stays in sync.
  const [draft, setDraft] = useState(keywords.join(", "))

  // Persist the default the <select> displays. The dropdown falls back to
  // "contains" for display, but leaving it untouched would otherwise omit
  // match_type from the saved config — and activation validation then
  // rejected it (trigger.match_type). Seed once on mount; the component
  // remounts when the trigger type changes, matching the keywords draft.
  useEffect(() => {
    if (config?.match_type == null) {
      onChange({ ...config, match_type: "contains" })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function commit() {
    const parsed = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    setDraft(parsed.join(", "))
    onChange({ ...config, keywords: parsed })
  }

  return (
    <div className="space-y-2">
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          {t("keywords")}
        </label>
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              commit()
            }
          }}
          placeholder={t("keywordsHint")}
          className="bg-muted text-foreground"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">
          {t("config.matchType")}
        </label>
        <select
          value={config?.match_type ?? "contains"}
          onChange={(e) =>
            onChange({
              ...config,
              match_type: e.target.value as "exact" | "contains" | "word",
            })
          }
          className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground focus:outline-none"
        >
          <option value="contains">{t("config.matchContains")}</option>
          <option value="word">{t("config.matchWord")}</option>
          <option value="exact">{t("config.matchExact")}</option>
        </select>
        {/* Only worth explaining for `word` — "contains" and "exact" read
            for themselves, and this is the one that changes which messages
            fire an automation in a way that isn't obvious. */}
        {config?.match_type === "word" && (
          <p className="mt-1 text-xs text-muted-foreground">
            {t("config.matchWordHint")}
          </p>
        )}
      </div>
    </div>
  )
}

function InteractiveReplyConfig({
  config,
  onChange,
  t,
}: {
  config: Record<string, unknown>
  onChange: (c: Record<string, unknown>) => void
  t: ReturnType<typeof getEnglish>
}) {
  const ids = (config?.reply_ids as string[] | undefined) ?? []
  // Same local-draft-then-commit pattern as KeywordMatchConfig so
  // commas + spaces survive keystrokes.
  const [draft, setDraft] = useState(ids.join(", "))

  function commit() {
    const parsed = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
    setDraft(parsed.join(", "))
    onChange({ ...config, reply_ids: parsed })
  }

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-muted-foreground">
        {t("replyIds")}
      </label>
      <Input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault()
            commit()
          }
        }}
        placeholder={t("replyIdsHint")}
        className="bg-muted font-mono text-foreground"
      />
      <p className="mt-1 text-[11px] text-muted-foreground">{t("replyIdsHelp")}</p>
    </div>
  )
}

// ------------------------------------------------------------
// Step list + card + connectors
// ------------------------------------------------------------

interface StepListProps {
  steps: BuilderStep[]
  /**
   * Path of the step that owns this list — `[]` for the root canvas,
   * the condition's own path for a branch column. Combined with
   * `scope` by `childPath` to address each child.
   */
  basePath: StepPath
  /** Which bucket this list reads and writes. */
  scope: ParentScope
  expandedId: string | null
  setExpandedId: (id: string | null) => void
  updateStep: (path: StepPath, updater: (s: BuilderStep) => BuilderStep) => void
  addStepAt: (parent: ParentScope, index: number, type: AutomationStepType) => void
  deleteStepAt: (path: StepPath) => void
  moveStepAt: (path: StepPath, direction: -1 | 1) => void
}

function StepList(props: StepListProps) {
  const { steps, basePath, scope, ...rest } = props

  return (
    <div className="flex w-full flex-col items-center">
      <AddButton onPick={(t) => props.addStepAt(scope, 0, t)} />
      {steps.map((step, idx) => (
        <StepRenderer
          key={step.cid}
          step={step}
          index={idx}
          total={steps.length}
          basePath={basePath}
          scope={scope}
          {...rest}
        />
      ))}
    </div>
  )
}

function StepRenderer({
  step,
  index,
  total,
  scope,
  basePath,
  ...props
}: {
  step: BuilderStep
  index: number
  total: number
  scope: ParentScope
  basePath: StepPath
} & Omit<StepListProps, "steps" | "basePath" | "scope">) {
  const t = getEnglish("Automations.builder")
  const path = childPath(basePath, scope, index)
  const meta = STEP_META[step.step_type]
  const Icon = meta.icon
  const expanded = props.expandedId === step.cid
  const isCondition = step.step_type === "condition"
  const nested = basePath.length > 0
  // Card widths on mobile fill the full canvas column (max-w-2xl px-4
  // still keeps them reasonable). On sm+ fixed widths come back so the
  // flow visual stays recognisable — but only at the top level: a
  // branch column is a fraction of its condition's width, so a 320px
  // card inside one overflowed its own column and dragged the editor's
  // controls out of reach (issue #474). Nested cards fill the column
  // they were given instead.
  //
  // A condition is wider than a plain step because it has to hold two
  // branch columns side by side; 600px (the canvas is max-w-2xl, i.e.
  // 640px of content) leaves each branch ~294px — near enough to the
  // 320px a step gets at the top level for the same editors to fit.
  const width = nested
    ? "w-full"
    : isCondition
      ? "w-full max-w-[600px] sm:w-[600px]"
      : "w-full max-w-[320px] sm:w-80"

  return (
    <>
      <div className={cn("z-10 flex min-w-0 flex-col", width)}>
        <div
          className={cn(
            "rounded-lg border border-border border-l-4 bg-card shadow-lg",
            meta.border,
          )}
        >
          <button
            type="button"
            onClick={() => props.setExpandedId(expanded ? null : step.cid)}
            className="flex w-full items-center gap-3 px-4 py-3 text-left"
          >
            <GripVertical className="h-4 w-4 flex-shrink-0 text-muted-foreground" aria-hidden />
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {isCondition ? t("kindCondition") : step.step_type === "wait" ? t("kindWait") : t("kindAction")}
              </div>
              <div className="truncate text-sm font-medium text-foreground">{t(`steps.${meta.label}`)}</div>
              <div className="truncate text-[11px] text-muted-foreground">{previewFor(step, t)}</div>
            </div>
            <ChevronDown
              className={cn("h-4 w-4 text-muted-foreground transition-transform", expanded && "rotate-180")}
            />
          </button>
          {expanded && (
            <div className="border-t border-border px-4 py-3">
              <StepEditor
                step={step}
                onChange={(next) => props.updateStep(path, () => next)}
              />
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={index === 0}
                    aria-label={t("moveUp")}
                    onClick={() => props.moveStepAt(path, -1)}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={index === total - 1}
                    aria-label={t("moveDown")}
                    onClick={() => props.moveStepAt(path, 1)}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => props.deleteStepAt(path)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t("delete")}
                </Button>
              </div>
            </div>
          )}
        </div>

        {isCondition && (
          <ConditionBranches step={step} path={path} {...props} />
        )}
      </div>

      {/* A condition branches into Yes/No (rendered above by
          ConditionBranches), so it has no linear "continue" path — adding
          the trailing connector here would produce a spurious third output. */}
      {!isCondition && (
        <AddButton onPick={(t) => props.addStepAt(scope, index + 1, t)} />
      )}
    </>
  )
}

function ConditionBranches({
  step,
  path,
  ...props
}: {
  step: BuilderStep
  /** The condition's OWN path. Children hang off it, one marker each. */
  path: StepPath
} & Omit<StepListProps, "steps" | "basePath" | "scope">) {
  const t = getEnglish("Automations.builder")
  const yes = step.branches?.yes ?? []
  const no = step.branches?.no ?? []
  return (
    // Stack Yes/No vertically until THIS CARD is wide enough for two
    // columns. A viewport breakpoint can't tell: a condition nested in
    // a branch is a fraction of the screen, and `sm:grid-cols-2` split
    // it anyway, leaving two columns too narrow to render a step in.
    <div className="@container mt-3 w-full">
      <div className="grid grid-cols-1 gap-3 @sm:grid-cols-2">
        <BranchColumn label={t("branches.yes")} color="text-primary">
          <StepList
            {...props}
            steps={yes}
            basePath={path}
            scope={{ kind: "branch", parentCid: step.cid, branch: "yes" }}
          />
        </BranchColumn>
        <BranchColumn label={t("branches.no")} color="text-rose-400">
          <StepList
            {...props}
            steps={no}
            basePath={path}
            scope={{ kind: "branch", parentCid: step.cid, branch: "no" }}
          />
        </BranchColumn>
      </div>
    </div>
  )
}

function BranchColumn({
  label,
  color,
  children,
}: {
  label: string
  color: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col items-center">
      <div className={cn("mb-2 text-[11px] font-semibold uppercase", color)}>{label}</div>
      {children}
    </div>
  )
}

function AddButton({ onPick }: { onPick: (t: AutomationStepType) => void }) {
  const t = getEnglish("Automations.builder")
  return (
    <div className="relative flex flex-col items-center">
      <div className="h-4 w-[2px] bg-border" aria-hidden />
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-dashed border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary data-[popup-open]:border-primary data-[popup-open]:bg-primary/20 data-[popup-open]:text-primary"
          aria-label={t("addStep")}
        >
          <Plus className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="max-h-80 min-w-56 overflow-y-auto border-border bg-popover"
        >
          {ADDABLE_STEPS.map((tp) => {
            const Icon = STEP_META[tp].icon
            return (
              <DropdownMenuItem key={tp} onClick={() => onPick(tp)}>
                <Icon className="h-4 w-4" />
                {t(`steps.${STEP_META[tp].label}`)}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="h-4 w-[2px] bg-border" aria-hidden />
    </div>
  )
}

// ------------------------------------------------------------
// Per-step config editor
// ------------------------------------------------------------

function ConditionEditor({
  step,
  onChange,
}: {
  step: BuilderStep
  onChange: (s: BuilderStep) => void
}) {
  const t = getEnglish("Automations.builder")
  const cfg = step.step_config
  const set = (patch: Record<string, unknown>) =>
    onChange({ ...step, step_config: editConditionConfig(cfg, patch, browserTimeZone()) })
  const subject = (cfg.subject as string) ?? "tag_presence"
  const timezone = (cfg.timezone as string | undefined) ?? LEGACY_CONDITION_TIMEZONE
  const daysOfWeek = Array.isArray(cfg.days_of_week)
    ? cfg.days_of_week.filter((day): day is number => Number.isInteger(day) && Number(day) >= 0 && Number(day) <= 6)
    : [1, 2, 3, 4, 5]
  const weekdayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]

  return (
    <>
      <FieldBlock label={t("config.subjectLabel")}>
        <select
          value={subject}
          onChange={(e) => {
            const nextSubject = e.target.value
            set({
              subject: nextSubject,
              operand: nextSubject === "previous_interaction" ? "has_previous" : nextSubject === "business_hours" ? "09:00-17:00" : "",
              ...(nextSubject === "business_hours" ? { days_of_week: [1, 2, 3, 4, 5] } : {}),
            })
          }}
          className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
        >
          <option value="tag_presence">{t("config.subjects.tag_presence")}</option>
          <option value="contact_field">{t("config.subjects.contact_field")}</option>
          <option value="message_content">{t("config.subjects.message_content")}</option>
          <option value="time_of_day">{t("config.subjects.time_of_day")}</option>
          <option value="business_hours">{t("config.subjects.business_hours")}</option>
          <option value="previous_interaction">{t("config.subjects.previous_interaction")}</option>
        </select>
      </FieldBlock>
      {subject === "previous_interaction" ? (
        <FieldBlock label={t("config.operandLabel")}>
          <select
            value={(cfg.operand as string) || "has_previous"}
            onChange={(event) => set({ operand: event.target.value })}
            className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
          >
            <option value="has_previous">{t("config.previousInteractionHas")}</option>
            <option value="first">{t("config.previousInteractionFirst")}</option>
          </select>
        </FieldBlock>
      ) : subject !== "message_content" && (
        <FieldBlock label={t("config.operandLabel")}>
          <Input
            placeholder={
              subject === "time_of_day"
                ? t("config.placeholderTime")
                : subject === "business_hours"
                ? t("config.placeholderBusinessHours")
                : subject === "contact_field"
                ? t("config.placeholderContact")
                : subject === "tag_presence"
                ? t("config.placeholderTag")
                : ""
            }
            value={(cfg.operand as string) ?? ""}
            onChange={(e) => set({ operand: e.target.value })}
            className="bg-muted text-foreground"
          />
        </FieldBlock>
      )}
      {(subject === "time_of_day" || subject === "business_hours") && (
        <FieldBlock label={t("config.timezoneLabel")}>
          <Select value={timezone} onValueChange={(v) => v && set({ timezone: v })}>
            <SelectTrigger className="w-full bg-muted text-foreground">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {listTimeZones(timezone).map((zone) => (
                <SelectItem key={zone} value={zone}>
                  {zone}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldBlock>
      )}
      {subject === "business_hours" && (
        <FieldBlock label={t("config.businessDaysLabel")}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {weekdayNames.map((day, index) => (
              <label key={day} className="flex items-center gap-2 text-xs text-foreground">
                <input
                  type="checkbox"
                  checked={daysOfWeek.includes(index)}
                  onChange={(event) => set({ days_of_week: event.target.checked ? [...new Set([...daysOfWeek, index])].sort((a, b) => a - b) : daysOfWeek.filter((value) => value !== index) })}
                  className="accent-primary"
                />
                {t(`config.weekdays.${day}`)}
              </label>
            ))}
          </div>
        </FieldBlock>
      )}
      {(subject === "contact_field" || subject === "message_content") && (
        <FieldBlock label={t("config.valueLabel")}>
          <Input
            value={(cfg.value as string) ?? ""}
            onChange={(e) => set({ value: e.target.value })}
            className="bg-muted text-foreground"
          />
        </FieldBlock>
      )}
    </>
  )
}


function StepEditor({
  step,
  onChange,
}: {
  step: BuilderStep
  onChange: (s: BuilderStep) => void
}) {
  const t = getEnglish("Automations.builder")
  const cfg = step.step_config
  const set = (patch: Record<string, unknown>) =>
    onChange({ ...step, step_config: { ...cfg, ...patch } })

  switch (step.step_type) {
    case "send_message":
      return (
        <FieldBlock label={t("config.messageText")}>
          <Textarea
            value={(cfg.text as string) ?? ""}
            onChange={(e) => set({ text: e.target.value })}
            placeholder={t("config.placeholderMessageText")}
            className="min-h-24 bg-muted text-foreground"
          />
        </FieldBlock>
      )
    case "social_comment_reply":
      return (
        <>
          <FieldBlock label={t("config.commentReplyVisibility")}>
            <select
              value={(cfg.visibility as string) ?? "public"}
              onChange={(event) => set({ visibility: event.target.value })}
              className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
            >
              <option value="public">{t("config.commentPublicReply")}</option>
              <option value="private">{t("config.commentPrivateReply")}</option>
            </select>
          </FieldBlock>
          <FieldBlock label={t("config.commentReplyText")}>
            <Textarea
              value={(cfg.text as string) ?? ""}
              onChange={(event) => set({ text: event.target.value })}
              placeholder={t("config.commentReplyPlaceholder")}
              className="min-h-24 bg-muted text-foreground"
            />
          </FieldBlock>
          <p className="text-[11px] text-muted-foreground">{t("config.commentReplyEligibilityHint")}</p>
        </>
      )
    case "social_mention_reply":
      return (
        <>
          <FieldBlock label={t("config.mentionReplyText")}>
            <Textarea
              value={(cfg.text as string) ?? ""}
              onChange={(event) => set({ text: event.target.value })}
              placeholder={t("config.mentionReplyPlaceholder")}
              className="min-h-24 bg-muted text-foreground"
            />
          </FieldBlock>
          <p className="text-[11px] text-muted-foreground">{t("config.mentionReplyEligibilityHint")}</p>
        </>
      )
    case "send_buttons":
    case "send_list":
      // The whole step_config IS the interactive payload; the shared
      // builder edits it in place (and enforces Meta's limits + preview).
      // `wait_for_reply` rides on the step_config beside the payload. The
      // composer rebuilds the payload from scratch when switching between
      // buttons and list, so re-attach it on every change.
      return (
        <>
          <InteractiveBuilder
            value={asInteractive(cfg)}
            onChange={(payload) =>
              onChange({
                ...step,
                step_config: {
                  ...toStepConfig(payload),
                  ...(cfg.wait_for_reply ? { wait_for_reply: true } : {}),
                },
              })
            }
          />
          <label className="flex items-start gap-2 text-xs text-foreground">
            <input
              type="checkbox"
              checked={cfg.wait_for_reply === true}
              onChange={(e) => set({ wait_for_reply: e.target.checked })}
              className="mt-0.5 h-3.5 w-3.5 accent-primary"
            />
            <span>
              {t("config.waitForReply")}
              <span className="block text-muted-foreground">
                {t("config.waitForReplyHint")}
              </span>
            </span>
          </label>
        </>
      )
    case "send_template":
      return (
        <SendTemplateFields
          templateName={(cfg.template_name as string) ?? ""}
          language={(cfg.language as string) ?? ""}
          onChange={(patch) => set(patch)}
          t={t}
        />
      )
    case "add_internal_note":
      return (
        <FieldBlock label={t("config.internalNoteText")}>
          <Textarea
            value={(cfg.text as string) ?? ""}
            onChange={(e) => set({ text: e.target.value })}
            placeholder={t("config.internalNotePlaceholder")}
            maxLength={2000}
            className="min-h-24"
          />
        </FieldBlock>
      )
    case "send_internal_notification":
      return (
        <>
          <FieldBlock label={t("config.notificationRecipient")}>
            <AgentSelect
              value={(cfg.user_id as string) ?? ""}
              onChange={(v) => set({ user_id: v })}
              t={t}
            />
          </FieldBlock>
          <FieldBlock label={t("config.notificationTitle")}>
            <Input
              value={(cfg.title as string) ?? ""}
              onChange={(e) => set({ title: e.target.value })}
              placeholder={t("config.notificationTitlePlaceholder")}
              maxLength={120}
            />
          </FieldBlock>
          <FieldBlock label={t("config.notificationBody")}>
            <Textarea
              value={(cfg.body as string) ?? ""}
              onChange={(e) => set({ body: e.target.value })}
              placeholder={t("config.notificationBodyPlaceholder")}
              maxLength={1000}
              className="min-h-20"
            />
          </FieldBlock>
        </>
      )
    case "schedule_follow_up":
      return (
        <>
          <FieldBlock label={t("config.followUpTitle")}>
            <Input
              value={(cfg.title as string) ?? ""}
              onChange={(e) => set({ title: e.target.value })}
              placeholder={t("config.followUpTitlePlaceholder")}
              maxLength={200}
            />
          </FieldBlock>
          <div className="grid grid-cols-2 gap-2">
            <FieldBlock label={t("config.amountLabel")}>
              <Input
                type="number"
                min={1}
                max={cfg.unit === "minutes" ? 525600 : cfg.unit === "hours" ? 8760 : 365}
                step={1}
                value={String(cfg.amount ?? 1)}
                onChange={(e) => set({ amount: Number(e.target.value) })}
              />
            </FieldBlock>
            <FieldBlock label={t("config.unitLabel")}>
              <select
                value={(cfg.unit as string) ?? "days"}
                onChange={(e) => set({ unit: e.target.value })}
                className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
              >
                <option value="minutes">{t("config.units.minutes")}</option>
                <option value="hours">{t("config.units.hours")}</option>
                <option value="days">{t("config.units.days")}</option>
              </select>
            </FieldBlock>
          </div>
          <FieldBlock label={t("config.followUpAssignee")}>
            <AgentSelect
              value={(cfg.assigned_to as string) ?? ""}
              onChange={(v) => set({ assigned_to: v })}
              t={t}
            />
          </FieldBlock>
          <p className="text-[11px] text-muted-foreground">{t("config.followUpAssigneeHint")}</p>
        </>
      )
    case "add_tag":
    case "remove_tag":
      return (
        <FieldBlock label={t("config.tagLabel")}>
          <TagSelect
            value={(cfg.tag_id as string) ?? ""}
            onChange={(v) => set({ tag_id: v })}
            t={t}
          />
        </FieldBlock>
      )
    case "assign_conversation":
      return (
        <>
          <FieldBlock label={t("config.modeLabel")}>
            <select
              value={(cfg.mode as string) ?? "round_robin"}
              onChange={(e) => set({ mode: e.target.value })}
              className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
            >
              <option value="round_robin">{t("config.modes.round_robin")}</option>
              <option value="specific">{t("config.modes.specific")}</option>
            </select>
          </FieldBlock>
          {cfg.mode === "specific" && (
            <FieldBlock label={t("config.agentLabel")}>
              <AgentSelect
                value={(cfg.agent_id as string) ?? ""}
                onChange={(v) => set({ agent_id: v })}
                t={t}
              />
            </FieldBlock>
          )}
        </>
      )
    case "update_contact_field":
      return (
        <>
          <FieldBlock label={t("config.fieldLabel")}>
            <ContactFieldSelect
              value={(cfg.field as string) ?? "name"}
              onChange={(v) => set({ field: v })}
              t={t}
            />
          </FieldBlock>
          <FieldBlock label={t("config.valueLabel")}>
            <Input
              value={(cfg.value as string) ?? ""}
              onChange={(e) => set({ value: e.target.value })}
              placeholder={t.raw("config.placeholderValue")}
              className="bg-muted text-foreground"
            />
          </FieldBlock>
        </>
      )
    case "create_deal":
      return (
        <>
          <DealPipelineFields
            pipelineId={(cfg.pipeline_id as string) ?? ""}
            stageId={(cfg.stage_id as string) ?? ""}
            onChange={(patch) => set(patch)}
            t={t}
          />
          <FieldBlock label={t("config.titleLabel")}>
            <Input
              value={(cfg.title as string) ?? ""}
              onChange={(e) => set({ title: e.target.value })}
              className="bg-muted text-foreground"
            />
          </FieldBlock>
          <FieldBlock label={t("config.valueLabel")}>
            <Input
              type="number"
              value={(cfg.value as number) ?? 0}
              onChange={(e) => set({ value: Number(e.target.value) })}
              className="bg-muted text-foreground"
            />
          </FieldBlock>
        </>
      )
    case "update_deal_stage":
      return (
        <>
        <DealPipelineFields
          pipelineId={(cfg.pipeline_id as string) ?? ""}
          stageId={(cfg.stage_id as string) ?? ""}
          onChange={(patch) => set(patch)}
          t={t}
        />
        <p className="text-xs text-muted-foreground">{t("config.updateDealStageHint")}</p>
        </>
      )
    case "wait":
      return (
        <div className="grid grid-cols-2 gap-2">
          <FieldBlock label={t("config.amountLabel")}>
            <Input
              type="number"
              min={1}
              value={(cfg.amount as number) ?? 1}
              onChange={(e) => set({ amount: Math.max(1, Number(e.target.value)) })}
              className="bg-muted text-foreground"
            />
          </FieldBlock>
          <FieldBlock label={t("config.unitLabel")}>
            <select
              value={(cfg.unit as string) ?? "hours"}
              onChange={(e) => set({ unit: e.target.value })}
              className="w-full rounded-md border border-border bg-muted px-2 py-1.5 text-sm text-foreground"
            >
              <option value="minutes">{t("config.units.minutes")}</option>
              <option value="hours">{t("config.units.hours")}</option>
              <option value="days">{t("config.units.days")}</option>
            </select>
          </FieldBlock>
        </div>
      )
    case "condition":
      return <ConditionEditor step={step} onChange={onChange} />
    case "send_webhook":
      return (
        <>
          <FieldBlock label={t("config.urlLabel")}>
            <Input
              value={(cfg.url as string) ?? ""}
              onChange={(e) => set({ url: e.target.value })}
              className="bg-muted text-foreground"
            />
          </FieldBlock>
          <FieldBlock label={t("config.bodyTemplateLabel")}>
            <Textarea
              value={(cfg.body_template as string) ?? ""}
              onChange={(e) => set({ body_template: e.target.value })}
              className="min-h-20 bg-muted font-mono text-xs text-foreground"
            />
          </FieldBlock>
        </>
      )
    case "close_conversation":
      return (
        <p className="text-xs text-muted-foreground">
          {t("config.closeConversationHint", { defaultValue: "Sets the conversation status to \"closed\". No configuration needed." })}
        </p>
      )
    default:
      return null
  }
}

function FieldBlock({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-2 last:mb-0">
      <label className="mb-1 block text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  )
}

function previewFor(
  step: BuilderStep,
  t: ReturnType<typeof getEnglish>,
): string {
  switch (step.step_type) {
    case "send_message":
      return (step.step_config.text as string) || t("preview.noText")
    case "add_internal_note":
      return (step.step_config.text as string) || t("preview.noText")
    case "send_internal_notification":
      return (step.step_config.title as string) || t("preview.noText")
    case "schedule_follow_up":
      {
        const unit = (step.step_config.unit as string | undefined) ?? "days"
        const unitLabel = ["minutes", "hours", "days"].includes(unit)
          ? t(`preview.units.${unit}`)
          : unit
      return t("preview.followUp", {
        title: (step.step_config.title as string) || t("preview.noText"),
        amount: String(step.step_config.amount ?? "?"),
        unit: unitLabel,
      })
      }
    case "send_buttons":
    case "send_list": {
      const preview =
        interactivePayloadPreviewText(asInteractive(step.step_config)) || t("preview.noBody")
      return step.step_config.wait_for_reply
        ? t("preview.withWaitForReply", { preview })
        : preview
    }
    case "send_template":
      return (step.step_config.template_name as string) || t("preview.pickTemplate")
    case "wait": {
      const unit = (step.step_config.unit as string | undefined) ?? ""
      const unitLabel =
        unit === "minutes" || unit === "hours" || unit === "days"
          ? t(`preview.units.${unit}`)
          : unit
      return t("preview.wait", {
        amount: String(step.step_config.amount ?? "?"),
        unit: unitLabel,
      })
    }
    case "condition": {
      const subject = String(step.step_config.subject ?? "?")
      const label = ["tag_presence", "contact_field", "message_content", "time_of_day", "business_hours", "previous_interaction"].includes(subject)
        ? t(`config.subjects.${subject}`)
        : subject
      return t("preview.when", { subject: label })
    }
    case "send_webhook":
      return (step.step_config.url as string) || t("preview.noUrl")
    case "social_comment_reply":
      return (step.step_config.text as string) || t("preview.noText")
    case "social_mention_reply":
      return (step.step_config.text as string) || t("preview.noText")
    default:
      return ""
  }
}

// ------------------------------------------------------------
// Serialize builder tree → API payload (flattened shape)
// ------------------------------------------------------------

interface ApiStep {
  id?: string
  step_type: string
  step_config: Record<string, unknown>
  branches?: { yes?: ApiStep[]; no?: ApiStep[] }
}

export function toApiSteps(steps: BuilderStep[]): ApiStep[] {
  return steps.map((s) => ({
    ...(s.id ? { id: s.id } : {}),
    step_type: s.step_type,
    step_config: s.step_config,
    branches: s.branches
      ? { yes: toApiSteps(s.branches.yes), no: toApiSteps(s.branches.no) }
      : undefined,
  }))
}

/**
 * Convert server-returned step tree (from loadStepsTree) into the
 * builder-local shape with client ids.
 */
export interface ServerStepNode {
  id: string
  step_type: string
  step_config: Record<string, unknown>
  branches: { yes: ServerStepNode[]; no: ServerStepNode[] }
}

export function fromServerSteps(nodes: ServerStepNode[]): BuilderStep[] {
  return nodes.map((n) => ({
    cid: cid(),
    id: n.id,
    step_type: n.step_type as AutomationStepType,
    step_config: n.step_config ?? {},
    branches:
      n.step_type === "condition"
        ? {
            yes: fromServerSteps(n.branches?.yes ?? []),
            no: fromServerSteps(n.branches?.no ?? []),
          }
        : undefined,
  }))
}
