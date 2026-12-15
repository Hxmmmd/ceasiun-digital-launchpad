ALTER TABLE "social_comment_actions"
  ADD COLUMN "actor_user_id" TEXT;
ALTER TABLE "social_comment_actions"
  ADD CONSTRAINT "wacrm_social_comment_actions_actor_fkey"
  FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE SET NULL;
CREATE INDEX "wacrm_social_comment_actions_actor_created_idx"
  ON "social_comment_actions" ("actor_user_id", "created_at" DESC);
