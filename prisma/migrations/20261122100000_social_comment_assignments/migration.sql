ALTER TABLE "social_comments"
ADD COLUMN "assigned_agent_id" TEXT;

CREATE INDEX "wacrm_social_comments_assignment_idx"
ON "social_comments" ("account_id", "status", "assigned_agent_id", "external_created_at");

CREATE TABLE "social_comment_assignments" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "account_id" UUID NOT NULL,
  "comment_id" UUID NOT NULL,
  "actor_user_id" TEXT,
  "previous_assignee_id" TEXT,
  "assigned_agent_id" TEXT,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "social_comment_assignments_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "wacrm_social_comment_assignments_account_fkey"
    FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_social_comment_assignments_comment_fkey"
    FOREIGN KEY ("comment_id") REFERENCES "social_comments"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT "wacrm_social_comment_assignments_actor_fkey"
    FOREIGN KEY ("actor_user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE NO ACTION
);

CREATE INDEX "wacrm_social_comment_assignments_history_idx"
ON "social_comment_assignments" ("account_id", "comment_id", "created_at" DESC);
