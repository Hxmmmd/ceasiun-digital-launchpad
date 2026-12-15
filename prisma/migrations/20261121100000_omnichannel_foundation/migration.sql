-- Additive channel foundation. Existing conversations remain WhatsApp by default.
ALTER TABLE "conversations"
  ADD COLUMN "channel" TEXT NOT NULL DEFAULT 'whatsapp';

ALTER TABLE "conversations"
  ADD CONSTRAINT "wacrm_conversations_channel_check"
  CHECK ("channel" IN ('whatsapp', 'instagram', 'messenger'));

CREATE INDEX "wacrm_conversations_account_channel_status_activity_idx"
  ON "conversations" ("account_id", "channel", "status", "last_message_at" DESC);

CREATE TABLE "channel_connections" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "channel" TEXT NOT NULL,
  "platform_account_id" TEXT NOT NULL,
  "display_name" TEXT,
  "encrypted_access_token" TEXT NOT NULL,
  "encrypted_refresh_token" TEXT,
  "token_expires_at" TIMESTAMPTZ(6),
  "granted_permissions" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "status" TEXT NOT NULL DEFAULT 'connected',
  "connection_metadata" JSONB NOT NULL DEFAULT '{}'::JSONB,
  "connected_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "last_health_check_at" TIMESTAMPTZ(6),
  "last_webhook_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "channel_connections_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_channel_connections_channel_check"
    CHECK ("channel" IN ('instagram', 'messenger')),
  CONSTRAINT "wacrm_channel_connections_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "wacrm_channel_connections_external_account_key"
  ON "channel_connections" ("account_id", "channel", "platform_account_id");
CREATE INDEX "wacrm_channel_connections_status_idx"
  ON "channel_connections" ("account_id", "channel", "status");

CREATE TABLE "contact_identities" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "contact_id" UUID NOT NULL,
  "channel" TEXT NOT NULL,
  "external_id" TEXT NOT NULL,
  "username" TEXT,
  "display_name" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "contact_identities_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_contact_identities_channel_check"
    CHECK ("channel" IN ('whatsapp', 'instagram', 'messenger')),
  CONSTRAINT "wacrm_contact_identities_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE,
  CONSTRAINT "wacrm_contact_identities_contact_fkey"
    FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "wacrm_contact_identities_external_key"
  ON "contact_identities" ("account_id", "channel", "external_id");
CREATE INDEX "wacrm_contact_identities_contact_channel_idx"
  ON "contact_identities" ("contact_id", "channel");

CREATE TABLE "social_comments" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "channel" TEXT NOT NULL,
  "external_comment_id" TEXT NOT NULL,
  "media_id" TEXT NOT NULL,
  "media_url" TEXT,
  "media_type" TEXT,
  "parent_comment_id" UUID,
  "contact_id" UUID,
  "author_external_id" TEXT,
  "author_username" TEXT,
  "author_name" TEXT,
  "text" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'open',
  "can_reply" BOOLEAN,
  "can_private_reply" BOOLEAN,
  "private_reply_sent_at" TIMESTAMPTZ(6),
  "external_created_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "social_comments_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_social_comments_channel_check"
    CHECK ("channel" IN ('instagram', 'messenger')),
  CONSTRAINT "wacrm_social_comments_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE,
  CONSTRAINT "wacrm_social_comments_contact_fkey"
    FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL,
  CONSTRAINT "wacrm_social_comments_parent_fkey"
    FOREIGN KEY ("parent_comment_id") REFERENCES "social_comments"("id") ON DELETE CASCADE
);
CREATE UNIQUE INDEX "wacrm_social_comments_external_key"
  ON "social_comments" ("account_id", "channel", "external_comment_id");
CREATE INDEX "wacrm_social_comments_queue_idx"
  ON "social_comments" ("account_id", "channel", "status", "external_created_at");
CREATE INDEX "wacrm_social_comments_contact_idx"
  ON "social_comments" ("contact_id", "external_created_at");
