CREATE TABLE "social_comment_actions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "comment_id" UUID NOT NULL,
  "client_action_id" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "text" TEXT,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "external_id" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "social_comment_actions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_social_comment_actions_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE,
  CONSTRAINT "wacrm_social_comment_actions_comment_fkey"
    FOREIGN KEY ("comment_id") REFERENCES "social_comments"("id") ON DELETE CASCADE
);

CREATE UNIQUE INDEX "wacrm_social_comment_actions_idempotency_key"
  ON "social_comment_actions" ("comment_id", "client_action_id");
CREATE INDEX "wacrm_social_comment_actions_queue_idx"
  ON "social_comment_actions" ("account_id", "status", "created_at");
