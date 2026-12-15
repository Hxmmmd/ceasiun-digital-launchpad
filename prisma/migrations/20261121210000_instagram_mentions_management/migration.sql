CREATE TABLE "instagram_mentions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "connection_id" UUID NOT NULL,
  "mention_key" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "external_id" TEXT NOT NULL,
  "media_id" TEXT NOT NULL,
  "text" TEXT NOT NULL,
  "author_external_id" TEXT,
  "author_username" TEXT,
  "contact_id" UUID,
  "external_created_at" TIMESTAMPTZ(6),
  "reply_status" TEXT NOT NULL DEFAULT 'open',
  "reply_text" TEXT,
  "reply_external_id" TEXT,
  "replied_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "wacrm_instagram_mentions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_instagram_mentions_account_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "wacrm_instagram_mentions_connection_fkey" FOREIGN KEY ("connection_id") REFERENCES "channel_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "wacrm_instagram_mentions_contact_fkey" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "wacrm_instagram_mentions_idempotency_key" ON "instagram_mentions"("account_id", "connection_id", "mention_key");
CREATE INDEX "wacrm_instagram_mentions_queue_idx" ON "instagram_mentions"("account_id", "reply_status", "external_created_at");
CREATE INDEX "wacrm_instagram_mentions_contact_idx" ON "instagram_mentions"("contact_id", "external_created_at");
