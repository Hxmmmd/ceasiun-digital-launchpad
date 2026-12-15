ALTER TABLE "broadcast_recipients"
ADD COLUMN "failed_at" TIMESTAMPTZ(6);

CREATE TABLE "broadcast_recipient_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "broadcast_id" UUID NOT NULL,
  "recipient_id" UUID NOT NULL,
  "event_type" TEXT NOT NULL,
  "occurred_at" TIMESTAMPTZ(6) NOT NULL,
  "error_message" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "broadcast_recipient_events_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_broadcast_recipient_events_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_broadcast_recipient_events_broadcast_fkey"
    FOREIGN KEY ("broadcast_id") REFERENCES "broadcasts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_broadcast_recipient_events_recipient_fkey"
    FOREIGN KEY ("recipient_id") REFERENCES "broadcast_recipients"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE INDEX "wacrm_broadcast_recipient_events_timeline_idx"
  ON "broadcast_recipient_events"("account_id", "broadcast_id", "occurred_at" DESC);
CREATE INDEX "wacrm_broadcast_recipient_events_recipient_idx"
  ON "broadcast_recipient_events"("recipient_id", "occurred_at");

-- Backfill the timestamped milestones that old recipient rows still preserve.
-- Failure timing and overwritten retries cannot be reconstructed retrospectively.
INSERT INTO "broadcast_recipient_events" (
  "account_id", "broadcast_id", "recipient_id", "event_type", "occurred_at", "error_message"
)
SELECT b."account_id", r."broadcast_id", r."id", event."event_type", event."occurred_at", r."error_message"
FROM "broadcast_recipients" r
JOIN "broadcasts" b ON b."id" = r."broadcast_id"
CROSS JOIN LATERAL (VALUES
  ('sent', r."sent_at"),
  ('delivered', r."delivered_at"),
  ('read', r."read_at"),
  ('replied', r."replied_at")
) AS event("event_type", "occurred_at")
WHERE event."occurred_at" IS NOT NULL;

CREATE OR REPLACE FUNCTION public.record_wacrm_broadcast_recipient_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  event_time TIMESTAMPTZ(6);
  owning_account UUID;
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.status IS NOT DISTINCT FROM NEW.status THEN
    RETURN NEW;
  END IF;
  IF NEW.status NOT IN ('sent', 'delivered', 'read', 'replied', 'failed') THEN
    RETURN NEW;
  END IF;

  IF NEW.status = 'sent' THEN event_time := NEW.sent_at;
  ELSIF NEW.status = 'delivered' THEN event_time := NEW.delivered_at;
  ELSIF NEW.status = 'read' THEN event_time := NEW.read_at;
  ELSIF NEW.status = 'replied' THEN event_time := NEW.replied_at;
  ELSE event_time := COALESCE(NEW.failed_at, CURRENT_TIMESTAMP);
  END IF;

  SELECT account_id INTO owning_account FROM public.broadcasts WHERE id = NEW.broadcast_id;
  IF owning_account IS NULL THEN RETURN NEW; END IF;

  INSERT INTO public.broadcast_recipient_events (
    account_id, broadcast_id, recipient_id, event_type, occurred_at, error_message
  ) VALUES (
    owning_account, NEW.broadcast_id, NEW.id, NEW.status,
    COALESCE(event_time, CURRENT_TIMESTAMP),
    CASE WHEN NEW.status = 'failed' THEN NEW.error_message ELSE NULL END
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER wacrm_broadcast_recipients_record_events
  AFTER INSERT OR UPDATE OF status ON public.broadcast_recipients
  FOR EACH ROW EXECUTE FUNCTION public.record_wacrm_broadcast_recipient_event();
