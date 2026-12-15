CREATE TABLE "user_profile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "addressLine" TEXT,
    "postalCode" TEXT,
    "city" TEXT,
    "stateProvince" TEXT,
    "country" TEXT,
    "identityDocumentType" TEXT,
    "identityDocumentNumber" TEXT,
    "identityDocumentIssueDate" TIMESTAMP(3),
    "adminSpecialization" TEXT,
    "customAdminSpecialization" TEXT,
    "adminDesignation" TEXT,
    "managerDepartment" TEXT,
    "managementArea" TEXT,
    "managerDesignation" TEXT,
    "reportingManagerId" TEXT,
    "employeeCategory" TEXT,
    "customEmployeeCategory" TEXT,
    "employeeDesignation" TEXT,
    "joiningDate" TIMESTAMP(3),
    "resumeLink" TEXT,
    "portfolioLink" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "user_profile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "client_organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "website" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "client_organization_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "client_membership" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "portalRole" TEXT NOT NULL DEFAULT 'Client Member',
    "jobTitle" TEXT,
    "department" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "client_membership_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "private_user_file" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "contents" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "private_user_file_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_audit_log" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "targetUserId" TEXT,
    "action" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "user_audit_log_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "user_profile_userId_key" ON "user_profile"("userId");
CREATE INDEX "user_role_idx" ON "user"("role");
CREATE INDEX "user_isActive_idx" ON "user"("isActive");
CREATE INDEX "user_createdAt_idx" ON "user"("createdAt");
CREATE UNIQUE INDEX "user_single_super_admin_key" ON "user"("role") WHERE "role" = 'Super Admin';
CREATE INDEX "user_profile_employeeCategory_idx" ON "user_profile"("employeeCategory");
CREATE INDEX "user_profile_managerDepartment_idx" ON "user_profile"("managerDepartment");
CREATE UNIQUE INDEX "client_organization_normalizedName_key" ON "client_organization"("normalizedName");
CREATE INDEX "client_organization_name_idx" ON "client_organization"("name");
CREATE UNIQUE INDEX "client_membership_userId_key" ON "client_membership"("userId");
CREATE INDEX "client_membership_organizationId_portalRole_idx" ON "client_membership"("organizationId", "portalRole");
CREATE INDEX "private_user_file_userId_kind_idx" ON "private_user_file"("userId", "kind");
CREATE INDEX "user_audit_log_createdAt_idx" ON "user_audit_log"("createdAt");
CREATE INDEX "user_audit_log_targetUserId_createdAt_idx" ON "user_audit_log"("targetUserId", "createdAt");

ALTER TABLE "user_profile" ADD CONSTRAINT "user_profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "client_membership" ADD CONSTRAINT "client_membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "client_membership" ADD CONSTRAINT "client_membership_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "client_organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "private_user_file" ADD CONSTRAINT "private_user_file_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_audit_log" ADD CONSTRAINT "user_audit_log_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "user_audit_log" ADD CONSTRAINT "user_audit_log_targetUserId_fkey" FOREIGN KEY ("targetUserId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
