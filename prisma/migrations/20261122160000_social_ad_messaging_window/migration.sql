ALTER TABLE "conversations"
  ADD COLUMN "meta_ad_messaging_window_started_at" TIMESTAMPTZ(6),
  ADD COLUMN "meta_ad_id" TEXT;

CREATE TABLE "social_ad_referrals" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "event_key" TEXT NOT NULL,
  "account_id" UUID NOT NULL,
  "channel_connection_id" UUID NOT NULL,
  "conversation_id" UUID,
  "customer_external_id" TEXT NOT NULL,
  "ad_id" TEXT NOT NULL,
  "occurred_at" TIMESTAMPTZ(6) NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "social_ad_referrals_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_social_ad_referrals_event_key" UNIQUE ("event_key"),
  CONSTRAINT "wacrm_social_ad_referrals_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_social_ad_referrals_connection_fkey"
    FOREIGN KEY ("channel_connection_id") REFERENCES "channel_connections"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_social_ad_referrals_conversation_fkey"
    FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE SET NULL ON UPDATE NO ACTION
);

CREATE INDEX "wacrm_social_ad_referrals_customer_idx"
  ON "social_ad_referrals" ("account_id", "channel_connection_id", "customer_external_id", "occurred_at" DESC);
CREATE INDEX "wacrm_social_ad_referrals_conversation_idx"
  ON "social_ad_referrals" ("conversation_id", "occurred_at" DESC);
