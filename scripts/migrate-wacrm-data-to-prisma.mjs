import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";

const destination = process.env.DATABASE_URL;
const sourceUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const sourceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!destination || !sourceUrl || !sourceKey) {
  throw new Error("Set the PostgreSQL destination and temporary WACRM source credentials before migration.");
}
if (process.env.WACRM_DATA_IMPORT_APPROVED !== "yes") {
  throw new Error("After confirming the account and owner remapping, set WACRM_DATA_IMPORT_APPROVED=yes to run this one-time import.");
}

const tables = [
  "contacts", "tags", "custom_fields",
  "contact_tags", "contact_custom_values", "contact_notes", "conversations", "messages",
  "whatsapp_config", "message_templates", "pipelines", "pipeline_stages", "deals",
  "broadcasts", "broadcast_recipients", "automations", "automation_steps", "automation_logs",
  "automation_pending_executions", "flows", "flow_nodes", "flow_runs", "flow_run_events",
  "message_reactions", "api_keys", "notifications", "webhook_endpoints",
  "ai_configs", "ai_knowledge_documents", "ai_knowledge_chunks", "ai_usage_log",
  "quick_replies", "pending_message_statuses",
];

const source = createClient(sourceUrl, sourceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const postgres = new pg.Pool({ connectionString: destination });

try {
  const owners = await postgres.query(
    'SELECT id FROM public."user" WHERE role = $1 AND "isActive" = true ORDER BY "createdAt" LIMIT 2',
    ["Super Admin"],
  );
  if (owners.rowCount !== 1) throw new Error("Migration requires exactly one active Team Super Admin.");
  const ownerId = owners.rows[0].id;

  let workspaceResult = await postgres.query(
    'SELECT id FROM public.accounts WHERE name = $1 ORDER BY "created_at" LIMIT 1',
    ["Ceasiun Customer Operations"],
  );
  if (!workspaceResult.rowCount) {
    workspaceResult = await postgres.query(
      'INSERT INTO public.accounts (name, owner_user_id, default_currency, reply_target_minutes) VALUES ($1, $2, $3, $4) RETURNING id',
      ["Ceasiun Customer Operations", ownerId, "USD", 5],
    );
  }
  const workspaceId = workspaceResult.rows[0].id;

  const existing = await postgres.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'");
  const tableSet = new Set(existing.rows.map((row) => row.table_name));
  const missing = tables.filter((table) => !tableSet.has(table));
  if (missing.length) throw new Error(`Prisma schema is not ready; missing ${missing.length} WACRM tables.`);

  const summary = {};
  for (const table of tables) {
    let offset = 0;
    let copied = 0;
    while (true) {
      const { data, error } = await source.from(table).select("*").range(offset, offset + 499);
      if (error) throw new Error(`WACRM source export failed for ${table} (${error.code ?? "unknown"}).`);
      if (!data?.length) break;

      for (const row of data) {
        const columns = Object.keys(row);
        if (!columns.length || columns.some((column) => !/^[a-z][a-z0-9_]*$/.test(column))) {
          throw new Error(`Unexpected source column shape in ${table}.`);
        }
        const quotedColumns = columns.map((column) => `"${column}"`).join(", ");
        const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ");
        const legacyUserColumns = new Set([
          "user_id", "owner_user_id", "created_by_user_id", "accepted_by_user_id",
          "created_by", "handoff_agent_id", "assigned_agent_id", "assigned_to",
          "sender_id", "actor_id", "actor_user_id",
        ]);
        const values = columns.map((column) => {
          const value = row[column];
          if (column === "account_id") return workspaceId;
          if (legacyUserColumns.has(column) && value != null) return ownerId;
          return value !== null && typeof value === "object" && !Array.isArray(value)
            ? JSON.stringify(value)
            : value;
        });
        await postgres.query(
          `INSERT INTO public."${table}" (${quotedColumns}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
          values,
        );
        copied += 1;
      }

      if (data.length < 500) break;
      offset += data.length;
    }
    summary[table] = copied;
  }
  console.log(JSON.stringify({ migratedTables: tables.length, copiedRows: Object.values(summary).reduce((sum, n) => sum + n, 0), rowsByTable: summary }));
} finally {
  await postgres.end();
}
