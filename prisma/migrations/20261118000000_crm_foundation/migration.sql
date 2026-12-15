CREATE TABLE "crm_contact" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT,
  "phone" TEXT,
  "jobTitle" TEXT,
  "department" TEXT,
  "isPrimary" BOOLEAN NOT NULL DEFAULT false,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "crm_contact_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "crm_client_account" (
  "id" TEXT NOT NULL,
  "organizationId" TEXT NOT NULL,
  "primaryContactId" TEXT,
  "ownerId" TEXT,
  "originLeadId" TEXT,
  "legacyKey" TEXT,
  "status" TEXT NOT NULL DEFAULT 'Active',
  "clientSince" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "crm_client_account_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "crm_inquiry" (
  "id" TEXT NOT NULL,
  "submissionKey" TEXT,
  "legacyKey" TEXT,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "companyName" TEXT,
  "country" TEXT,
  "source" TEXT NOT NULL DEFAULT 'Website',
  "services" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "serviceSelections" JSONB NOT NULL DEFAULT '{}'::JSONB,
  "goals" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "situation" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "description" TEXT NOT NULL,
  "timeline" TEXT,
  "budget" TEXT,
  "projectType" TEXT,
  "platforms" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "contactMethod" TEXT,
  "files" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "status" TEXT NOT NULL DEFAULT 'New',
  "internalNotes" TEXT,
  "assignedToId" TEXT,
  "organizationId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "convertedAt" TIMESTAMP(3),
  CONSTRAINT "crm_inquiry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "crm_lead" (
  "id" TEXT NOT NULL,
  "inquiryId" TEXT NOT NULL,
  "organizationId" TEXT,
  "ownerId" TEXT,
  "stage" TEXT NOT NULL DEFAULT 'New',
  "temperature" TEXT NOT NULL DEFAULT 'Warm',
  "source" TEXT NOT NULL,
  "estimatedBudget" TEXT,
  "expectedValue" DECIMAL(14,2),
  "currency" TEXT,
  "expectedCloseDate" TIMESTAMP(3),
  "notes" TEXT,
  "lostReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "wonAt" TIMESTAMP(3),
  CONSTRAINT "crm_lead_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "crm_follow_up" (
  "id" TEXT NOT NULL,
  "inquiryId" TEXT,
  "leadId" TEXT,
  "assignedToId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "dueAt" TIMESTAMP(3) NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'Open',
  "notes" TEXT,
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "crm_follow_up_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "crm_follow_up_parent_check" CHECK (("inquiryId" IS NOT NULL) <> ("leadId" IS NOT NULL))
);

CREATE TABLE "crm_audit_event" (
  "id" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "targetType" TEXT NOT NULL,
  "targetId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "crm_audit_event_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "crm_legacy_import" (
  "id" TEXT NOT NULL,
  "actorId" TEXT NOT NULL,
  "sourceKey" TEXT NOT NULL,
  "contents" BYTEA NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "crm_legacy_import_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "crm_client_account_originLeadId_key" ON "crm_client_account"("originLeadId");
CREATE UNIQUE INDEX "crm_client_account_legacyKey_key" ON "crm_client_account"("legacyKey");
CREATE UNIQUE INDEX "crm_contact_organizationId_email_key" ON "crm_contact"("organizationId", "email");
CREATE INDEX "crm_client_account_organizationId_status_idx" ON "crm_client_account"("organizationId", "status");
CREATE INDEX "crm_client_account_ownerId_idx" ON "crm_client_account"("ownerId");
CREATE INDEX "crm_inquiry_status_createdAt_idx" ON "crm_inquiry"("status", "createdAt");
CREATE UNIQUE INDEX "crm_inquiry_submissionKey_key" ON "crm_inquiry"("submissionKey");
CREATE UNIQUE INDEX "crm_inquiry_legacyKey_key" ON "crm_inquiry"("legacyKey");
CREATE INDEX "crm_inquiry_assignedToId_status_idx" ON "crm_inquiry"("assignedToId", "status");
CREATE INDEX "crm_inquiry_email_createdAt_idx" ON "crm_inquiry"("email", "createdAt");
CREATE UNIQUE INDEX "crm_lead_inquiryId_key" ON "crm_lead"("inquiryId");
CREATE INDEX "crm_lead_stage_temperature_idx" ON "crm_lead"("stage", "temperature");
CREATE INDEX "crm_lead_ownerId_stage_idx" ON "crm_lead"("ownerId", "stage");
CREATE INDEX "crm_lead_expectedCloseDate_idx" ON "crm_lead"("expectedCloseDate");
CREATE INDEX "crm_follow_up_assignedToId_status_dueAt_idx" ON "crm_follow_up"("assignedToId", "status", "dueAt");
CREATE INDEX "crm_follow_up_inquiryId_dueAt_idx" ON "crm_follow_up"("inquiryId", "dueAt");
CREATE INDEX "crm_follow_up_leadId_dueAt_idx" ON "crm_follow_up"("leadId", "dueAt");
CREATE INDEX "crm_audit_event_targetType_targetId_createdAt_idx" ON "crm_audit_event"("targetType", "targetId", "createdAt");
CREATE INDEX "crm_audit_event_actorId_createdAt_idx" ON "crm_audit_event"("actorId", "createdAt");
CREATE UNIQUE INDEX "crm_legacy_import_actorId_sourceKey_key" ON "crm_legacy_import"("actorId", "sourceKey");
CREATE INDEX "crm_legacy_import_createdAt_idx" ON "crm_legacy_import"("createdAt");

ALTER TABLE "team_project" ADD COLUMN "clientAccountId" TEXT;
CREATE INDEX "team_project_clientAccountId_idx" ON "team_project"("clientAccountId");

ALTER TABLE "crm_contact" ADD CONSTRAINT "crm_contact_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "client_organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "crm_client_account" ADD CONSTRAINT "crm_client_account_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "client_organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "crm_client_account" ADD CONSTRAINT "crm_client_account_primaryContactId_fkey" FOREIGN KEY ("primaryContactId") REFERENCES "crm_contact"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "crm_client_account" ADD CONSTRAINT "crm_client_account_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "crm_client_account" ADD CONSTRAINT "crm_client_account_originLeadId_fkey" FOREIGN KEY ("originLeadId") REFERENCES "crm_lead"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "crm_inquiry" ADD CONSTRAINT "crm_inquiry_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "crm_inquiry" ADD CONSTRAINT "crm_inquiry_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "client_organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "crm_lead" ADD CONSTRAINT "crm_lead_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "crm_inquiry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "crm_lead" ADD CONSTRAINT "crm_lead_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "client_organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "crm_lead" ADD CONSTRAINT "crm_lead_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "crm_follow_up" ADD CONSTRAINT "crm_follow_up_inquiryId_fkey" FOREIGN KEY ("inquiryId") REFERENCES "crm_inquiry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "crm_follow_up" ADD CONSTRAINT "crm_follow_up_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "crm_lead"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "crm_follow_up" ADD CONSTRAINT "crm_follow_up_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "crm_audit_event" ADD CONSTRAINT "crm_audit_event_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "crm_legacy_import" ADD CONSTRAINT "crm_legacy_import_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "team_project" ADD CONSTRAINT "team_project_clientAccountId_fkey" FOREIGN KEY ("clientAccountId") REFERENCES "crm_client_account"("id") ON DELETE SET NULL ON UPDATE CASCADE;
