ALTER TABLE "private_user_file" ALTER COLUMN "contents" DROP NOT NULL;
ALTER TABLE "private_user_file" ADD COLUMN "objectKey" TEXT;
CREATE UNIQUE INDEX "private_user_file_objectKey_key" ON "private_user_file"("objectKey");
