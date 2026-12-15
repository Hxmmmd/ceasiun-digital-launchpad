ALTER TABLE "meta_webhook_events"
  ADD COLUMN "next_attempt_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "processing_started_at" TIMESTAMPTZ(6);

DROP INDEX "wacrm_meta_webhook_events_queue_idx";
CREATE INDEX "wacrm_meta_webhook_events_queue_idx"
  ON "meta_webhook_events" ("status", "next_attempt_at", "received_at");

ALTER TABLE "social_comments"
  ADD COLUMN "parent_external_comment_id" TEXT;
CREATE INDEX "wacrm_social_comments_parent_external_idx"
  ON "social_comments" ("account_id", "channel", "parent_external_comment_id");
