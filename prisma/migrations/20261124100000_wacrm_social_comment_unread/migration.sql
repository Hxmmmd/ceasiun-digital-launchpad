ALTER TABLE "social_comments"
ADD COLUMN "read_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX "wacrm_social_comments_unread_idx"
ON "social_comments" ("account_id", "channel", "read_at", "status");
