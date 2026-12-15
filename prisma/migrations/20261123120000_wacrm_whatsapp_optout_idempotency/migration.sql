ALTER TABLE "wacrm_marketing_consents"
  ADD COLUMN "idempotency_key" TEXT;

CREATE UNIQUE INDEX "wacrm_marketing_consent_idempotency_key"
  ON "wacrm_marketing_consents"("account_id", "channel", "idempotency_key");
