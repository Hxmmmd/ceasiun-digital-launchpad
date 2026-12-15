import { headers } from "next/headers";
import auth from "@/lib/auth";
import { isAuthEnabled } from "@/lib/auth-maintenance";

export async function getDashboardSession() {
    if (!isAuthEnabled) return null;
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return null;
    return session.user.isActive ? session : null;
}

export function hasInternalDashboardRole(role: string | null | undefined) {
    return role === "admin" || role === "user";
}

export async function hasDashboardAccess() {
    const session = await getDashboardSession();
    return Boolean(
        session &&
        hasInternalDashboardRole(session.user.role) &&
        (!session.user.mustChangePassword || session.user.isBootstrapAdmin) &&
        session.user.twoFactorEnabled,
    );
}
