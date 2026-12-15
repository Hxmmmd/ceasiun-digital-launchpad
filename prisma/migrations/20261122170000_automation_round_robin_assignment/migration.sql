CREATE TABLE IF NOT EXISTS "automation_assignment_cursors" (
  "account_id" UUID NOT NULL,
  "automation_id" UUID NOT NULL,
  "step_id" UUID NOT NULL,
  "last_assigned_user_id" UUID,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "wacrm_automation_assignment_cursors_pkey"
    PRIMARY KEY ("account_id", "automation_id", "step_id"),
  CONSTRAINT "wacrm_automation_assignment_cursor_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_automation_assignment_cursor_automation_fkey"
    FOREIGN KEY ("automation_id") REFERENCES "automations"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_automation_assignment_cursor_step_fkey"
    FOREIGN KEY ("step_id") REFERENCES "automation_steps"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);

CREATE OR REPLACE FUNCTION public.next_wacrm_automation_assignee(
  p_account_id UUID,
  p_automation_id UUID,
  p_step_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  eligible_user_ids UUID[];
  previous_user_id UUID;
  next_user_id UUID;
  next_position INTEGER;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.automations a
    JOIN public.automation_steps s ON s.automation_id = a.id
    WHERE a.id = p_automation_id
      AND a.account_id = p_account_id
      AND s.id = p_step_id
      AND s.step_type = 'assign_conversation'
  ) THEN
    RETURN NULL;
  END IF;

  -- Serialize executions of this one routing step so parallel webhook
  -- events cannot read and advance the same cursor concurrently.
  PERFORM pg_advisory_xact_lock(
    hashtextextended(p_account_id::text || ':' || p_automation_id::text || ':' || p_step_id::text, 0)
  );

  SELECT array_agg(p.user_id ORDER BY p.user_id)
  INTO eligible_user_ids
  FROM public.profiles p
  WHERE p.account_id = p_account_id
    AND p.account_role IN ('owner', 'admin', 'agent');

  IF eligible_user_ids IS NULL OR cardinality(eligible_user_ids) = 0 THEN
    RETURN NULL;
  END IF;

  SELECT c.last_assigned_user_id
  INTO previous_user_id
  FROM public.automation_assignment_cursors c
  WHERE c.account_id = p_account_id
    AND c.automation_id = p_automation_id
    AND c.step_id = p_step_id;

  next_position := COALESCE(array_position(eligible_user_ids, previous_user_id), 0) + 1;
  IF next_position > cardinality(eligible_user_ids) THEN
    next_position := 1;
  END IF;
  next_user_id := eligible_user_ids[next_position];

  INSERT INTO public.automation_assignment_cursors (
    account_id, automation_id, step_id, last_assigned_user_id, updated_at
  ) VALUES (
    p_account_id, p_automation_id, p_step_id, next_user_id, NOW()
  )
  ON CONFLICT (account_id, automation_id, step_id)
  DO UPDATE SET
    last_assigned_user_id = EXCLUDED.last_assigned_user_id,
    updated_at = EXCLUDED.updated_at;

  RETURN next_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.next_wacrm_automation_assignee(UUID, UUID, UUID) FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.next_wacrm_automation_assignee(UUID, UUID, UUID) FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.next_wacrm_automation_assignee(UUID, UUID, UUID) FROM authenticated';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.next_wacrm_automation_assignee(UUID, UUID, UUID) TO service_role';
  END IF;
END;
$$;
