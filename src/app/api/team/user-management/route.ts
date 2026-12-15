import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import { z } from "zod";
import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptPrivateValue } from "@/lib/private-user-data";
import {
    deletePrivateUserFile,
    storePrivateUserFile,
} from "@/lib/private-user-files.server";
import {
    ACCOUNT_TYPES,
    getUserManagementActor,
    isProtectedSuperAdmin,
    normalizeOrganizationName,
} from "@/lib/team-user-management";
import {
    isPasswordPolicySatisfied,
    PASSWORD_POLICY_ERROR,
} from "@/lib/password-policy";

export const runtime = "nodejs";

const optionalText = z.string().trim().max(2000).optional().or(z.literal(""));
const dateField = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => !Number.isNaN(Date.parse(value)))
    .optional()
    .or(z.literal(""));
const createSchema = z.object({
    accountType: z.enum(ACCOUNT_TYPES).default("Regular User"),
    primaryRole: z.enum(["TEAM", "CLIENT", "AFFILIATE_MARKETER"]),
    teamDesignation: z
        .enum([
            "MANAGER",
            "GRAPHIC_DESIGNER",
            "WEB_DEVELOPER",
            "MARKETER",
            "SEO_SPECIALIST",
        ])
        .optional()
        .or(z.literal("")),
    clientPortalRole: z.enum(["CLIENT_ADMIN", "CLIENT_MEMBER"]).optional(),
    clientProjectIds: z.preprocess(
        (value) =>
            typeof value === "string"
                ? value
                      .split(",")
                      .map((part) => part.trim())
                      .filter(Boolean)
                : value,
        z.array(z.string().uuid()).max(100).default([]),
    ),
    verifyEmailIndependently: z
        .enum(["true", "false"])
        .optional()
        .default("false"),
    isActive: z.enum(["true", "false"]).optional().default("true"),
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().max(100).optional().or(z.literal("")),
    email: z.string().trim().email().max(254),
    phone: z
        .string()
        .trim()
        .min(8)
        .max(24)
        .regex(/^\+[0-9().\-\s]{8,24}$/)
        .refine((value) => {
            const digits = value.replace(/\D/g, "");
            return digits.length >= 8 && digits.length <= 15;
        }, "Enter a valid international phone number."),
    password: z
        .string()
        .refine(isPasswordPolicySatisfied, PASSWORD_POLICY_ERROR),
    dateOfBirth: dateField,
    addressLine: z.string().trim().min(1).max(500),
    postalCode: z.string().trim().max(40).optional().or(z.literal("")),
    city: z.string().trim().min(1).max(120),
    stateProvince: z.string().trim().max(120).optional().or(z.literal("")),
    country: z.string().trim().min(2).max(100),
    identityDocumentType: z
        .enum([
            "CNIC",
            "Passport",
            "National Identity Card",
            "Birth Certificate",
            "Other",
        ])
        .optional(),
    identityDocumentNumber: z
        .string()
        .trim()
        .max(100)
        .optional()
        .or(z.literal("")),
    identityDocumentIssueDate: dateField,
    notes: optionalText,
    organizationId: z.string().uuid().optional().or(z.literal("")),
    newOrganizationName: z
        .string()
        .trim()
        .min(2)
        .max(160)
        .optional()
        .or(z.literal("")),
    organizationWebsite: z
        .string()
        .trim()
        .url()
        .max(2048)
        .optional()
        .or(z.literal("")),
    clientJobTitle: z.string().trim().max(160).optional().or(z.literal("")),
    clientDepartment: z.string().trim().max(160).optional().or(z.literal("")),
    clientNotes: optionalText,
    adminSpecialization: optionalText,
    customAdminSpecialization: optionalText,
    adminDesignation: optionalText,
    managerDepartment: optionalText,
    managementArea: optionalText,
    managerDesignation: optionalText,
    reportingManagerId: z.string().uuid().optional().or(z.literal("")),
    employeeCategory: optionalText,
    customEmployeeCategory: optionalText,
    employeeDesignation: optionalText,
    joiningDate: dateField,
    resumeLink: z.string().trim().url().max(2048).optional().or(z.literal("")),
    portfolioLink: z
        .string()
        .trim()
        .url()
        .max(2048)
        .optional()
        .or(z.literal("")),
});

async function validatePrivateFile(
    form: FormData,
    key: string,
    types: string[],
) {
    const value = form.get(key);
    if (!(value instanceof File) || value.size === 0) return null;
    if (value.size > 5 * 1024 * 1024 || !types.includes(value.type)) {
        throw new Error(`Invalid ${key} file. Use an allowed file up to 5 MB.`);
    }
    const contents = Buffer.from(await value.arrayBuffer());
    const signatureOk =
        value.type === "image/jpeg"
            ? contents[0] === 0xff &&
              contents[1] === 0xd8 &&
              contents[2] === 0xff
            : value.type === "image/png"
              ? contents
                    .subarray(0, 8)
                    .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
              : value.type === "image/webp"
                ? contents.subarray(0, 4).toString() === "RIFF" &&
                  contents.subarray(8, 12).toString() === "WEBP"
                : value.type === "application/pdf"
                  ? contents.subarray(0, 5).toString() === "%PDF-"
                  : false;
    if (!signatureOk) throw new Error(`Invalid ${key} file content.`);
    return {
        kind: key,
        fileName:
            value.name.replace(/[\r\n"\\/]/g, "_").slice(0, 120) || "document",
        contentType: value.type,
        sizeBytes: value.size,
        bytes: contents,
    };
}

async function enableNewUserOtp(
    userId: string,
    password: string,
    adminId: string,
    requestHeaders: Headers,
) {
    const impersonation = await auth.api.impersonateUser({
        body: { userId },
        headers: requestHeaders,
        returnHeaders: true,
    });
    const cookie = impersonation.headers
        .getSetCookie()
        .map((value) => value.split(";", 1)[0])
        .join("; ");
    if (!cookie)
        throw new Error("Could not start secure OTP setup for this account.");

    try {
        await auth.api.enableTwoFactor({
            body: { password, method: "otp" },
            headers: new Headers({ cookie }),
        });
    } finally {
        await prisma.session.deleteMany({
            where: { userId, impersonatedBy: adminId },
        });
    }
}

export async function GET(request: NextRequest) {
    if (!isAuthEnabled)
        return NextResponse.json(
            { error: "Authentication is temporarily unavailable." },
            { status: 503 },
        );
    const actor = await getUserManagementActor();
    if (!actor)
        return NextResponse.json({ error: "Not found" }, { status: 404 });

    const url = request.nextUrl;
    if (url.searchParams.has("organizations")) {
        const q = (url.searchParams.get("q") || "").trim();
        const organizations = await prisma.clientOrganization.findMany({
            where: q
                ? { name: { contains: q, mode: "insensitive" } }
                : undefined,
            orderBy: { name: "asc" },
            take: 20,
            select: { id: true, name: true },
        });
        return NextResponse.json({ organizations });
    }
    const projectsForOrg = url.searchParams.get("projectsForOrg");
    if (projectsForOrg) {
        const projects = await prisma.teamProject.findMany({
            where: {
                OR: [
                    { organizationId: projectsForOrg },
                    { clientAccount: { organizationId: projectsForOrg } },
                ],
            },
            select: { id: true, name: true },
            orderBy: { name: "asc" },
            take: 100,
        });
        return NextResponse.json({ projects });
    }

    const page = Math.max(
        1,
        Math.floor(Number(url.searchParams.get("page")) || 1),
    );
    const pageSize = Math.min(
        50,
        Math.max(1, Math.floor(Number(url.searchParams.get("pageSize")) || 20)),
    );
    const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
    const role = url.searchParams.get("role");
    const status = url.searchParams.get("status");
    const department = url.searchParams.get("department");
    const organizationId = url.searchParams.get("organizationId");
    const fromDate = url.searchParams.get("fromDate");
    const toDate = url.searchParams.get("toDate");
    const sort = ["name", "email", "role", "createdAt"].includes(
        url.searchParams.get("sort") || "",
    )
        ? (url.searchParams.get("sort") as
              "name" | "email" | "role" | "createdAt")
        : "createdAt";
    const direction =
        url.searchParams.get("direction") === "asc" ? "asc" : "desc";
    const accountRoleFilter =
        role === "Admin" || role === "admin"
            ? "admin"
            : role === "Client" || role === "client"
              ? "client"
              : role === "Regular User" || role === "user"
                ? "user"
                : undefined;
    const where = {
        ...(accountRoleFilter ? { role: accountRoleFilter } : {}),
        ...(status === "active"
            ? { isActive: true }
            : status === "disabled"
              ? { isActive: false }
              : {}),
        ...(department
            ? {
                  profile: {
                      is: {
                          OR: [
                              {
                                  employeeCategory: {
                                      contains: department,
                                      mode: "insensitive" as const,
                                  },
                              },
                              {
                                  managerDepartment: {
                                      contains: department,
                                      mode: "insensitive" as const,
                                  },
                              },
                          ],
                      },
                  },
              }
            : {}),
        ...(organizationId
            ? { clientMembership: { is: { organizationId } } }
            : {}),
        ...((fromDate && !Number.isNaN(Date.parse(fromDate))) ||
        (toDate && !Number.isNaN(Date.parse(toDate)))
            ? {
                  createdAt: {
                      ...(fromDate && !Number.isNaN(Date.parse(fromDate))
                          ? { gte: new Date(fromDate) }
                          : {}),
                      ...(toDate && !Number.isNaN(Date.parse(toDate))
                          ? { lte: new Date(`${toDate}T23:59:59.999`) }
                          : {}),
                  },
              }
            : {}),
        ...(q
            ? {
                  OR: [
                      { name: { contains: q, mode: "insensitive" as const } },
                      { email: { contains: q, mode: "insensitive" as const } },
                      { phone: { contains: q, mode: "insensitive" as const } },
                      { id: { contains: q, mode: "insensitive" as const } },
                  ],
              }
            : {}),
    };
    const [total, users] = await prisma.$transaction([
        prisma.user.count({ where }),
        prisma.user.findMany({
            where,
            orderBy: { [sort]: direction },
            skip: (page - 1) * pageSize,
            take: pageSize,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isBootstrapAdmin: true,
                isActive: true,
                createdAt: true,
                image: true,
                privateFiles: {
                    where: { kind: "profilePhoto" },
                    take: 1,
                    select: { id: true },
                },
                profile: {
                    select: {
                        firstName: true,
                        lastName: true,
                        employeeCategory: true,
                        customEmployeeCategory: true,
                        managerDepartment: true,
                    },
                },
                clientMembership: {
                    select: {
                        portalRole: true,
                        organization: { select: { id: true, name: true } },
                    },
                },
            },
        }),
    ]);
    const [
        totalUsers,
        roleCounts,
        activeCount,
        disabledCount,
        recentUsers,
        departments,
        organizations,
        recentActivity,
    ] = await Promise.all([
        prisma.user.count(),
        prisma.user.groupBy({ by: ["role"], _count: { _all: true } }),
        prisma.user.count({ where: { isActive: true } }),
        prisma.user.count({ where: { isActive: false } }),
        prisma.user.findMany({
            take: 6,
            orderBy: { createdAt: "desc" },
            select: { id: true, name: true, role: true, createdAt: true },
        }),
        prisma.userProfile.groupBy({
            by: ["employeeCategory"],
            _count: { _all: true },
            where: { employeeCategory: { not: null } },
        }),
        prisma.clientOrganization.findMany({
            take: 6,
            orderBy: { memberships: { _count: "desc" } },
            select: {
                id: true,
                name: true,
                _count: { select: { memberships: true } },
            },
        }),
        prisma.userAuditLog.findMany({
            take: 8,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                action: true,
                summary: true,
                createdAt: true,
                actor: { select: { name: true } },
            },
        }),
    ]);
    const [superAdminCount, clientAccountCount] = await Promise.all([
        prisma.user.count({ where: { isBootstrapAdmin: true } }),
        prisma.clientMembership.count(),
    ]);
    const countForRole = (name: string) =>
        roleCounts.find((item) => item.role === name)?._count._all || 0;
    return NextResponse.json({
        users: users.map((user) => ({
            ...user,
            role:
                user.role === "admin"
                    ? "Admin"
                    : user.role === "client"
                      ? "Client"
                      : "Regular User",
            profilePhotoId: user.privateFiles[0]?.id || null,
        })),
        pagination: {
            page,
            pageSize,
            total,
            pageCount: Math.ceil(total / pageSize),
        },
        stats: {
            totalUsers,
            superAdmins: superAdminCount,
            administrators: Math.max(
                0,
                countForRole("admin") - superAdminCount,
            ),
            regularUsers: countForRole("user"),
            managers: 0,
            employees: 0,
            affiliateMarketers: 0,
            clients: Math.max(countForRole("client"), clientAccountCount),
            activeUsers: activeCount,
            disabledUsers: disabledCount,
        },
        roleCounts: roleCounts.map(({ role, _count }) => ({
            role:
                role === "admin"
                    ? "Admin"
                    : role === "client"
                      ? "Client"
                      : role === "user"
                        ? "Regular User"
                        : "Unassigned",
            count: _count._all,
        })),
        departments: departments.map((item) => ({
            name: item.employeeCategory || "Other",
            count: item._count._all,
        })),
        organizations: organizations.map((item) => ({
            id: item.id,
            name: item.name,
            count: item._count.memberships,
        })),
        recentUsers,
        recentActivity,
    });
}

export async function POST(request: NextRequest) {
    if (!isAuthEnabled)
        return NextResponse.json(
            { error: "Authentication is temporarily unavailable." },
            { status: 503 },
        );
    const actor = await getUserManagementActor();
    if (!actor)
        return NextResponse.json({ error: "Not found" }, { status: 404 });

    let authUserId: string | undefined;
    const uploadedObjectKeys: string[] = [];
    try {
        const form = await request.formData();
        const raw = form.get("profile");
        if (typeof raw !== "string")
            return NextResponse.json(
                { error: "Missing user profile." },
                { status: 400 },
            );
        const parsed = createSchema.safeParse(JSON.parse(raw));
        if (!parsed.success)
            return NextResponse.json(
                {
                    error:
                        parsed.error.issues[0]?.message || "Invalid profile.",
                },
                { status: 400 },
            );
        const data = parsed.data;
        if (data.primaryRole === "TEAM" && !data.teamDesignation)
            return NextResponse.json(
                { error: "Select a team designation." },
                { status: 400 },
            );
        if (data.primaryRole === "CLIENT" && data.accountType !== "Client")
            return NextResponse.json(
                { error: "Client accounts must use the Client account type." },
                { status: 400 },
            );
        if (data.primaryRole !== "CLIENT" && data.accountType === "Client")
            return NextResponse.json(
                {
                    error: "Only CLIENT accounts may use the Client account type.",
                },
                { status: 400 },
            );
        if (
            data.accountType === "Client" &&
            Boolean(data.organizationId) ===
                Boolean(data.newOrganizationName?.trim())
        )
            return NextResponse.json(
                {
                    error: "Choose one existing organization or enter a new organization name.",
                },
                { status: 400 },
            );
        const files = (
            await Promise.all([
                validatePrivateFile(form, "profilePhoto", [
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                ]),
                validatePrivateFile(form, "identityFront", [
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                    "application/pdf",
                ]),
                validatePrivateFile(form, "identityBack", [
                    "image/jpeg",
                    "image/png",
                    "image/webp",
                    "application/pdf",
                ]),
                validatePrivateFile(form, "resumeFile", ["application/pdf"]),
            ])
        ).filter((file): file is NonNullable<typeof file> => !!file);

        const account = await auth.api.createUser({
            body: {
                name: [data.firstName, data.lastName].filter(Boolean).join(" "),
                email: data.email.toLowerCase(),
                password: data.password,
                role: "user",
            },
            headers: request.headers,
        });
        authUserId = account.user.id;
        await enableNewUserOtp(
            account.user.id,
            data.password,
            actor.id,
            request.headers,
        );
        const storedFiles = await Promise.all(
            files.map(async ({ bytes, ...file }) => {
                const objectKey = await storePrivateUserFile({
                    userId: account.user.id,
                    kind: file.kind,
                    bytes,
                    contentType: file.contentType,
                });
                uploadedObjectKeys.push(objectKey);
                return { ...file, objectKey, contents: null };
            }),
        );

        const created = await prisma.$transaction(async (tx) => {
            const user = await tx.user.update({
                where: { id: authUserId },
                data: {
                    name: [data.firstName, data.lastName]
                        .filter(Boolean)
                        .join(" "),
                    email: data.email.toLowerCase(),
                    phone: data.phone,
                    role: data.primaryRole === "CLIENT" ? "client" : "user",
                    primaryRole: data.primaryRole,
                    teamDesignation:
                        data.primaryRole === "TEAM"
                            ? data.teamDesignation || null
                            : null,
                    isActive: data.isActive !== "false",
                    emailVerified: data.verifyEmailIndependently === "true",
                    mustChangePassword: true,
                    twoFactorEnabled: true,
                },
            });
            await tx.userProfile.create({
                data: {
                    userId: user.id,
                    firstName: data.firstName,
                    lastName: data.lastName || null,
                    dateOfBirth: data.dateOfBirth
                        ? new Date(data.dateOfBirth)
                        : null,
                    addressLine: data.addressLine,
                    postalCode: data.postalCode || null,
                    city: data.city,
                    stateProvince: data.stateProvince || null,
                    country: data.country,
                    identityDocumentType: data.identityDocumentType || null,
                    identityDocumentNumber: data.identityDocumentNumber
                        ? encryptPrivateValue(data.identityDocumentNumber)
                        : null,
                    identityDocumentIssueDate: data.identityDocumentIssueDate
                        ? new Date(data.identityDocumentIssueDate)
                        : null,
                    adminSpecialization: data.adminSpecialization || null,
                    customAdminSpecialization:
                        data.customAdminSpecialization || null,
                    adminDesignation: data.adminDesignation || null,
                    managerDepartment: data.managerDepartment || null,
                    managementArea: data.managementArea || null,
                    managerDesignation: data.managerDesignation || null,
                    reportingManagerId: data.reportingManagerId || null,
                    employeeCategory: data.employeeCategory || null,
                    customEmployeeCategory: data.customEmployeeCategory || null,
                    employeeDesignation: data.employeeDesignation || null,
                    joiningDate: data.joiningDate
                        ? new Date(data.joiningDate)
                        : null,
                    resumeLink: data.resumeLink || null,
                    portfolioLink: data.portfolioLink || null,
                    notes: data.notes || null,
                },
            });
            if (data.accountType === "Client") {
                const organization = data.organizationId
                    ? await tx.clientOrganization.findUnique({
                          where: { id: data.organizationId },
                          select: { id: true },
                      })
                    : await tx.clientOrganization.create({
                          data: {
                              name: data.newOrganizationName!.trim(),
                              normalizedName: normalizeOrganizationName(
                                  data.newOrganizationName!,
                              ),
                              website: data.organizationWebsite || null,
                          },
                          select: { id: true },
                      });
                if (!organization)
                    throw new Error(
                        "The selected client organization was not found.",
                    );
                await tx.clientMembership.create({
                    data: {
                        userId: user.id,
                        organizationId: organization.id,
                        portalRole: data.clientPortalRole || "CLIENT_MEMBER",
                        jobTitle: data.clientJobTitle || null,
                        department: data.clientDepartment || null,
                        notes: data.clientNotes || null,
                    },
                });
                if (data.clientProjectIds.length) {
                    const projects = await tx.teamProject.findMany({
                        where: {
                            id: { in: data.clientProjectIds },
                            OR: [
                                { organizationId: organization.id },
                                {
                                    clientAccount: {
                                        organizationId: organization.id,
                                    },
                                },
                            ],
                        },
                        select: { id: true },
                    });
                    if (projects.length !== new Set(data.clientProjectIds).size)
                        throw new Error(
                            "Choose only projects belonging to the selected client organization.",
                        );
                    await tx.projectClientMembership.createMany({
                        data: projects.map((project) => ({
                            projectId: project.id,
                            userId: user.id,
                            membershipRole:
                                data.clientPortalRole || "CLIENT_MEMBER",
                            assignedById: actor.id,
                        })),
                    });
                }
            }
            if (data.primaryRole === "AFFILIATE_MARKETER") {
                await tx.affiliateProfile.create({
                    data: {
                        userId: user.id,
                        code: `CZN-${randomBytes(4).toString("hex").toUpperCase()}`,
                    },
                });
            }
            if (data.isActive === "false")
                await tx.session.deleteMany({ where: { userId: user.id } });
            if (files.length)
                await tx.privateUserFile.createMany({
                    data: storedFiles.map((file) => ({
                        ...file,
                        userId: user.id,
                    })),
                });
            await tx.userAuditLog.create({
                data: {
                    actorId: actor.id,
                    targetUserId: user.id,
                    action: "account.created",
                    summary: `Created ${data.accountType} account.`,
                },
            });
            return { id: user.id };
        });
        if (data.verifyEmailIndependently !== "true") {
            await auth.api.sendVerificationOTP({
                body: {
                    email: data.email.toLowerCase(),
                    type: "email-verification",
                },
            });
        }
        return NextResponse.json(
            {
                ...created,
                emailVerificationRequired:
                    data.verifyEmailIndependently !== "true",
            },
            { status: 201 },
        );
    } catch (error) {
        await Promise.all(
            uploadedObjectKeys.map((key) =>
                deletePrivateUserFile(key).catch(() => undefined),
            ),
        );
        if (authUserId)
            await prisma.user
                .delete({ where: { id: authUserId } })
                .catch(() => undefined);
        const message =
            error instanceof Error
                ? error.message
                : "Unable to create the account.";
        const status = /already exists|unique constraint/i.test(message)
            ? 409
            : /Invalid .* file/i.test(message)
              ? 400
              : 400;
        return NextResponse.json(
            {
                error:
                    status === 409
                        ? "An account or organization with that information already exists."
                        : message,
            },
            { status },
        );
    }
}
