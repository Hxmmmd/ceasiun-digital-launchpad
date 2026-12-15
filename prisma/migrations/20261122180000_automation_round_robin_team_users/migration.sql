-- The Prisma-backed WACRM adapter synthesizes legacy profiles from Team users.
-- Store their text IDs verbatim so routing also works for non-UUID IDs.
ALTER TABLE public.automation_assignment_cursors
  ALTER COLUMN last_assigned_user_id TYPE TEXT USING last_assigned_user_id::text;

DROP FUNCTION public.next_wacrm_automation_assignee(UUID, UUID, UUID);

CREATE FUNCTION public.next_wacrm_automation_assignee(
  p_account_id UUID,
  p_automation_id UUID,
  p_step_id UUID
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  eligible_user_ids TEXT[];
  previous_user_id TEXT;
  next_user_id TEXT;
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

  SELECT array_agg(u.id ORDER BY u.id)
  INTO eligible_user_ids
  FROM public."user" u
  WHERE u."isActive" = true
    AND u.role IN ('Super Admin', 'Admin', 'Manager', 'Sales Representative');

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
