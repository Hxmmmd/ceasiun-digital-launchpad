import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
    decryptPrivateValue,
    encryptPrivateValue,
} from "@/lib/private-user-data";
import {
    ACCOUNT_ROLES,
    getUserManagementActor,
    isProtectedSuperAdmin,
} from "@/lib/team-user-management";

const updateSchema = z.object({
    role: z.enum(ACCOUNT_ROLES).optional(),
    isActive: z.boolean().optional(),
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().max(100).optional().or(z.literal("")),
    email: z.string().trim().email().max(254).optional(),
    phone: z
        .string()
        .trim()
        .min(8)
        .max(24)
        .regex(/^\+[0-9().\-\s]{8,24}$/)
        .refine((value) => {
            const digits = value.replace(/\D/g, "");
            return digits.length >= 8 && digits.length <= 15;
        }, "Enter a valid international phone number.")
        .optional(),
    addressLine: z.string().trim().min(1).max(500).optional(),
    postalCode: z.string().trim().max(40).optional().or(z.literal("")),
    city: z.string().trim().min(1).max(120).optional(),
    stateProvince: z.string().trim().max(120).optional().or(z.literal("")),
    country: z.string().trim().min(2).max(100).optional(),
    dateOfBirth: z.string().optional().or(z.literal("")),
    identityDocumentType: z
        .enum([
            "CNIC",
            "Passport",
            "National Identity Card",
            "Birth Certificate",
            "Other",
        ])
        .optional()
        .or(z.literal("")),
    identityDocumentNumber: z
        .string()
        .trim()
        .max(100)
        .optional()
        .or(z.literal("")),
    identityDocumentIssueDate: z.string().optional().or(z.literal("")),
    adminSpecialization: z.string().max(200).optional().or(z.literal("")),
    customAdminSpecialization: z.string().max(200).optional().or(z.literal("")),
    adminDesignation: z.string().max(200).optional().or(z.literal("")),
    managerDepartment: z.string().max(200).optional().or(z.literal("")),
    managementArea: z.string().max(200).optional().or(z.literal("")),
    managerDesignation: z.string().max(200).optional().or(z.literal("")),
    reportingManagerId: z.string().optional().or(z.literal("")),
    employeeCategory: z.string().max(200).optional().or(z.literal("")),
    customEmployeeCategory: z.string().max(200).optional().or(z.literal("")),
    employeeDesignation: z.string().max(200).optional().or(z.literal("")),
    joiningDate: z.string().optional().or(z.literal("")),
    resumeLink: z
        .string()
        .url()
        .refine((value) =>
            ["http:", "https:"].includes(new URL(value).protocol),
        )
        .optional()
        .or(z.literal("")),
    portfolioLink: z
        .string()
        .url()
        .refine((value) =>
            ["http:", "https:"].includes(new URL(value).protocol),
        )
        .optional()
        .or(z.literal("")),
    notes: z.string().max(2000).optional().or(z.literal("")),
    organizationId: z.string().optional(),
    clientPortalRole: z.enum(["Client Admin", "Client Member"]).optional(),
    clientJobTitle: z.string().max(200).optional().or(z.literal("")),
    clientDepartment: z.string().max(200).optional().or(z.literal("")),
    clientNotes: z.string().max(2000).optional().or(z.literal("")),
});

type Context = { params: Promise<{ userId: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
    const actor = await getUserManagementActor();
    if (!actor)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { userId } = await params;
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            isActive: true,
            image: true,
            createdAt: true,
            updatedAt: true,
            profile: true,
            clientMembership: {
                include: { organization: { select: { id: true, name: true } } },
            },
            privateFiles: {
                select: {
                    id: true,
                    kind: true,
                    fileName: true,
                    contentType: true,
                    sizeBytes: true,
                    createdAt: true,
                },
                orderBy: { createdAt: "desc" },
            },
            auditTargets: {
                take: 15,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    action: true,
                    summary: true,
                    createdAt: true,
                    actor: { select: { name: true } },
                },
            },
        },
    });
    if (!user)
        return NextResponse.json({ error: "User not found." }, { status: 404 });
    return NextResponse.json({
        ...user,
        profile: user.profile
            ? {
                  ...user.profile,
                  identityDocumentNumber: decryptPrivateValue(
                      user.profile.identityDocumentNumber,
                  ),
              }
            : null,
        protected: isProtectedSuperAdmin(user),
    });
}

export async function PATCH(request: NextRequest, { params }: Context) {
    const actor = await getUserManagementActor();
    if (!actor)
        return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { userId } = await params;
    const target = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
            profile: { select: { firstName: true, lastName: true } },
        },
    });
    if (!target)
        return NextResponse.json({ error: "User not found." }, { status: 404 });
    if (isProtectedSuperAdmin(target))
        return NextResponse.json(
            {
                error: "The protected Super Admin account cannot be changed here.",
            },
            { status: 403 },
        );

    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success)
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message || "Invalid profile." },
            { status: 400 },
        );
    const data = parsed.data;
    const role = data.role ?? target.role;
    if (role === "Client" && !data.organizationId) {
        const membership = await prisma.clientMembership.findUnique({
            where: { userId },
            select: { id: true },
        });
        if (!membership)
            return NextResponse.json(
                { error: "A client account needs an organization." },
                { status: 400 },
            );
    }

    try {
        await prisma.$transaction(async (tx) => {
            const profileData = Object.fromEntries(
                Object.entries({
                    firstName: data.firstName,
                    lastName: data.lastName,
                    addressLine: data.addressLine,
                    postalCode: data.postalCode,
                    city: data.city,
                    stateProvince: data.stateProvince,
                    country: data.country,
                    dateOfBirth: data.dateOfBirth
                        ? new Date(data.dateOfBirth)
                        : data.dateOfBirth === ""
                          ? null
                          : undefined,
                    identityDocumentType: data.identityDocumentType,
                    identityDocumentNumber: data.identityDocumentNumber
                        ? data.identityDocumentNumber.startsWith("enc:v1:")
                            ? data.identityDocumentNumber
                            : encryptPrivateValue(data.identityDocumentNumber)
                        : data.identityDocumentNumber,
                    identityDocumentIssueDate: data.identityDocumentIssueDate
                        ? new Date(data.identityDocumentIssueDate)
                        : data.identityDocumentIssueDate === ""
                          ? null
                          : undefined,
                    adminSpecialization: data.adminSpecialization,
                    customAdminSpecialization: data.customAdminSpecialization,
                    adminDesignation: data.adminDesignation,
                    managerDepartment: data.managerDepartment,
                    managementArea: data.managementArea,
                    managerDesignation: data.managerDesignation,
                    reportingManagerId: data.reportingManagerId,
                    employeeCategory: data.employeeCategory,
                    customEmployeeCategory: data.customEmployeeCategory,
                    employeeDesignation: data.employeeDesignation,
                    joiningDate: data.joiningDate
                        ? new Date(data.joiningDate)
                        : data.joiningDate === ""
                          ? null
                          : undefined,
                    resumeLink: data.resumeLink,
                    portfolioLink: data.portfolioLink,
                    notes: data.notes,
                }).filter(([, value]) => value !== undefined),
            );
            await tx.user.update({
                where: { id: userId },
                data: {
                    ...(data.email ? { email: data.email.toLowerCase() } : {}),
                    ...(data.phone ? { phone: data.phone } : {}),
                    ...(data.isActive !== undefined
                        ? { isActive: data.isActive }
                        : {}),
                    ...(data.role ? { role: data.role } : {}),
                    ...(data.firstName !== undefined ||
                    data.lastName !== undefined
                        ? {
                              name: [
                                  data.firstName ??
                                      target.profile?.firstName ??
                                      target.name.trim().split(/\s+/)[0] ??
                                      "",
                                  data.lastName ??
                                      target.profile?.lastName ??
                                      target.name
                                          .trim()
                                          .split(/\s+/)
                                          .slice(1)
                                          .join(" "),
                              ]
                                  .filter(Boolean)
                                  .join(" "),
                          }
                        : {}),
                    profile: Object.keys(profileData).length
                        ? {
                              upsert: {
                                  create: {
                                      firstName:
                                          data.firstName ||
                                          target.name.trim().split(/\s+/)[0] ||
                                          null,
                                      addressLine: data.addressLine || null,
                                      city: data.city || null,
                                      country: data.country || null,
                                      ...profileData,
                                  },
                                  update: profileData,
                              },
                          }
                        : undefined,
                },
            });
            if (role === "Client") {
                const membership = await tx.clientMembership.findUnique({
                    where: { userId },
                });
                if (membership)
                    await tx.clientMembership.update({
                        where: { userId },
                        data: {
                            ...(data.organizationId
                                ? { organizationId: data.organizationId }
                                : {}),
                            ...(data.clientPortalRole
                                ? { portalRole: data.clientPortalRole }
                                : {}),
                            ...(data.clientJobTitle !== undefined
                                ? { jobTitle: data.clientJobTitle || null }
                                : {}),
                            ...(data.clientDepartment !== undefined
                                ? { department: data.clientDepartment || null }
                                : {}),
                            ...(data.clientNotes !== undefined
                                ? { notes: data.clientNotes || null }
                                : {}),
                        },
                    });
                else if (data.organizationId)
                    await tx.clientMembership.create({
                        data: {
                            userId,
                            organizationId: data.organizationId,
                            portalRole:
                                data.clientPortalRole || "Client Member",
                            jobTitle: data.clientJobTitle || null,
                            department: data.clientDepartment || null,
                            notes: data.clientNotes || null,
                        },
                    });
            } else if (target.role === "Client") {
                await tx.clientMembership.deleteMany({ where: { userId } });
            }
            if (data.isActive === false)
                await tx.session.deleteMany({ where: { userId } });
            await tx.userAuditLog.create({
                data: {
                    actorId: actor.id,
                    targetUserId: userId,
                    action:
                        data.isActive === false
                            ? "account.disabled"
                            : data.isActive === true
                              ? "account.enabled"
                              : data.role
                                ? "account.role_updated"
                                : "account.updated",
                    summary:
                        data.isActive === false
                            ? "Disabled account."
                            : data.isActive === true
                              ? "Enabled account."
                              : data.role
                                ? `Changed account role to ${data.role}.`
                                : "Updated account profile.",
                },
            });
        });
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json(
            {
                error: "Unable to update this account. Check for duplicate email or organization details.",
            },
            { status: 400 },
        );
    }
}
