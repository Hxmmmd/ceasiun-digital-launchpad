CREATE TABLE "meta_webhook_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "connection_id" UUID NOT NULL,
  "event_key" TEXT NOT NULL,
  "event_type" TEXT NOT NULL,
  "encrypted_payload" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "received_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "processed_at" TIMESTAMPTZ(6),
  "last_error" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "meta_webhook_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_meta_webhook_events_status_check"
    CHECK ("status" IN ('pending', 'processing', 'processed', 'failed')),
  CONSTRAINT "wacrm_meta_webhook_events_connection_fkey"
    FOREIGN KEY ("connection_id") REFERENCES "channel_connections"("id") ON DELETE CASCADE
);

CREATE UNIQUE INDEX "wacrm_meta_webhook_events_dedupe_key"
  ON "meta_webhook_events" ("connection_id", "event_key");
CREATE INDEX "wacrm_meta_webhook_events_queue_idx"
  ON "meta_webhook_events" ("connection_id", "status", "received_at");
