ALTER TABLE "contact_notes"
  ADD COLUMN "automation_key" TEXT;

CREATE UNIQUE INDEX "wacrm_contact_notes_account_automation_key_key"
  ON "contact_notes"("account_id", "automation_key");
