CREATE TABLE "meta_oauth_pending" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "user_id" TEXT NOT NULL,
  "channel" TEXT NOT NULL,
  "encrypted_payload" TEXT NOT NULL,
  "expires_at" TIMESTAMPTZ(6) NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "meta_oauth_pending_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_meta_oauth_pending_channel_check" CHECK ("channel" = 'messenger'),
  CONSTRAINT "wacrm_meta_oauth_pending_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE,
  CONSTRAINT "wacrm_meta_oauth_pending_user_fkey"
    FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE
);
CREATE INDEX "wacrm_meta_oauth_pending_lookup_idx"
  ON "meta_oauth_pending" ("account_id", "user_id", "channel", "expires_at");
