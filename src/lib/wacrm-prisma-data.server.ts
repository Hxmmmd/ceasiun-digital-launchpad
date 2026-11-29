import "server-only";

import { prisma } from "@/lib/prisma";
import { Prisma } from "../../generated/prisma/client";
import { hasMinRole, type AccountRole } from "@wacrm/lib/auth/roles";
import { teamRoleCeiling } from "@wacrm/lib/auth/team-role-map";
import {
  PrismaQueryBuilder,
  type PrismaQueryRequest,
  type QueryFilter,
  type SupabaseStyleResult,
} from "@wacrm/lib/prisma-data/query";

export interface WacrmDataIdentity {
  teamUserId: string;
  teamRole: string;
  accountId: string;
  accountRole: AccountRole;
  system?: boolean;
}

const TABLE_MODELS: Record<string, string> = {
  accounts: "WacrmAccounts",
  ai_configs: "WacrmAiConfigs",
  ai_knowledge_chunks: "WacrmAiKnowledgeChunks",
  ai_knowledge_documents: "WacrmAiKnowledgeDocuments",
  ai_usage_log: "WacrmAiUsageLog",
  api_keys: "WacrmApiKeys",
  automation_logs: "WacrmAutomationLogs",
  automation_pending_executions: "WacrmAutomationPendingExecutions",
  automation_steps: "WacrmAutomationSteps",
  automations: "WacrmAutomations",
  broadcast_recipients: "WacrmBroadcastRecipients",
  broadcasts: "WacrmBroadcasts",
  contact_custom_values: "WacrmContactCustomValues",
  contact_notes: "WacrmContactNotes",
  contact_tags: "WacrmContactTags",
  contacts: "WacrmContacts",
  conversations: "WacrmConversations",
  social_comments: "WacrmSocialComment",
  instagram_mentions: "WacrmInstagramMention",
  custom_fields: "WacrmCustomFields",
  deals: "WacrmDeals",
  flow_nodes: "WacrmFlowNodes",
  flow_run_events: "WacrmFlowRunEvents",
  flow_runs: "WacrmFlowRuns",
  flows: "WacrmFlows",
  member_presence: "WacrmMemberPresence",
  message_reactions: "WacrmMessageReactions",
  message_templates: "WacrmMessageTemplates",
  messages: "WacrmMessages",
  notifications: "WacrmNotifications",
  pending_message_statuses: "WacrmPendingMessageStatuses",
  pipeline_stages: "WacrmPipelineStages",
  pipelines: "WacrmPipelines",
  quick_replies: "WacrmQuickReplies",
  tags: "WacrmTags",
  webhook_endpoints: "WacrmWebhookEndpoints",
  whatsapp_config: "WacrmWhatsappConfig",
};

const SETTINGS_TABLES = new Set([
  "accounts", "ai_configs", "ai_knowledge_documents",
  "api_keys", "automations", "automation_steps", "custom_fields", "flows",
  "flow_nodes", "message_templates", "pipelines", "pipeline_stages", "quick_replies",
  "tags", "webhook_endpoints", "whatsapp_config",
]);

const snakeToCamel = (value: string) => value.replace(/_([a-z0-9])/g, (_, char: string) => char.toUpperCase());
const camelToSnake = (value: string) => value.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);

function tableMeta(table: string) {
  const modelName = TABLE_MODELS[table];
  if (!modelName) throw new Error(`Unsupported CRM table: ${table}`);
  const runtimeModel = (prisma as unknown as { _runtimeDataModel?: { models?: Record<string, { fields: { name: string; kind: string; type: string }[] }> } })._runtimeDataModel?.models?.[modelName];
  if (!runtimeModel) throw new Error(`Prisma model is unavailable for ${table}.`);
  const scalarFields = runtimeModel.fields.filter((field) => field.kind === "scalar");
  return {
    delegate: (prisma as unknown as Record<string, any>)[snakeToCamel(modelName)],
    fieldTypes: new Map(scalarFields.map((field) => [field.name, field.type])),
  };
}

function coerceValue(value: unknown, field: string, fieldType: string) {
  if (value == null) return value;
  if (fieldType === "DateTime" && typeof value === "string") return new Date(value);
  if (fieldType === "Json" && typeof value === "string") {
    try { return JSON.parse(value); } catch { return value; }
  }
  if (field.endsWith("At") && typeof value === "string" && !Number.isNaN(Date.parse(value))) {
    return new Date(value);
  }
  return value;
}

function scalarSelection(select: string | undefined, fieldTypes: Map<string, string>) {
  if (!select || select.trim() === "*") return undefined;
  const fields: Record<string, true> = {};
  for (const raw of select.split(",")) {
    const token = raw.trim();
    if (!token || token.includes("(") || token.includes("!")) continue;
    const actual = token.includes(":") ? token.split(":", 2)[1].trim() : token;
    const field = snakeToCamel(actual);
    if (fieldTypes.has(field)) fields[field] = true;
  }
  return Object.keys(fields).length ? fields : undefined;
}

function makeOperator(filter: QueryFilter, field: string, fieldType: string) {
  let value = coerceValue(filter.value, field, fieldType);
  let condition: unknown;
  switch (filter.operator) {
    case "eq": case "is": condition = value; break;
    case "neq": condition = { not: value }; break;
    case "gt": condition = { gt: value }; break;
    case "gte": condition = { gte: value }; break;
    case "lt": condition = { lt: value }; break;
    case "lte": condition = { lte: value }; break;
    case "in": condition = { in: Array.isArray(value) ? value : [] }; break;
    case "like": case "ilike": {
      const rawPattern = String(value ?? "").replaceAll("*", "%");
      const startsWildcard = rawPattern.startsWith("%");
      const endsWildcard = rawPattern.endsWith("%");
      const pattern = rawPattern.replace(/^%+|%+$/g, "").replaceAll("%", "");
      const match = startsWildcard && endsWildcard ? { contains: pattern }
        : startsWildcard ? { endsWith: pattern }
        : endsWildcard ? { startsWith: pattern }
        : { equals: pattern };
      condition = { ...match, ...(filter.operator === "ilike" ? { mode: "insensitive" } : {}) };
      break;
    }
    case "contains":
      condition = Array.isArray(value) ? { hasEvery: value } : { contains: value };
      break;
    case "overlaps": condition = { hasSome: Array.isArray(value) ? value : [value] }; break;
    default: condition = value;
  }
  return filter.negate ? { not: condition } : condition;
}

function parseOrExpression(expression: string, fieldTypes: Map<string, string>) {
  const clauses = expression.split(",").flatMap((part) => {
    const pieces = part.trim().split(".");
    if (pieces.length < 3) return [];
    const column = snakeToCamel(pieces.shift()!);
    const operator = pieces.shift() as QueryFilter["operator"];
    const fieldType = fieldTypes.get(column);
    if (!fieldType || !["eq", "neq", "gt", "gte", "lt", "lte", "like", "ilike", "is"].includes(operator)) return [];
    let value: unknown = pieces.join(".");
    if (value === "null") value = null;
    else if (value === "true") value = true;
    else if (value === "false") value = false;
    else if (/^-?\d+(?:\.\d+)?$/.test(String(value))) value = Number(value);
    return [{ [column]: makeOperator({ column, operator, value }, column, fieldType) }];
  });
  return clauses.length ? clauses : null;
}

function buildWhere(request: PrismaQueryRequest, identity: WacrmDataIdentity, fieldTypes: Map<string, string>) {
  const clauses: Record<string, unknown>[] = [];
  if (!identity.system && identity.accountId && fieldTypes.has("accountId")) clauses.push({ accountId: identity.accountId });
  for (const filter of request.filters) {
    if (filter.column === "$or") {
      const alternatives = parseOrExpression(String(filter.value), fieldTypes);
      if (alternatives) clauses.push({ OR: alternatives });
      continue;
    }
    const field = snakeToCamel(filter.column);
    const fieldType = fieldTypes.get(field);
    if (!fieldType) throw new Error(`Unknown CRM field: ${request.table}.${filter.column}`);
    clauses.push({ [field]: makeOperator(filter, field, fieldType) });
  }
  return clauses.length > 1 ? { AND: clauses } : clauses[0] ?? {};
}

export async function prepareTenantQuery(request: PrismaQueryRequest, identity: WacrmDataIdentity): Promise<PrismaQueryRequest> {
  if (identity.system || request.table === "profiles") return request;
  const scoped = structuredClone(request);
  const { fieldTypes } = tableMeta(request.table);
  if (!fieldTypes.has("accountId")) {
    const childTable: Record<string, { field: string; parent: "contacts" | "conversations" | "pipelines" | "broadcasts" | "automations" | "flows" | "flowRuns" }> = {
      contact_tags: { field: "contactId", parent: "contacts" },
      contact_custom_values: { field: "contactId", parent: "contacts" },
      messages: { field: "conversationId", parent: "conversations" },
      message_reactions: { field: "conversationId", parent: "conversations" },
      pipeline_stages: { field: "pipelineId", parent: "pipelines" },
      broadcast_recipients: { field: "broadcastId", parent: "broadcasts" },
      automation_steps: { field: "automationId", parent: "automations" },
      flow_nodes: { field: "flowId", parent: "flows" },
      flow_run_events: { field: "flowRunId", parent: "flowRuns" },
    };
    const child = childTable[request.table];
    if (child) {
      const parentIds = await (async () => {
        switch (child.parent) {
          case "contacts": return (await prisma.wacrmContacts.findMany({ where: { accountId: identity.accountId }, select: { id: true } })).map((row) => row.id);
          case "conversations": return (await prisma.wacrmConversations.findMany({ where: { accountId: identity.accountId }, select: { id: true } })).map((row) => row.id);
          case "pipelines": return (await prisma.wacrmPipelines.findMany({ where: { accountId: identity.accountId }, select: { id: true } })).map((row) => row.id);
          case "broadcasts": return (await prisma.wacrmBroadcasts.findMany({ where: { accountId: identity.accountId }, select: { id: true } })).map((row) => row.id);
          case "automations": return (await prisma.wacrmAutomations.findMany({ where: { accountId: identity.accountId }, select: { id: true } })).map((row) => row.id);
          case "flows": return (await prisma.wacrmFlows.findMany({ where: { accountId: identity.accountId }, select: { id: true } })).map((row) => row.id);
          case "flowRuns": return (await prisma.wacrmFlowRuns.findMany({ where: { accountId: identity.accountId }, select: { id: true } })).map((row) => row.id);
        }
      })();
      scoped.filters.push({ column: child.field, operator: "in", value: parentIds });
    }
  }

  // The former PostgREST API accepted these explicit inner-join filters.
  // Resolve them to scoped id lists; never let relation syntax bypass the
  // account boundary in the Prisma compatibility endpoint.
  for (const filter of [...scoped.filters]) {
    if (filter.column === "conversations.account_id" && request.table === "messages") {
      scoped.filters = scoped.filters.filter((item) => item !== filter);
      if (filter.value !== identity.accountId) scoped.filters.push({ column: "conversation_id", operator: "in", value: [] });
    } else if (filter.column === "broadcasts.account_id" && request.table === "broadcast_recipients") {
      scoped.filters = scoped.filters.filter((item) => item !== filter);
      if (filter.value !== identity.accountId) scoped.filters.push({ column: "broadcast_id", operator: "in", value: [] });
    } else if (filter.column === "tag_filter.tag_id" && request.table === "contacts") {
      scoped.filters = scoped.filters.filter((item) => item !== filter);
      const contactLinks = await prisma.wacrmContactTags.findMany({
        where: {
          tagId: String(filter.value),
          ...(identity.system ? {} : { contacts: { accountId: identity.accountId } }),
        },
        select: { contactId: true },
      });
      scoped.filters.push({ column: "id", operator: "in", value: contactLinks.map((row) => row.contactId) });
    }
  }
  return scoped;
}

function mapRow(row: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(row).map(([key, value]) => [camelToSnake(key), value]));
}

function splitSelection(selection: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < selection.length; index += 1) {
    const char = selection[index];
    if (char === "(") depth += 1;
    else if (char === ")") depth = Math.max(0, depth - 1);
    else if (char === "," && depth === 0) {
      parts.push(selection.slice(start, index).trim());
      start = index + 1;
    }
  }
  const finalPart = selection.slice(start).trim();
  if (finalPart) parts.push(finalPart);
  return parts;
}

function selectedRelation(selection: string | undefined, alias: string) {
  if (!selection) return null;
  const token = splitSelection(selection).find((part) => {
    const open = part.indexOf("(");
    if (open < 0 || !part.endsWith(")")) return false;
    const head = part.slice(0, open).split("!", 1)[0];
    return (head.includes(":") ? head.split(":", 1)[0] : head) === alias;
  });
  if (!token) return null;
  const open = token.indexOf("(");
  const head = token.slice(0, open).split("!", 1)[0];
  const [name, relation] = head.includes(":") ? head.split(":", 2) : [head, head];
  return { name, relation, fields: token.slice(open + 1, -1) };
}

function projectRelation(row: Record<string, unknown>, selection: string) {
  if (splitSelection(selection).includes("*")) return row;
  const result: Record<string, unknown> = {};
  for (const token of splitSelection(selection)) {
    const nested = selectedRelation(token, token.slice(0, token.indexOf("(")));
    if (nested) {
      const value = row[nested.relation] ?? row[nested.name];
      if (value && typeof value === "object" && !Array.isArray(value)) {
        result[nested.name] = projectRelation(value as Record<string, unknown>, nested.fields);
      } else {
        result[nested.name] = value ?? null;
      }
      continue;
    }
    const [alias, field] = token.includes(":") ? token.split(":", 2).map((part) => part.trim()) : [token, token];
    if (Object.hasOwn(row, field)) result[alias] = row[field];
  }
  return result;
}

export async function attachSelectedRelations(
  table: string,
  selection: string | undefined,
  rows: Record<string, unknown>[],
  identity: Pick<WacrmDataIdentity, "accountId" | "system">,
) {
  if (!selection || rows.length === 0) return rows;
  const accountScope = identity.system ? {} : { accountId: identity.accountId };

  if (table === "contact_tags" && selectedRelation(selection, "tags")) {
    const tagIds = [...new Set(rows.map((row) => row.tag_id).filter((id): id is string => typeof id === "string"))];
    const tags = tagIds.length ? await prisma.wacrmTags.findMany({ where: { id: { in: tagIds }, ...accountScope } }) : [];
    const byId = new Map(tags.map((tag) => [tag.id, mapRow(tag)]));
    const relation = selectedRelation(selection, "tags")!;
    return rows.map((row) => ({
      ...row,
      [relation.name]: byId.has(String(row.tag_id))
        ? projectRelation(byId.get(String(row.tag_id))!, relation.fields)
        : null,
    }));
  }

  if (table === "contacts" && selectedRelation(selection, "contact_tags")) {
    const contactIds = rows.map((row) => String(row.id));
    const links = await prisma.wacrmContactTags.findMany({
      where: { contactId: { in: contactIds }, ...(identity.system ? {} : { contacts: { accountId: identity.accountId } }) },
    });
    const tagIds = [...new Set(links.map((row) => row.tagId))];
    const tags = tagIds.length ? await prisma.wacrmTags.findMany({ where: { id: { in: tagIds }, ...accountScope } }) : [];
    const byId = new Map(tags.map((tag) => [tag.id, mapRow(tag)]));
    const byContact = new Map<string, Record<string, unknown>[]>();
    const contactTagRelation = selectedRelation(selection, "contact_tags")!;
    const tagRelation = selectedRelation(contactTagRelation.fields, "tags");
    for (const link of links) {
      const tag = byId.get(link.tagId);
      byContact.set(link.contactId, [
        ...(byContact.get(link.contactId) ?? []),
        { ...(tagRelation && tag ? { [tagRelation.name]: projectRelation(tag, tagRelation.fields) } : {}) },
      ]);
    }
    return rows.map((row) => ({ ...row, [contactTagRelation.name]: byContact.get(String(row.id)) ?? [] }));
  }

  const contactRelation = selectedRelation(selection, "contact");
  if (contactRelation && ["deals", "conversations", "broadcast_recipients", "automation_logs", "notifications"].includes(table)) {
    const contactIds = [...new Set(rows.map((row) => row.contact_id).filter((id): id is string => typeof id === "string"))];
    const contacts = contactIds.length ? await prisma.wacrmContacts.findMany({ where: { id: { in: contactIds }, ...accountScope } }) : [];
    const byId = new Map(contacts.map((contact) => [contact.id, mapRow(contact)]));
    rows = rows.map((row) => ({
      ...row,
      [contactRelation.name]: byId.has(String(row.contact_id))
        ? projectRelation(byId.get(String(row.contact_id))!, contactRelation.fields)
        : null,
    }));
  }

  const conversationRelation = selectedRelation(selection, "conversations");
  if (table === "messages" && conversationRelation) {
    const conversationIds = [...new Set(rows.map((row) => row.conversation_id).filter((id): id is string => typeof id === "string"))];
    const conversations = conversationIds.length ? await prisma.wacrmConversations.findMany({
      where: { id: { in: conversationIds }, ...accountScope },
      select: { id: true, contactId: true },
    }) : [];
    const contactIds = [...new Set(conversations.map((conversation) => conversation.contactId))];
    const contacts = contactIds.length ? await prisma.wacrmContacts.findMany({
      where: { id: { in: contactIds }, ...accountScope },
    }) : [];
    const contactsById = new Map(contacts.map((contact) => [contact.id, mapRow(contact)]));
    const relation = selectedRelation(conversationRelation.fields, "contacts");
    const conversationsById = new Map(conversations.map((conversation) => {
      const conversationRow = mapRow(conversation);
      const contact = contactsById.get(conversationRow.contact_id as string);
      return [conversation.id, {
        ...projectRelation(conversationRow, conversationRelation.fields),
        ...(relation ? { [relation.name]: contact ? projectRelation(contact, relation.fields) : null } : {}),
      }];
    }));
    rows = rows.map((row) => ({
      ...row,
      [conversationRelation.name]: conversationsById.get(String(row.conversation_id)) ?? null,
    }));
  }

  const stageRelation = selectedRelation(selection, "stage");
  if (table === "deals" && stageRelation) {
    const stageIds = [...new Set(rows.map((row) => row.stage_id).filter((id): id is string => typeof id === "string"))];
    const stages = stageIds.length ? await prisma.wacrmPipelineStages.findMany({
      where: { id: { in: stageIds }, pipelines: accountScope },
    }) : [];
    const byId = new Map(stages.map((stage) => [stage.id, mapRow(stage)]));
    rows = rows.map((row) => ({
      ...row,
      [stageRelation.name]: byId.has(String(row.stage_id))
        ? projectRelation(byId.get(String(row.stage_id))!, stageRelation.fields)
        : null,
    }));
  }

  const automationRelation = selectedRelation(selection, "automation");
  if (table === "automation_logs" && automationRelation) {
    const automationIds = [...new Set(rows.map((row) => row.automation_id).filter((id): id is string => typeof id === "string"))];
    const automations = automationIds.length ? await prisma.wacrmAutomations.findMany({
      where: { id: { in: automationIds }, ...accountScope },
    }) : [];
    const byId = new Map(automations.map((automation) => [automation.id, mapRow(automation)]));
    rows = rows.map((row) => ({
      ...row,
      [automationRelation.name]: byId.has(String(row.automation_id))
        ? projectRelation(byId.get(String(row.automation_id))!, automationRelation.fields)
        : null,
    }));
  }

  const assigneeRelation = selectedRelation(selection, "assignee");
  if (table === "deals" && assigneeRelation?.relation === "profiles") {
    const userIds = [...new Set(rows.map((row) => row.assigned_to).filter((id): id is string => typeof id === "string"))];
    const users = userIds.length ? await prisma.user.findMany({ where: { id: { in: userIds }, isActive: true }, select: { id: true, name: true, email: true, image: true, role: true, createdAt: true } }) : [];
    const byId = new Map(users.flatMap((user) => {
      const role = teamRoleCeiling(user.role);
      if (!role) return [];
      return [[user.id, { id: user.id, user_id: user.id, full_name: user.name, email: user.email, avatar_url: user.image, role, account_id: null, account_role: role, created_at: user.createdAt.toISOString(), beta_features: [] }] as const];
    }));
    rows = rows.map((row) => {
      const assignee = byId.get(String(row.assigned_to));
      return { ...row, [assigneeRelation.name]: assignee ? projectRelation(assignee, assigneeRelation.fields) : null };
    });
  }
  return rows;
}

function mapData(
  values: Record<string, unknown>,
  fieldTypes: Map<string, string>,
  identity: WacrmDataIdentity,
  insert: boolean,
) {
  const result: Record<string, unknown> = {};
  for (const [column, rawValue] of Object.entries(values)) {
    const field = snakeToCamel(column);
    if (!identity.system && !insert && field === "userId") continue;
    const fieldType = fieldTypes.get(field);
    if (!fieldType) throw new Error(`Unknown CRM field: ${column}`);
    result[field] = coerceValue(rawValue, field, fieldType);
  }
  if (!identity.system && identity.accountId && fieldTypes.has("accountId")) result.accountId = identity.accountId;
  if (insert && !identity.system && fieldTypes.has("userId")) result.userId = identity.teamUserId;
  return result;
}

async function assertTeamActorReferences(rows: Record<string, unknown>[], identity: WacrmDataIdentity) {
  if (identity.system) return;
  const actorKeys = new Set(["assignedAgentId", "assignedTo", "handoffAgentId", "createdBy", "actorUserId"]);
  const ids = new Set<string>();
  for (const row of rows) {
    for (const key of actorKeys) if (typeof row[key] === "string" && row[key]) ids.add(row[key] as string);
    if (row.senderType === "agent" && typeof row.senderId === "string") ids.add(row.senderId);
  }
  if (!ids.size) return;
  const users = await prisma.user.findMany({ where: { id: { in: [...ids] }, isActive: true }, select: { id: true, role: true } });
  const permitted = new Set(users.filter((user) => teamRoleCeiling(user.role)).map((user) => user.id));
  const invalid = [...ids].find((id) => !permitted.has(id));
  if (invalid) throw new Error("CRM assignments must reference an active Team user with Customer Operations access.");
}

export async function assertDealConversationReferences(
  references: Array<{ contactId?: unknown; conversationId?: unknown }>,
  identity: WacrmDataIdentity,
) {
  if (identity.system) return;
  for (const reference of references) {
    if (reference.conversationId == null) continue;
    if (typeof reference.conversationId !== "string" || typeof reference.contactId !== "string" || !reference.contactId) {
      throw new Error("A linked conversation must belong to the deal's contact.");
    }
    const conversation = await prisma.wacrmConversations.findFirst({
      where: { id: reference.conversationId, accountId: identity.accountId, contactId: reference.contactId },
      select: { id: true },
    });
    if (!conversation) throw new Error("A linked conversation must belong to the same account and contact.");
  }
}

function requireWriteRole(table: string, action: PrismaQueryRequest["action"], role: AccountRole) {
  if (action === "select") return;
  const minimum = SETTINGS_TABLES.has(table) ? "admin" : "agent";
  if (!hasMinRole(role, minimum)) throw new Error("Your Team role does not allow this Customer Operations change.");
  if (action === "delete" && table === "accounts" && role !== "owner") {
    throw new Error("Only the Team Super Admin can delete the shared CRM workspace.");
  }
}

function knownError(error: unknown): SupabaseStyleResult {
  const cause = error as { message?: string; code?: string };
  return { data: null, error: { message: cause.message ?? "The CRM request failed.", code: cause.code } };
}

export async function executeWacrmPrismaQuery(
  request: PrismaQueryRequest,
  identity: WacrmDataIdentity,
): Promise<SupabaseStyleResult> {
  try {
    // WACRM's former `profiles` table doubled as its auth-user directory.
    // Expose the existing Team users through that read shape so legacy CRM
    // assignment/profile screens never consult Supabase Auth or its profiles.
    if (request.table === "profiles") {
      if (request.action === "update") {
        const target = request.filters.find((filter) => filter.column === "user_id" || filter.column === "id");
        if (!identity.teamUserId || !target || target.value !== identity.teamUserId) {
          return { data: null, error: { message: "Team profile updates are limited to the signed-in user." } };
        }
        const input = (request.values ?? {}) as Record<string, unknown>;
        const data: { name?: string; image?: string | null } = {};
        if (typeof input.full_name === "string") data.name = input.full_name;
        if (typeof input.avatar_url === "string" || input.avatar_url === null) data.image = input.avatar_url as string | null;
        const updated = await prisma.user.update({ where: { id: identity.teamUserId }, data, select: { id: true } });
        return { data: request.select ? { id: updated.id, user_id: updated.id } : null, error: null, count: 1 };
      }
      if (request.action !== "select") {
        return { data: null, error: { message: "Team profiles cannot be created or deleted from Customer Operations." } };
      }
      const candidates = await prisma.user.findMany({
        where: { isActive: true },
        select: { id: true, name: true, email: true, image: true, role: true, createdAt: true },
      });
      const requestedAccountId = request.filters.find((filter) => filter.column === "account_id" && filter.operator === "eq")?.value;
      let rows = candidates.flatMap((user) => {
        const role = teamRoleCeiling(user.role);
        if (!role) return [];
        return [{
          id: user.id,
          user_id: user.id,
          full_name: user.name,
          email: user.email,
          avatar_url: user.image,
          role,
          beta_features: [],
          account_id: identity.accountId || (typeof requestedAccountId === "string" ? requestedAccountId : null),
          account_role: role,
          created_at: user.createdAt.toISOString(),
        }];
      });
      for (const filter of request.filters) {
        if (filter.column === "$or") continue;
        const value = filter.value;
        rows = rows.filter((row) => {
          const actual = row[filter.column as keyof typeof row];
          let matches = filter.operator === "in" ? (Array.isArray(value) && value.includes(actual))
            : filter.operator === "neq" ? actual !== value
            : filter.operator === "is" || filter.operator === "eq" ? actual === value
            : true;
          if (filter.negate) matches = !matches;
          return matches;
        });
      }
      const count = request.count ? rows.length : undefined;
      if (request.orders.length) {
        const [{ column, ascending }] = request.orders;
        rows.sort((left, right) => String(left[column as keyof typeof left] ?? "").localeCompare(String(right[column as keyof typeof right] ?? "")) * (ascending ? 1 : -1));
      }
      if (request.head) return { data: null, error: null, count };
      const start = request.range?.[0] ?? 0;
      const end = request.range ? request.range[1] + 1 : start + (request.limit ?? 1000);
      rows = rows.slice(start, end);
      if (request.single === "single" && rows.length !== 1) {
        return { data: null, error: { message: "JSON object requested, multiple (or no) rows returned.", code: "PGRST116" }, count };
      }
      if (request.single === "maybeSingle" && rows.length > 1) {
        return { data: null, error: { message: "JSON object requested, multiple rows returned.", code: "PGRST116" }, count };
      }
      const enriched = await attachSelectedRelations(request.table, request.select, rows, identity);
      const data = request.single ? (enriched[0] ?? null) : enriched;
      return { data, error: null, count };
    }

    requireWriteRole(request.table, request.action, identity.accountRole);
    const { delegate, fieldTypes } = tableMeta(request.table);
    const scopedRequest = await prepareTenantQuery(request, identity);
    const where = buildWhere(scopedRequest, identity, fieldTypes);
    const select = scalarSelection(request.select, fieldTypes);

    if (request.action === "select") {
      const count = request.count ? await delegate.count({ where }) : undefined;
      if (request.head) return { data: null, error: null, count };
      // Prisma's scalar orderBy fields use SortOrder strings. The nested
      // `{ sort, nulls }` is rejected by the generated Prisma client in
      // this app. Keep the PostgREST null placement hint out until the
      // schema/client supports it consistently.
      const orderBy = request.orders.map((order) => ({
        [snakeToCamel(order.column)]: order.ascending ? "asc" : "desc",
      }));
      const skip = request.range?.[0] ?? 0;
      const take = request.limit ?? (request.range ? request.range[1] - request.range[0] + 1 : 1000);
      const rows = await delegate.findMany({ where, select, orderBy, skip, take });
      if (request.single === "single" && rows.length !== 1) {
        return { data: null, error: { message: "JSON object requested, multiple (or no) rows returned.", code: "PGRST116" }, count };
      }
      if (request.single === "maybeSingle" && rows.length > 1) {
        return { data: null, error: { message: "JSON object requested, multiple rows returned.", code: "PGRST116" }, count };
      }
      const mapped = request.single ? (rows[0] ? [mapRow(rows[0])] : []) : rows.map(mapRow);
      const enriched = await attachSelectedRelations(request.table, request.select, mapped, identity);
      const data = request.single ? (enriched[0] ?? null) : enriched;
      return { data, error: null, count };
    }

    if (request.action === "insert" || request.action === "upsert") {
      const inputRows = Array.isArray(request.values) ? request.values : [request.values ?? {}];
      const data = inputRows.map((row) => mapData(row, fieldTypes, identity, true));
      if (request.table === "deals") await assertDealConversationReferences(data, identity);
      await assertTeamActorReferences(data, identity);
      if (request.action === "upsert") {
        const tableName = TABLE_MODELS[request.table].replace(/^Wacrm/, "").replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`).replace(/^_/, "").toLowerCase();
        const columns = [...new Set(data.flatMap((row) => Object.keys(row)))];
        const conflicts = (request.onConflict ?? "id").split(",").map((column) => snakeToCamel(column.trim()));
        if (!columns.length || conflicts.some((field) => !fieldTypes.has(field))) throw new Error("Invalid CRM upsert target.");
        const sqlColumns = columns.map((field) => Prisma.raw(`"${camelToSnake(field)}"`));
        const sqlConflict = conflicts.map((field) => Prisma.raw(`"${camelToSnake(field)}"`));
        const jsonRows = data.map((row) => Object.fromEntries(Object.entries(row).map(([field, value]) => [camelToSnake(field), value])));
        const mutable = columns.filter((field) => !conflicts.includes(field));
        const conflictAction = request.ignoreDuplicates
          ? Prisma.sql`DO NOTHING`
          : mutable.length
            ? Prisma.sql`DO UPDATE SET ${Prisma.join(mutable.map((field) => Prisma.sql`${Prisma.raw(`"${camelToSnake(field)}"`)} = EXCLUDED.${Prisma.raw(`"${camelToSnake(field)}"`)}`))}`
            : Prisma.sql`DO UPDATE SET ${Prisma.raw(`"${camelToSnake(conflicts[0])}"`)} = EXCLUDED.${Prisma.raw(`"${camelToSnake(conflicts[0])}"`)}`;
        const tableSql = Prisma.raw(`"${tableName}"`);
        const returned = await prisma.$queryRaw<Record<string, unknown>[]>(Prisma.sql`
          INSERT INTO ${tableSql} (${Prisma.join(sqlColumns)})
          SELECT ${Prisma.join(sqlColumns)}
          FROM jsonb_populate_recordset(NULL::${tableSql}, ${JSON.stringify(jsonRows)}::jsonb)
          ON CONFLICT (${Prisma.join(sqlConflict)}) ${conflictAction}
          RETURNING *
        `);
        return { data: request.select ? returned.map(mapRow) : null, error: null, count: returned.length };
      }
      if (data.length > 1) {
        if (request.select) {
          const rows = await delegate.createManyAndReturn({ data, ...(select ? { select } : {}) });
          return { data: rows.map(mapRow), error: null, count: rows.length };
        }
        const result = await delegate.createMany({ data });
        return { data: null, error: null, count: result.count };
      }
      const created = await delegate.create({ data: data[0], ...(select ? { select } : {}) });
      return { data: request.select ? mapRow(created) : null, error: null, count: 1 };
    }

    if (request.action === "update") {
      const data = mapData((request.values ?? {}) as Record<string, unknown>, fieldTypes, identity, false);
      if (request.table === "deals" && (Object.hasOwn(data, "contactId") || Object.hasOwn(data, "conversationId"))) {
        const existingDeals = await delegate.findMany({ where, select: { contactId: true, conversationId: true } });
        await assertDealConversationReferences(existingDeals.map((deal: { contactId: string | null; conversationId: string | null }) => ({
          contactId: Object.hasOwn(data, "contactId") ? data.contactId : deal.contactId,
          conversationId: Object.hasOwn(data, "conversationId") ? data.conversationId : deal.conversationId,
        })), identity);
      }
      await assertTeamActorReferences([data], identity);
      const result = await delegate.updateMany({ where, data });
      if (!request.select) return { data: null, error: null, count: result.count };
      const rows = await delegate.findMany({ where, select, take: request.limit ?? 1000 });
      const enriched = await attachSelectedRelations(request.table, request.select, rows.map(mapRow), identity);
      return { data: enriched, error: null, count: result.count };
    }

    const result = await delegate.deleteMany({ where });
    return { data: null, error: null, count: result.count };
  } catch (error) {
    return knownError(error);
  }
}

/** Whitelisted replacements for the atomic database routines used by WACRM. */
export async function executeWacrmPrismaRpc(
  name: string,
  args: Record<string, unknown>,
  identity: WacrmDataIdentity,
): Promise<SupabaseStyleResult> {
  try {
    const idArg = (key: string) => {
      const value = args[key];
      if (typeof value !== "string" || !value) throw new Error(`Missing ${key}.`);
      return value;
    };
    switch (name) {
      case "next_wacrm_automation_assignee": {
        if (!identity.system) throw new Error("Automation assignment is restricted to the system worker.");
        const accountId = idArg("p_account_id");
        const automationId = idArg("p_automation_id");
        const stepId = idArg("p_step_id");
        const rows = await prisma.$queryRaw<Array<{ assignee_id: string | null }>>`
          SELECT public.next_wacrm_automation_assignee(
            ${accountId}::uuid, ${automationId}::uuid, ${stepId}::uuid
          ) AS assignee_id
        `;
        return { data: rows[0]?.assignee_id ?? null, error: null };
      }
      case "touch_presence": {
        if (!identity.teamUserId || !identity.accountId) throw new Error("A Team session is required.");
        const status = args.p_status ?? "online";
        if (status !== "online" && status !== "away") throw new Error("Invalid presence status.");
        const data = { userId: identity.teamUserId, accountId: identity.accountId, status, lastSeenAt: new Date() };
        await prisma.wacrmMemberPresence.upsert({ where: { userId: identity.teamUserId }, create: data, update: { accountId: identity.accountId, status, lastSeenAt: data.lastSeenAt } });
        return { data: null, error: null };
      }
      case "claim_ai_reply_slot": {
        const id = idArg("conversation_id");
        const max = Math.max(0, Math.floor(Number(args.max_replies)));
        const rows = identity.system
          ? await prisma.$queryRaw<Array<{ id: string }>>`UPDATE conversations SET ai_reply_count = ai_reply_count + 1 WHERE id = ${id}::uuid AND ai_reply_count < ${max} RETURNING id`
          : await prisma.$queryRaw<Array<{ id: string }>>`UPDATE conversations SET ai_reply_count = ai_reply_count + 1 WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid AND ai_reply_count < ${max} RETURNING id`;
        return { data: rows.length > 0, error: null };
      }
      case "match_ai_knowledge_fts": {
        const accountId = String(args.p_account_id ?? identity.accountId);
        if (!identity.system && accountId !== identity.accountId) throw new Error("Knowledge workspace mismatch.");
        const query = String(args.p_query ?? "");
        const take = Math.max(0, Math.min(100, Math.floor(Number(args.p_match_count ?? 5))));
        const rows = await prisma.$queryRaw<Array<{ id: string; content: string; rank: number }>>`SELECT id, content, ts_rank(fts, plainto_tsquery('simple', ${query})) AS rank FROM ai_knowledge_chunks WHERE account_id = ${accountId}::uuid AND fts @@ plainto_tsquery('simple', ${query}) ORDER BY rank DESC LIMIT ${take}`;
        return { data: rows, error: null };
      }
      case "match_ai_knowledge_semantic": {
        const accountId = String(args.p_account_id ?? identity.accountId);
        if (!identity.system && accountId !== identity.accountId) throw new Error("Knowledge workspace mismatch.");
        const embedding = String(args.p_query_embedding ?? "");
        if (!/^\[\s*-?\d/.test(embedding) || !embedding.endsWith("]")) throw new Error("Knowledge embedding is invalid.");
        const take = Math.max(0, Math.min(100, Math.floor(Number(args.p_match_count ?? 5))));
        const rows = await prisma.$queryRaw<Array<{ id: string; content: string; distance: number }>>`SELECT id, content, embedding <=> ${embedding}::vector(1536) AS distance FROM ai_knowledge_chunks WHERE account_id = ${accountId}::uuid AND embedding IS NOT NULL ORDER BY embedding <=> ${embedding}::vector(1536) LIMIT ${take}`;
        return { data: rows, error: null };
      }
      case "filter_contacts_by_tags": {
        const tagIds = Array.isArray(args.p_tag_ids) ? args.p_tag_ids.filter((id): id is string => typeof id === "string") : [];
        if (!tagIds.length) return { data: [], error: null };
        const take = Math.max(0, Math.min(500, Math.floor(Number(args.p_limit ?? 25))));
        const skip = Math.max(0, Math.floor(Number(args.p_offset ?? 0)));
        const search = typeof args.p_search === "string" ? args.p_search.replaceAll("\\_", "_").trim() : "";
        const links = await prisma.wacrmContactTags.findMany({ where: { tagId: { in: tagIds } }, select: { contactId: true } });
        const ids = [...new Set(links.map((link) => link.contactId))];
        const where = {
          id: { in: ids }, accountId: identity.accountId,
          ...(search ? { OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { phone: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ] } : {}),
        };
        const [total, contacts] = await Promise.all([
          prisma.wacrmContacts.count({ where }),
          prisma.wacrmContacts.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "asc" }], skip, take }),
        ]);
        return { data: contacts.map((contact) => ({ contact: mapRow(contact), total_count: total })), error: null };
      }
      case "list_timed_out_flow_runs": {
        const now = args.p_now ? new Date(String(args.p_now)) : new Date();
        const take = Math.max(0, Math.min(1000, Math.floor(Number(args.p_limit ?? 100))));
        const flows = await prisma.wacrmFlows.findMany({ where: identity.system ? {} : { accountId: identity.accountId }, select: { id: true, fallbackPolicy: true } });
        const policies = new Map(flows.map((flow) => [flow.id, flow.fallbackPolicy as Record<string, unknown>]));
        const candidates = await prisma.wacrmFlowRuns.findMany({ where: { ...(identity.system ? {} : { accountId: identity.accountId }), status: "active" }, orderBy: [{ lastAdvancedAt: "asc" }, { id: "asc" }] });
        const rows = candidates.flatMap((run) => {
          const hoursRaw = policies.get(run.flowId)?.on_timeout_hours;
          const hours = typeof hoursRaw === "number" && hoursRaw > 0 ? Math.min(hoursRaw, 87600) : 24;
          const threshold = new Date(now.getTime() - hours * 60 * 60 * 1000);
          return run.lastAdvancedAt <= threshold ? [{ id: run.id, last_advanced_at: run.lastAdvancedAt.toISOString(), fallback_policy: policies.get(run.flowId) ?? {} }] : [];
        });
        return { data: rows.slice(0, take), error: null };
      }
      case "replace_flow_graph": {
        const id = idArg("p_flow_id");
        const nodes = args.p_nodes;
        const flowPatch = args.p_flow;
        if (!Array.isArray(nodes) || !flowPatch || typeof flowPatch !== "object" || Array.isArray(flowPatch)) throw new Error("Flow graph payload is invalid.");
        const patch = mapData(flowPatch as Record<string, unknown>, tableMeta("flows").fieldTypes, identity, false);
        const result = await prisma.$transaction(async (tx) => {
          const where = identity.system ? { id } : { id, accountId: identity.accountId };
          const flow = await tx.wacrmFlows.findFirst({ where, select: { id: true } });
          if (!flow) throw new Error("Flow not found.");
          await tx.wacrmFlowNodes.deleteMany({ where: { flowId: id } });
          if (nodes.length) await tx.wacrmFlowNodes.createMany({ data: nodes.map((raw) => {
            if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Flow node payload is invalid.");
            const node = raw as Record<string, unknown>;
            return { flowId: id, nodeKey: String(node.node_key ?? ""), nodeType: String(node.node_type ?? ""), config: node.config ?? {}, positionX: Number(node.position_x ?? 0), positionY: Number(node.position_y ?? 0) };
          }) });
          if (Object.keys(patch).length) await tx.wacrmFlows.update({ where: { id }, data: patch });
          const remaining = nodes.map((node) => String((node as Record<string, unknown>).node_key ?? ""));
          const cancelled = await tx.wacrmFlowRuns.updateMany({ where: { flowId: id, status: "active", ...(remaining.length ? { currentNodeKey: { notIn: remaining } } : {}) }, data: { status: "cancelled", endedAt: new Date(), endReason: "current_node_removed" } });
          return cancelled.count;
        });
        return { data: result, error: null };
      }
      case "create_broadcast_with_recipients": {
        const accountId = String(args.p_account_id ?? identity.accountId);
        if (!identity.system && accountId !== identity.accountId) throw new Error("Broadcast workspace mismatch.");
        const userId = String(args.p_user_id ?? identity.teamUserId);
        const contactIds = Array.isArray(args.p_contact_ids) ? args.p_contact_ids.filter((id): id is string => typeof id === "string") : [];
        const created = await prisma.$transaction(async (tx) => {
          const broadcast = await tx.wacrmBroadcasts.create({ data: {
            accountId, userId, name: String(args.p_name ?? ""), templateName: String(args.p_template_name ?? ""),
            templateLanguage: String(args.p_template_language ?? "en"), status: "sending", totalRecipients: contactIds.length,
          }, select: { id: true } });
          const recipients = contactIds.length ? await tx.wacrmBroadcastRecipients.createManyAndReturn({ data: contactIds.map((contactId) => ({ broadcastId: broadcast.id, contactId, status: "pending" })), select: { id: true, contactId: true } }) : [];
          return recipients.map((recipient) => ({ broadcast_id: broadcast.id, recipient_id: recipient.id, contact_id: recipient.contactId }));
        });
        return { data: created, error: null };
      }
      case "increment_automation_execution_count": {
        const id = idArg("p_automation_id");
        if (identity.system) await prisma.$executeRaw`UPDATE automations SET execution_count = execution_count + 1, last_executed_at = NOW() WHERE id = ${id}::uuid`;
        else await prisma.$executeRaw`UPDATE automations SET execution_count = execution_count + 1, last_executed_at = NOW() WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid`;
        return { data: null, error: null };
      }
      case "increment_flow_execution_count": {
        const id = idArg("p_flow_id");
        if (identity.system) await prisma.$executeRaw`UPDATE flows SET execution_count = execution_count + 1, last_executed_at = NOW() WHERE id = ${id}::uuid`;
        else await prisma.$executeRaw`UPDATE flows SET execution_count = execution_count + 1, last_executed_at = NOW() WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid`;
        return { data: null, error: null };
      }
      case "bump_conversation_on_inbound": {
        const id = idArg("p_conversation_id");
        const text = String(args.p_last_message_text ?? "");
        if (identity.system) await prisma.$executeRaw`UPDATE conversations SET unread_count = COALESCE(unread_count, 0) + 1, last_message_text = ${text}, last_message_at = NOW(), updated_at = NOW() WHERE id = ${id}::uuid`;
        else await prisma.$executeRaw`UPDATE conversations SET unread_count = COALESCE(unread_count, 0) + 1, last_message_text = ${text}, last_message_at = NOW(), updated_at = NOW() WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid`;
        return { data: null, error: null };
      }
      case "acquire_broadcast_delivery_lease": {
        const id = idArg("p_broadcast_id");
        const rows = identity.system
          ? await prisma.$queryRaw<Array<{ delivery_lease_until: Date }>>`UPDATE broadcasts SET delivery_lease_until = NOW() + INTERVAL '5 minutes' WHERE id = ${id}::uuid AND (delivery_lease_until IS NULL OR delivery_lease_until < NOW()) AND (delivery_locked_at IS NULL OR delivery_locked_at < NOW() - INTERVAL '30 minutes') RETURNING delivery_lease_until`
          : await prisma.$queryRaw<Array<{ delivery_lease_until: Date }>>`UPDATE broadcasts SET delivery_lease_until = NOW() + INTERVAL '5 minutes' WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid AND (delivery_lease_until IS NULL OR delivery_lease_until < NOW()) AND (delivery_locked_at IS NULL OR delivery_locked_at < NOW() - INTERVAL '30 minutes') RETURNING delivery_lease_until`;
        return { data: rows[0]?.delivery_lease_until?.toISOString() ?? null, error: null };
      }
      case "renew_broadcast_delivery_lease": {
        const id = idArg("p_broadcast_id");
        const held = new Date(idArg("p_held"));
        if (Number.isNaN(held.getTime())) throw new Error("Invalid held lease.");
        const rows = identity.system
          ? await prisma.$queryRaw<Array<{ delivery_lease_until: Date }>>`UPDATE broadcasts SET delivery_lease_until = NOW() + INTERVAL '5 minutes' WHERE id = ${id}::uuid AND delivery_lease_until = ${held} RETURNING delivery_lease_until`
          : await prisma.$queryRaw<Array<{ delivery_lease_until: Date }>>`UPDATE broadcasts SET delivery_lease_until = NOW() + INTERVAL '5 minutes' WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid AND delivery_lease_until = ${held} RETURNING delivery_lease_until`;
        return { data: rows[0]?.delivery_lease_until?.toISOString() ?? null, error: null };
      }
      case "broadcast_delivery_in_flight": {
        const id = idArg("p_broadcast_id");
        const rows = identity.system
          ? await prisma.$queryRaw<Array<{ active: boolean }>>`SELECT COALESCE((SELECT delivery_locked_at > NOW() - INTERVAL '30 minutes' OR delivery_lease_until > NOW() FROM broadcasts WHERE id = ${id}::uuid), FALSE) AS active`
          : await prisma.$queryRaw<Array<{ active: boolean }>>`SELECT COALESCE((SELECT delivery_locked_at > NOW() - INTERVAL '30 minutes' OR delivery_lease_until > NOW() FROM broadcasts WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid), FALSE) AS active`;
        return { data: rows[0]?.active ?? false, error: null };
      }
      case "record_webhook_failure": {
        const id = idArg("endpoint_id");
        const max = Math.max(1, Number(args.max_failures ?? 10));
        if (identity.system) await prisma.$executeRaw`UPDATE webhook_endpoints SET failure_count = failure_count + 1, is_active = CASE WHEN failure_count + 1 >= ${max} THEN false ELSE is_active END WHERE id = ${id}::uuid`;
        else await prisma.$executeRaw`UPDATE webhook_endpoints SET failure_count = failure_count + 1, is_active = CASE WHEN failure_count + 1 >= ${max} THEN false ELSE is_active END WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid`;
        return { data: null, error: null };
      }
      case "dashboard_overview": {
        if (!identity.accountId) throw new Error("A Team workspace is required for Customer Operations analytics.");
        const days = Number(args.p_days);
        if (![1, 7, 30, 90].includes(days)) throw new Error("p_days must be one of 1, 7, 30, 90.");
        const timeZone = typeof args.p_tz === "string" ? args.p_tz : "UTC";
        const rows = await prisma.$queryRaw<Array<{ data: unknown }>>`
          SELECT public.wacrm_dashboard_overview(${identity.accountId}::uuid, ${days}::integer, ${timeZone}::text) AS data
        `;
        return { data: rows[0]?.data ?? null, error: null };
      }
      default:
        return { data: null, error: { message: `Customer Operations operation '${name}' has no Prisma implementation yet.` } };
    }
  } catch (error) {
    return knownError(error);
  }
}

export function createWacrmPrismaDataClient(identity: WacrmDataIdentity): any {
  return {
    from(table: string) {
      return new PrismaQueryBuilder(table, (request) => executeWacrmPrismaQuery(request, identity));
    },
    rpc(name: string, args: Record<string, unknown> = {}) {
      return executeWacrmPrismaRpc(name, args, identity);
    },
  };
}
