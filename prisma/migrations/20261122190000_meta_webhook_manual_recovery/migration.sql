ALTER TABLE "meta_webhook_events"
  ADD COLUMN "manual_retry_baseline" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "manual_retry_count" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "last_manual_retry_at" TIMESTAMPTZ(6),
  ADD COLUMN "last_manual_retry_by_user_id" TEXT;

ALTER TABLE "meta_webhook_events"
  ADD CONSTRAINT "wacrm_meta_webhook_events_retry_actor_fkey"
  FOREIGN KEY ("last_manual_retry_by_user_id") REFERENCES "user"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "wacrm_meta_webhook_events_retry_actor_idx"
  ON "meta_webhook_events"("last_manual_retry_by_user_id");
