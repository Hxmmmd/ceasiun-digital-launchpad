import { NextResponse } from "next/server";
import { resolveWacrmTeamIdentity, WacrmTeamIdentityError } from "@/lib/wacrm-team-identity.server";
import { checkRateLimit, rateLimitResponse } from "@wacrm/lib/rate-limit";
import { isAuthEnabled } from "@/lib/auth-maintenance";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  if (!isAuthEnabled)
    return NextResponse.json({ error: "Authentication is temporarily unavailable." }, { status: 503 });
  try {
    const identity = await resolveWacrmTeamIdentity(request.headers);
    const limit = checkRateLimit(`wacrm-session:${identity.teamUserId}`, { limit: 60, windowMs: 60_000 });
    if (!limit.success) return rateLimitResponse(limit);
    return NextResponse.json({
      ok: true,
      identity: {
        teamUserId: identity.teamUserId,
        teamName: identity.teamName,
        teamImage: identity.teamImage,
        email: identity.email,
        teamRole: identity.teamRole,
        accountId: identity.accountId,
        accountName: identity.accountName,
        accountRole: identity.accountRole,
        defaultCurrency: identity.defaultCurrency,
      },
    }, { headers: PRIVATE_HEADERS });
  } catch (error) {
    if (error instanceof WacrmTeamIdentityError) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers: PRIVATE_HEADERS });
    }
    console.error("[wacrm-session] Team session check failed:", error);
    return NextResponse.json({ error: "Customer Operations access could not be verified." }, { status: 503, headers: PRIVATE_HEADERS });
  }
}

/** Better Auth owns the cookie. This endpoint now only clears CRM-specific client state. */
export async function DELETE() {
  return NextResponse.json({ ok: true }, { headers: PRIVATE_HEADERS });
}
