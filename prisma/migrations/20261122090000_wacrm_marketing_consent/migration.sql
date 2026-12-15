CREATE TABLE "wacrm_marketing_consents" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "contact_id" UUID NOT NULL,
  "channel" TEXT NOT NULL,
  "purpose" TEXT NOT NULL DEFAULT 'marketing',
  "status" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "evidence_ref" TEXT,
  "occurred_at" TIMESTAMPTZ(6) NOT NULL,
  "captured_by" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "wacrm_marketing_consents_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_marketing_consent_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_marketing_consent_contact_fkey"
    FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_marketing_consent_channel_check"
    CHECK ("channel" IN ('whatsapp', 'instagram', 'messenger')),
  CONSTRAINT "wacrm_marketing_consent_status_check"
    CHECK ("status" IN ('granted', 'revoked')),
  CONSTRAINT "wacrm_marketing_consent_purpose_check"
    CHECK (length(btrim("purpose")) > 0),
  CONSTRAINT "wacrm_marketing_consent_source_check"
    CHECK (length(btrim("source")) > 0)
);

CREATE INDEX "wacrm_marketing_consent_latest_idx"
  ON "wacrm_marketing_consents"("account_id", "contact_id", "channel", "purpose", "occurred_at" DESC, "created_at" DESC);
