CREATE TABLE "contact_follow_ups" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "contact_id" UUID NOT NULL,
  "conversation_id" UUID,
  "created_by" UUID NOT NULL,
  "assigned_to" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "due_at" TIMESTAMPTZ(6) NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'open',
  "completed_at" TIMESTAMPTZ(6),
  "automation_key" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "wacrm_contact_follow_ups_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_contact_follow_ups_status_check" CHECK ("status" IN ('open', 'completed', 'cancelled')),
  CONSTRAINT "wacrm_contact_follow_ups_account_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE,
  CONSTRAINT "wacrm_contact_follow_ups_contact_fkey" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE,
  CONSTRAINT "wacrm_contact_follow_ups_conversation_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE SET NULL
);

CREATE UNIQUE INDEX "wacrm_contact_follow_ups_account_automation_key_key"
  ON "contact_follow_ups"("account_id", "automation_key");
CREATE INDEX "wacrm_contact_follow_ups_due_idx"
  ON "contact_follow_ups"("account_id", "status", "due_at");
CREATE INDEX "wacrm_contact_follow_ups_contact_due_idx"
  ON "contact_follow_ups"("contact_id", "due_at");
