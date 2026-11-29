import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
    encryptPrivateBytes,
    encryptPrivateValue,
} from "@/lib/private-user-data";
import {
    ACCOUNT_ROLES,
    ADMIN_SPECIALIZATIONS,
    EMPLOYEE_CATEGORIES,
    getUserManagementActor,
    isProtectedSuperAdmin,
    normalizeOrganizationName,
} from "@/lib/team-user-management";

export const runtime = "nodejs";

const optionalText = z.string().trim().max(2000).optional().or(z.literal(""));
const optionalUrl = z
    .string()
    .trim()
    .url()
    .refine(
        (value) => ["http:", "https:"].includes(new URL(value).protocol),
        "Use an http or https URL.",
    )
    .optional()
    .or(z.literal(""));
const dateField = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => !Number.isNaN(Date.parse(value)))
    .optional()
    .or(z.literal(""));
const createSchema = z.object({
    role: z.enum(ACCOUNT_ROLES),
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
    password: z.string().min(12).max(128),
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
    adminSpecialization: z.enum(ADMIN_SPECIALIZATIONS).optional(),
    customAdminSpecialization: optionalText,
    adminDesignation: optionalText,
    managerDepartment: optionalText,
    managementArea: optionalText,
    managerDesignation: optionalText,
    reportingManagerId: z.string().optional().or(z.literal("")),
    employeeCategory: z.enum(EMPLOYEE_CATEGORIES).optional(),
    customEmployeeCategory: optionalText,
    employeeDesignation: optionalText,
    joiningDate: dateField,
    resumeLink: optionalUrl,
    portfolioLink: optionalUrl,
    notes: optionalText,
    organizationId: z.string().optional().or(z.literal("")),
    newOrganizationName: z
        .string()
        .trim()
        .max(200)
        .optional()
        .or(z.literal("")),
    organizationWebsite: optionalUrl,
    clientPortalRole: z.enum(["Client Admin", "Client Member"]).optional(),
    clientJobTitle: optionalText,
    clientDepartment: optionalText,
    clientNotes: optionalText,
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
        contents: encryptPrivateBytes(contents),
    };
}

export async function GET(request: NextRequest) {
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
    const where = {
        ...(role &&
        (ACCOUNT_ROLES.includes(role as (typeof ACCOUNT_ROLES)[number]) ||
            role === "Super Admin")
            ? { role }
            : {}),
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
    const countForRole = (name: string) =>
        roleCounts.find((item) => item.role === name)?._count._all || 0;
    return NextResponse.json({
        users: users.map((user) => ({
            ...user,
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
            superAdmins: roleCounts
                .filter((item) => item.role === "Super Admin")
                .reduce((n, item) => n + item._count._all, 0),
            administrators: countForRole("Admin"),
            managers: countForRole("Manager"),
            employees: countForRole("Employee"),
            affiliateMarketers: countForRole("Affiliate Marketer"),
            clients: countForRole("Client"),
            activeUsers: activeCount,
            disabledUsers: disabledCount,
        },
        roleCounts: roleCounts.map(({ role, _count }) => ({
            role: role || "Unassigned",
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
    const actor = await getUserManagementActor();
    if (!actor)
        return NextResponse.json({ error: "Not found" }, { status: 404 });

    let authUserId: string | undefined;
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
        if (data.role === "Employee" && !data.employeeCategory)
            return NextResponse.json(
                { error: "Choose an employee category." },
                { status: 400 },
            );
        if (
            data.role === "Admin" &&
            data.adminSpecialization === "Custom" &&
            !data.customAdminSpecialization?.trim()
        )
            return NextResponse.json(
                { error: "Enter the custom administrative specialization." },
                { status: 400 },
            );
        if (
            data.role === "Employee" &&
            data.employeeCategory === "Other / Custom" &&
            !data.customEmployeeCategory?.trim()
        )
            return NextResponse.json(
                { error: "Enter the custom employee category." },
                { status: 400 },
            );
        if (
            data.role === "Client" &&
            !data.organizationId &&
            !data.newOrganizationName?.trim()
        )
            return NextResponse.json(
                { error: "Select or add a client organization." },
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

        const account = await auth.api.signUpEmail({
            body: {
                name: [data.firstName, data.lastName].filter(Boolean).join(" "),
                email: data.email.toLowerCase(),
                password: data.password,
            },
        });
        authUserId = account.user.id;

        const organizationId =
            data.role === "Client"
                ? data.organizationId || undefined
                : undefined;
        if (organizationId) {
            const organization = await prisma.clientOrganization.findUnique({
                where: { id: organizationId },
                select: { id: true },
            });
            if (!organization)
                throw new Error(
                    "The selected client organization no longer exists.",
                );
        }

        const created = await prisma.$transaction(async (tx) => {
            const user = await tx.user.update({
                where: { id: authUserId },
                data: {
                    name: [data.firstName, data.lastName]
                        .filter(Boolean)
                        .join(" "),
                    email: data.email.toLowerCase(),
                    phone: data.phone,
                    role: data.role,
                    isActive: data.isActive !== "false",
                },
            });
            let finalOrganizationId = organizationId;
            if (
                data.role === "Client" &&
                !finalOrganizationId &&
                data.newOrganizationName
            ) {
                const organization = await tx.clientOrganization.create({
                    data: {
                        name: data.newOrganizationName,
                        normalizedName: normalizeOrganizationName(
                            data.newOrganizationName,
                        ),
                        website: data.organizationWebsite || null,
                    },
                });
                finalOrganizationId = organization.id;
            }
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
                    adminSpecialization:
                        data.role === "Admin"
                            ? data.adminSpecialization || null
                            : null,
                    customAdminSpecialization:
                        data.role === "Admin"
                            ? data.customAdminSpecialization || null
                            : null,
                    adminDesignation:
                        data.role === "Admin"
                            ? data.adminDesignation || null
                            : null,
                    managerDepartment:
                        data.role === "Manager"
                            ? data.managerDepartment || null
                            : null,
                    managementArea:
                        data.role === "Manager"
                            ? data.managementArea || null
                            : null,
                    managerDesignation:
                        data.role === "Manager"
                            ? data.managerDesignation || null
                            : null,
                    reportingManagerId:
                        data.role === "Manager"
                            ? data.reportingManagerId || null
                            : null,
                    employeeCategory:
                        data.role === "Employee"
                            ? data.employeeCategory || null
                            : null,
                    customEmployeeCategory:
                        data.role === "Employee"
                            ? data.customEmployeeCategory || null
                            : null,
                    employeeDesignation:
                        data.role === "Employee"
                            ? data.employeeDesignation || null
                            : null,
                    joiningDate: data.joiningDate
                        ? new Date(data.joiningDate)
                        : null,
                    resumeLink: data.resumeLink || null,
                    portfolioLink: data.portfolioLink || null,
                    notes: data.notes || null,
                },
            });
            if (data.role === "Client" && finalOrganizationId) {
                await tx.clientMembership.create({
                    data: {
                        userId: user.id,
                        organizationId: finalOrganizationId,
                        portalRole: data.clientPortalRole || "Client Member",
                        jobTitle: data.clientJobTitle || null,
                        department: data.clientDepartment || null,
                        notes: data.clientNotes || null,
                    },
                });
            }
            if (data.isActive === "false")
                await tx.session.deleteMany({ where: { userId: user.id } });
            if (files.length)
                await tx.privateUserFile.createMany({
                    data: files.map((file) => ({ ...file, userId: user.id })),
                });
            await tx.userAuditLog.create({
                data: {
                    actorId: actor.id,
                    targetUserId: user.id,
                    action: "account.created",
                    summary: `Created ${data.role} account.`,
                },
            });
            return { id: user.id };
        });
        return NextResponse.json(created, { status: 201 });
    } catch (error) {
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
