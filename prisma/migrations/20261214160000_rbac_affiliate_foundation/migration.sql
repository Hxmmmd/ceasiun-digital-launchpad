-- Additive foundation for app roles. Legacy Better Auth `role` values are
-- intentionally left untouched so existing accounts retain their access.
ALTER TABLE "user" ADD COLUMN "primaryRole" TEXT;
ALTER TABLE "user" ADD COLUMN "teamDesignation" TEXT;
CREATE INDEX "user_primaryRole_isActive_idx" ON "user"("primaryRole", "isActive");
ALTER TABLE "user" ADD CONSTRAINT "user_primaryRole_check" CHECK ("primaryRole" IS NULL OR "primaryRole" IN ('SUPER_ADMIN', 'TEAM', 'CLIENT', 'AFFILIATE_MARKETER'));
ALTER TABLE "user" ADD CONSTRAINT "user_teamDesignation_check" CHECK ("teamDesignation" IS NULL OR "teamDesignation" IN ('MANAGER', 'GRAPHIC_DESIGNER', 'WEB_DEVELOPER', 'MARKETER', 'SEO_SPECIALIST'));

ALTER TABLE "team_project" ADD COLUMN "organizationId" TEXT;
CREATE INDEX "team_project_organizationId_status_idx" ON "team_project"("organizationId", "status");
ALTER TABLE "team_project" ADD CONSTRAINT "team_project_organizationId_fkey"
  FOREIGN KEY ("organizationId") REFERENCES "client_organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "team_project_assignment" (
  "id" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "assignedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "team_project_assignment_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "team_project_assignment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "team_project"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "team_project_assignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "team_project_assignment_projectId_userId_key" ON "team_project_assignment"("projectId", "userId");
CREATE INDEX "team_project_assignment_userId_projectId_idx" ON "team_project_assignment"("userId", "projectId");

CREATE TABLE "project_client_membership" (
  "id" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "membershipRole" TEXT NOT NULL DEFAULT 'CLIENT_MEMBER',
  "assignedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "project_client_membership_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "project_client_membership_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "team_project"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "project_client_membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "project_client_membership_role_check" CHECK ("membershipRole" IN ('CLIENT_ADMIN', 'CLIENT_MEMBER'))
);
CREATE UNIQUE INDEX "project_client_membership_projectId_userId_key" ON "project_client_membership"("projectId", "userId");
CREATE INDEX "project_client_membership_userId_projectId_idx" ON "project_client_membership"("userId", "projectId");

CREATE TABLE "affiliate_profile" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "commissionRate" DECIMAL(7,4),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "affiliate_profile_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "affiliate_profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "affiliate_profile_userId_key" ON "affiliate_profile"("userId");
CREATE UNIQUE INDEX "affiliate_profile_code_key" ON "affiliate_profile"("code");

CREATE TABLE "referrer_record" (
  "id" TEXT NOT NULL,
  "affiliateId" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "leadId" TEXT,
  "projectId" TEXT,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "attributedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "convertedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "referrer_record_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "referrer_record_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "affiliate_profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "referrer_record_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "crm_lead"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "referrer_record_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "team_project"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "referrer_record_leadId_key" ON "referrer_record"("leadId");
CREATE UNIQUE INDEX "referrer_record_projectId_key" ON "referrer_record"("projectId");
CREATE INDEX "referrer_record_affiliateId_status_createdAt_idx" ON "referrer_record"("affiliateId", "status", "createdAt");

CREATE TABLE "affiliate_commission" (
  "id" TEXT NOT NULL,
  "affiliateId" TEXT NOT NULL,
  "referralId" TEXT NOT NULL,
  "amount" DECIMAL(12,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "approvedById" TEXT,
  "approvedAt" TIMESTAMP(3),
  "paidAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "affiliate_commission_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "affiliate_commission_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "affiliate_profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "affiliate_commission_referralId_fkey" FOREIGN KEY ("referralId") REFERENCES "referrer_record"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "affiliate_commission_referralId_key" ON "affiliate_commission"("referralId");
CREATE INDEX "affiliate_commission_affiliateId_status_createdAt_idx" ON "affiliate_commission"("affiliateId", "status", "createdAt");
