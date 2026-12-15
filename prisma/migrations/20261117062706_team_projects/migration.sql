-- CreateTable
CREATE TABLE "team_project" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "organization" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'In Progress',
    "services" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "team_project_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "team_project_status_updatedAt_idx" ON "team_project"("status", "updatedAt");
