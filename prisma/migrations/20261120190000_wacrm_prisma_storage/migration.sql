CREATE TABLE "wacrm_storage_objects" (
    "bucket" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "account_id" UUID NOT NULL,
    "content_type" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "size" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "wacrm_storage_objects_pkey" PRIMARY KEY ("bucket", "path")
);

CREATE INDEX "wacrm_storage_objects_account_id_bucket_idx"
    ON "wacrm_storage_objects"("account_id", "bucket");
