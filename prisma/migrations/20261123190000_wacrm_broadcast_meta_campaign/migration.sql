ALTER TABLE "broadcasts"
  ADD COLUMN "meta_campaign_id" TEXT,
  ADD COLUMN "meta_campaign_name" TEXT,
  ADD COLUMN "meta_campaign_linked_at" TIMESTAMPTZ(6),
  ADD COLUMN "meta_campaign_linked_by" TEXT;

CREATE INDEX "wacrm_broadcasts_account_meta_campaign_idx"
  ON "broadcasts"("account_id", "meta_campaign_id");
