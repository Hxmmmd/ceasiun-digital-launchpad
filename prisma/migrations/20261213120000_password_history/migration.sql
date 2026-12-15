CREATE TABLE "user_password_history" (
    "id" TEXT NOT NULL DEFAULT (gen_random_uuid())::text,
    "userId" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_password_history_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "user_password_history_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "user"("id")
        ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "user_password_history_userId_createdAt_idx"
    ON "user_password_history"("userId", "createdAt");

CREATE OR REPLACE FUNCTION record_previous_credential_password()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF OLD."password" IS NOT NULL
       AND OLD."password" IS DISTINCT FROM NEW."password" THEN
        INSERT INTO "user_password_history" ("userId", "passwordHash")
        VALUES (OLD."userId", OLD."password");

        DELETE FROM "user_password_history"
        WHERE "userId" = OLD."userId"
          AND "id" NOT IN (
              SELECT "id"
              FROM "user_password_history"
              WHERE "userId" = OLD."userId"
              ORDER BY "createdAt" DESC, "id" DESC
              LIMIT 10
          );
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER "account_record_previous_credential_password"
AFTER UPDATE OF "password" ON "account"
FOR EACH ROW
EXECUTE FUNCTION record_previous_credential_password();
