import { headers } from "next/headers";
import auth from "@/lib/auth";
import { demoAuthConfig } from "@/lib/demo-auth-config";
import { hasDemoDashboardSession } from "@/lib/demo-auth-session.server";

export async function hasDashboardAccess() {
    if (demoAuthConfig.enabled) return hasDemoDashboardSession();
    return Boolean(await auth.api.getSession({ headers: await headers() }));
}
