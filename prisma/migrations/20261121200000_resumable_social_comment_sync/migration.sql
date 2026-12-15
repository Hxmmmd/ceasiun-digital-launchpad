CREATE TABLE "social_comment_sync_jobs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "connection_id" UUID NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "cursor_state" JSONB NOT NULL DEFAULT '{}',
  "posts_checked" INTEGER NOT NULL DEFAULT 0,
  "comments_imported" INTEGER NOT NULL DEFAULT 0,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "next_attempt_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processing_started_at" TIMESTAMPTZ(6),
  "last_error" TEXT,
  "started_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completed_at" TIMESTAMPTZ(6),
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "social_comment_sync_jobs_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_social_comment_sync_jobs_account_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "wacrm_social_comment_sync_jobs_connection_fkey" FOREIGN KEY ("connection_id") REFERENCES "channel_connections"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "social_comment_sync_jobs_connection_id_key" ON "social_comment_sync_jobs"("connection_id");
CREATE INDEX "wacrm_social_comment_sync_jobs_queue_idx" ON "social_comment_sync_jobs"("status", "next_attempt_at");
