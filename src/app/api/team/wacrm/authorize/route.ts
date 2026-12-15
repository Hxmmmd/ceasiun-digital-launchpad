import { NextResponse } from "next/server";
import { createWacrmTeamClient, WacrmTeamIdentityError } from "@/lib/wacrm-team-identity.server";
import { checkRateLimit, rateLimitResponse } from "@wacrm/lib/rate-limit";
import { isAuthEnabled } from "@/lib/auth-maintenance";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST() {
    if (!isAuthEnabled)
        return NextResponse.json({ error: "Authentication is temporarily unavailable." }, { status: 503 });
    try {
        const { identity } = await createWacrmTeamClient();
        const limit = checkRateLimit(`wacrm-authorize:${identity.teamUserId}`, {
            limit: 60,
            windowMs: 60_000,
        });
        if (!limit.success) return rateLimitResponse(limit);
        return NextResponse.json({ ok: true }, { headers: PRIVATE_HEADERS });
    } catch (error) {
        if (error instanceof WacrmTeamIdentityError) {
            return NextResponse.json(
                { error: error.message },
                { status: error.status, headers: PRIVATE_HEADERS },
            );
        }
        console.error("[wacrm-authorize] identity check failed:", error);
        return NextResponse.json(
            { error: "Customer Operations access could not be verified." },
            { status: 503, headers: PRIVATE_HEADERS },
        );
    }
}
