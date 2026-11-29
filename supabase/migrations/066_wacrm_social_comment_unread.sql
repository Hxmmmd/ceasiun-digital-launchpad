ALTER TABLE IF EXISTS public.social_comments
  ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS wacrm_social_comments_unread_idx
  ON public.social_comments (account_id, channel, read_at, status);
