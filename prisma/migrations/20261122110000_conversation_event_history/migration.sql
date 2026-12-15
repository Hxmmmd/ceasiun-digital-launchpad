CREATE TABLE "wacrm_conversation_events" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "account_id" UUID NOT NULL,
    "conversation_id" UUID NOT NULL,
    "event_type" TEXT NOT NULL,
    "previous_status" TEXT,
    "status" TEXT NOT NULL,
    "previous_assignee_id" TEXT,
    "assigned_agent_id" TEXT,
    "changed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "wacrm_conversation_events_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "wacrm_conversation_events_account_fkey"
      FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
    CONSTRAINT "wacrm_conversation_events_conversation_fkey"
      FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE INDEX "wacrm_conversation_events_analytics_idx"
  ON "wacrm_conversation_events"("account_id", "event_type", "status", "changed_at" DESC);
CREATE INDEX "wacrm_conversation_events_assignee_idx"
  ON "wacrm_conversation_events"("account_id", "assigned_agent_id", "changed_at" DESC);
CREATE INDEX "wacrm_conversation_events_conversation_idx"
  ON "wacrm_conversation_events"("conversation_id", "changed_at");

CREATE OR REPLACE FUNCTION public.record_wacrm_conversation_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  event_kind TEXT;
  old_status TEXT;
  old_assignee TEXT;
BEGIN
  IF TG_OP = 'INSERT' THEN
    event_kind := 'created';
    old_status := NULL;
    old_assignee := NULL;
  ELSIF OLD.status IS DISTINCT FROM NEW.status THEN
    event_kind := 'status_changed';
    old_status := OLD.status;
    old_assignee := OLD.assigned_agent_id;
  ELSIF OLD.assigned_agent_id IS DISTINCT FROM NEW.assigned_agent_id THEN
    event_kind := 'assignment_changed';
    old_status := OLD.status;
    old_assignee := OLD.assigned_agent_id;
  ELSE
    RETURN NEW;
  END IF;

  INSERT INTO public.wacrm_conversation_events (
    account_id, conversation_id, event_type, previous_status, status,
    previous_assignee_id, assigned_agent_id
  ) VALUES (
    NEW.account_id, NEW.id, event_kind, old_status, NEW.status,
    old_assignee, NEW.assigned_agent_id
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER wacrm_conversations_record_events
  AFTER INSERT OR UPDATE OF status, assigned_agent_id ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.record_wacrm_conversation_event();
