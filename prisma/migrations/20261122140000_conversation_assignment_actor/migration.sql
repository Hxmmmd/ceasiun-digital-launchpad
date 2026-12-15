ALTER TABLE "wacrm_conversation_events"
ADD COLUMN "actor_user_id" TEXT;

CREATE INDEX "wacrm_conversation_events_actor_idx"
ON "wacrm_conversation_events" ("account_id", "actor_user_id", "changed_at" DESC);

CREATE OR REPLACE FUNCTION public.record_wacrm_conversation_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  event_kind TEXT;
  old_status TEXT;
  old_assignee TEXT;
  event_actor TEXT;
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

  event_actor := NULLIF(current_setting('app.actor_user_id', true), '');
  INSERT INTO public.wacrm_conversation_events (
    account_id, conversation_id, event_type, previous_status, status,
    previous_assignee_id, assigned_agent_id, actor_user_id
  ) VALUES (
    NEW.account_id, NEW.id, event_kind, old_status, NEW.status,
    old_assignee, NEW.assigned_agent_id, event_actor
  );
  RETURN NEW;
END;
$$;
