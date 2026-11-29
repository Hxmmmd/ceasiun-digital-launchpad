ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS automation_key TEXT;

ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_type_check;

ALTER TABLE public.notifications
  ADD CONSTRAINT notifications_type_check
  CHECK (type IN ('conversation_assigned', 'automation_alert'));

CREATE UNIQUE INDEX IF NOT EXISTS wacrm_notifications_account_automation_key_key
  ON public.notifications(account_id, automation_key);
