ALTER TABLE public.broadcasts
  ADD COLUMN IF NOT EXISTS meta_campaign_id TEXT,
  ADD COLUMN IF NOT EXISTS meta_campaign_name TEXT,
  ADD COLUMN IF NOT EXISTS meta_campaign_linked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS meta_campaign_linked_by TEXT;

CREATE INDEX IF NOT EXISTS wacrm_broadcasts_account_meta_campaign_idx
  ON public.broadcasts(account_id, meta_campaign_id);

COMMENT ON COLUMN public.broadcasts.meta_campaign_id IS
  'Operator-selected Meta Ads campaign association; this is not causal attribution.';
