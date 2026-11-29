import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import auth from "@/lib/auth";
import { ACCOUNT_ROLES } from "@/lib/team-user-management-constants";
import { getDemoActor } from "@/lib/demo-actor";
import { isDemoMode } from "@/lib/business-data-mode";
export {
    ACCOUNT_ROLES,
    ADMIN_SPECIALIZATIONS,
    EMPLOYEE_CATEGORIES,
} from "@/lib/team-user-management-constants";
export type AccountRole = (typeof ACCOUNT_ROLES)[number];

const bootstrapEmail =
    process.env.CEASIUN_SUPER_ADMIN_EMAIL?.trim().toLowerCase();

export function isProtectedSuperAdmin(user: {
    id: string;
    email: string;
    role: string | null;
}) {
    return (
        user.role === "Super Admin" ||
        (!!bootstrapEmail && user.email.toLowerCase() === bootstrapEmail)
    );
}

export async function getUserManagementActor() {
    if (isDemoMode()) {
        const actor = await getDemoActor();
        if (!actor || !["Super Admin", "Admin"].includes(actor.role)) return null;
        return actor;
    }
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return null;
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
        },
    });
    if (!user?.isActive || !isProtectedSuperAdmin(user)) return null;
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


