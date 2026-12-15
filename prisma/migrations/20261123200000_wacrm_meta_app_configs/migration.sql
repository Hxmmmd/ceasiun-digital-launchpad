CREATE TABLE "meta_app_configs" (
    "account_id" UUID NOT NULL,
    "app_id" TEXT,
    "app_secret_encrypted" TEXT,
    "instagram_app_id" TEXT,
    "instagram_app_secret_encrypted" TEXT,
    "public_app_origin" TEXT,
    "webhook_verify_token_hash" TEXT,
    "webhook_verify_token_encrypted" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "meta_app_configs_pkey" PRIMARY KEY ("account_id"),
    CONSTRAINT "meta_app_configs_account_fkey"
        FOREIGN KEY ("account_id") REFERENCES "accounts"("id")
        ON DELETE CASCADE ON UPDATE CASCADE
);
