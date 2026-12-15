CREATE TABLE "conversation_teams" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "created_by" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "conversation_teams_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_conversation_teams_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_conversation_teams_account_name_key" UNIQUE ("account_id", "name")
);

CREATE INDEX "wacrm_conversation_teams_account_idx"
ON "conversation_teams" ("account_id", "name");

CREATE TABLE "conversation_team_members" (
  "team_id" UUID NOT NULL,
  "user_id" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "wacrm_conversation_team_members_pkey" PRIMARY KEY ("team_id", "user_id"),
  CONSTRAINT "wacrm_conversation_team_members_team_fkey"
    FOREIGN KEY ("team_id") REFERENCES "conversation_teams"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE INDEX "wacrm_conversation_team_members_user_idx"
ON "conversation_team_members" ("user_id");

ALTER TABLE "conversations"
ADD COLUMN "assigned_team_id" UUID;

ALTER TABLE "conversations"
ADD CONSTRAINT "wacrm_conversations_assigned_team_fkey"
FOREIGN KEY ("assigned_team_id") REFERENCES "conversation_teams"("id") ON DELETE SET NULL ON UPDATE NO ACTION;

CREATE INDEX "wacrm_conversations_team_assignment_idx"
ON "conversations" ("account_id", "assigned_team_id", "status", "last_message_at" DESC);

ALTER TABLE "wacrm_conversation_events"
ADD COLUMN "previous_assigned_team_id" UUID,
ADD COLUMN "assigned_team_id" UUID;

CREATE OR REPLACE FUNCTION public.record_wacrm_conversation_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  event_kind TEXT;
  old_status TEXT;
  old_assignee TEXT;
  old_team UUID;
  event_actor TEXT;
BEGIN
  IF TG_OP = 'INSERT' THEN
    event_kind := 'created';
    old_status := NULL;
    old_assignee := NULL;
    old_team := NULL;
  ELSIF OLD.status IS DISTINCT FROM NEW.status THEN
    event_kind := 'status_changed';
    old_status := OLD.status;
    old_assignee := OLD.assigned_agent_id;
    old_team := OLD.assigned_team_id;
  ELSIF OLD.assigned_agent_id IS DISTINCT FROM NEW.assigned_agent_id
     OR OLD.assigned_team_id IS DISTINCT FROM NEW.assigned_team_id THEN
    event_kind := 'assignment_changed';
    old_status := OLD.status;
    old_assignee := OLD.assigned_agent_id;
    old_team := OLD.assigned_team_id;
  ELSE
    RETURN NEW;
  END IF;

  event_actor := NULLIF(current_setting('app.actor_user_id', true), '');
  INSERT INTO public.wacrm_conversation_events (
    account_id, conversation_id, event_type, previous_status, status,
    previous_assignee_id, assigned_agent_id, previous_assigned_team_id,
    assigned_team_id, actor_user_id
  ) VALUES (
    NEW.account_id, NEW.id, event_kind, old_status, NEW.status,
    old_assignee, NEW.assigned_agent_id, old_team, NEW.assigned_team_id,
    event_actor
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER wacrm_conversations_record_events ON public.conversations;
CREATE TRIGGER wacrm_conversations_record_events
  AFTER INSERT OR UPDATE OF status, assigned_agent_id, assigned_team_id ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.record_wacrm_conversation_event();
