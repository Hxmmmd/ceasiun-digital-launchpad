import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import auth from "@/lib/auth";
import { BUSINESS_ROLE_OPTIONS } from "@/lib/team-user-management-constants";
export {
    ACCOUNT_TYPES,
    BUSINESS_ROLE_OPTIONS,
    ADMIN_SPECIALIZATIONS,
    EMPLOYEE_CATEGORIES,
} from "@/lib/team-user-management-constants";
export type { AccountType } from "@/lib/team-user-management-constants";
export type BusinessRole = (typeof BUSINESS_ROLE_OPTIONS)[number];

const bootstrapEmail =
    process.env.CEASIUN_SUPER_ADMIN_EMAIL?.trim().toLowerCase();

export function isProtectedSuperAdmin(user: {
    id: string;
    email: string;
    isBootstrapAdmin?: boolean | null;
}) {
    return (
        user.isBootstrapAdmin === true ||
        (!!bootstrapEmail && user.email.toLowerCase() === bootstrapEmail)
    );
}

export function isAdminAccount(user: { role: string | null | undefined }) {
    return user.role === "admin";
}

export async function getUserManagementActor() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (
        !session ||
        (session.user.mustChangePassword && !session.user.isBootstrapAdmin) ||
        !session.user.twoFactorEnabled
    )
        return null;
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isBootstrapAdmin: true,
            isActive: true,
        },
    });
    if (
        !user?.isActive ||
        !isAdminAccount(user) ||
        !isProtectedSuperAdmin(user)
    )
        return null;
    return user;
}

export function maskIdentityNumber(value: string | null | undefined) {
    if (!value) return null;
    return `••••••${value.slice(-4)}`;
}

export function normalizeOrganizationName(value: string) {
    return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function safeFileName(value: string) {
    return value.replace(/[\r\n"\\/]/g, "_").slice(0, 120) || "document";
}
