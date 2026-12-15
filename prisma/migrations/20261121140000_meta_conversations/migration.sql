ALTER TABLE "conversations"
  ADD COLUMN "channel_connection_id" UUID;

ALTER TABLE "conversations"
  ADD CONSTRAINT "wacrm_conversations_channel_connection_fkey"
  FOREIGN KEY ("channel_connection_id") REFERENCES "channel_connections"("id") ON DELETE SET NULL;

CREATE INDEX "wacrm_conversations_channel_connection_idx"
  ON "conversations" ("channel_connection_id", "last_message_at" DESC);

-- A social contact can have one thread per connected Instagram account/Page.
-- Legacy WhatsApp duplicates are intentionally outside this partial index.
CREATE UNIQUE INDEX "wacrm_social_conversations_identity_key"
  ON "conversations" ("account_id", "channel", "contact_id", "channel_connection_id")
  WHERE "channel" IN ('instagram', 'messenger');

ALTER TABLE "messages"
  ADD COLUMN "client_message_id" TEXT;
CREATE UNIQUE INDEX "wacrm_messages_conversation_client_message_key"
  ON "messages" ("conversation_id", "client_message_id");
