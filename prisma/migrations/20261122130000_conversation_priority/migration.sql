ALTER TABLE "conversations"
ADD COLUMN "is_priority" BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX "wacrm_conversations_priority_idx"
ON "conversations" ("account_id", "is_priority", "last_message_at" DESC);
