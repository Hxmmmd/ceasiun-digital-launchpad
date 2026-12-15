ALTER TABLE "automation_logs"
  ADD COLUMN "trigger_key" TEXT;

CREATE UNIQUE INDEX "wacrm_automation_logs_trigger_key"
  ON "automation_logs" ("automation_id", "trigger_key");
