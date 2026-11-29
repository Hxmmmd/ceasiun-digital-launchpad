import { cookies } from "next/headers";
import { demoAuthConfig } from "@/lib/demo-auth-config";
import { verifyDemoToken } from "@/lib/demo-auth-token.server";

export {
    issueDemoToken,
    secureCookieOptions,
} from "@/lib/demo-auth-token.server";

export async function hasDemoDashboardSession() {
    const jar = await cookies();
    return verifyDemoToken(
        jar.get(demoAuthConfig.sessionCookie)?.value,
        "session",
    );
}
