CREATE TABLE IF NOT EXISTS public.contact_follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  assigned_to UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  title TEXT NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 200),
  due_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'completed', 'cancelled')),
  completed_at TIMESTAMPTZ,
  automation_key TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS wacrm_contact_follow_ups_account_automation_key_key
  ON public.contact_follow_ups(account_id, automation_key);
CREATE INDEX IF NOT EXISTS wacrm_contact_follow_ups_due_idx
  ON public.contact_follow_ups(account_id, status, due_at);
CREATE INDEX IF NOT EXISTS wacrm_contact_follow_ups_contact_due_idx
  ON public.contact_follow_ups(contact_id, due_at);

ALTER TABLE public.contact_follow_ups ENABLE ROW LEVEL SECURITY;
CREATE POLICY contact_follow_ups_select ON public.contact_follow_ups
  FOR SELECT USING (is_account_member(account_id));
REVOKE ALL ON public.contact_follow_ups FROM anon, authenticated;
GRANT SELECT ON public.contact_follow_ups TO authenticated;
GRANT ALL ON public.contact_follow_ups TO service_role;
