CREATE TABLE "automation_versions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "automation_id" UUID NOT NULL,
  "account_id" UUID NOT NULL,
  "actor_user_id" TEXT,
  "version_number" INTEGER NOT NULL,
  "change_type" TEXT NOT NULL DEFAULT 'save',
  "snapshot" JSONB NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "automation_versions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_automation_versions_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_automation_versions_automation_fkey"
    FOREIGN KEY ("automation_id") REFERENCES "automations"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_automation_versions_actor_fkey"
    FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "wacrm_automation_versions_number_key"
  ON "automation_versions"("automation_id", "version_number");
CREATE INDEX "wacrm_automation_versions_history_idx"
  ON "automation_versions"("account_id", "automation_id", "created_at" DESC);
