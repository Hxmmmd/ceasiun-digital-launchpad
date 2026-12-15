-- Auth roles are account categories only. Existing business-role labels
-- remain in the dashboard UI and do not become authentication permissions.
ALTER TABLE "user"
ADD COLUMN "banExpires" TIMESTAMP(3),
ADD COLUMN "banReason" TEXT,
ADD COLUMN "banned" BOOLEAN DEFAULT false,
ADD COLUMN "isBootstrapAdmin" BOOLEAN DEFAULT false,
ALTER COLUMN "role" SET DEFAULT 'user';

ALTER TABLE "session"
ADD COLUMN "impersonatedBy" TEXT;

UPDATE "user"
SET
  "isBootstrapAdmin" = (lower(coalesce("role", '')) = 'super admin'),
  "role" = CASE
    WHEN lower(coalesce("role", '')) IN ('admin', 'super admin') THEN 'admin'
    ELSE 'user'
  END;
