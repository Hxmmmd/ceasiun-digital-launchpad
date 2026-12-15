-- Scope external identities and comment actions to the connected platform account.
ALTER TABLE "contact_identities"
  ADD COLUMN "channel_connection_id" UUID;
ALTER TABLE "contact_identities"
  ADD CONSTRAINT "wacrm_contact_identities_connection_fkey"
  FOREIGN KEY ("channel_connection_id") REFERENCES "channel_connections"("id") ON DELETE SET NULL;
DROP INDEX "wacrm_contact_identities_external_key";
CREATE UNIQUE INDEX "wacrm_contact_identities_external_key"
  ON "contact_identities" ("account_id", "channel", "channel_connection_id", "external_id");

ALTER TABLE "social_comments"
  ADD COLUMN "channel_connection_id" UUID;
ALTER TABLE "social_comments"
  ADD CONSTRAINT "wacrm_social_comments_connection_fkey"
  FOREIGN KEY ("channel_connection_id") REFERENCES "channel_connections"("id") ON DELETE SET NULL;
DROP INDEX "wacrm_social_comments_external_key";
CREATE UNIQUE INDEX "wacrm_social_comments_external_key"
  ON "social_comments" ("account_id", "channel", "channel_connection_id", "external_comment_id");
CREATE INDEX "wacrm_social_comments_connection_status_idx"
  ON "social_comments" ("channel_connection_id", "status", "external_created_at" DESC);
