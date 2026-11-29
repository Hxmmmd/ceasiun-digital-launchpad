import { NextResponse } from "next/server";
import { checkRateLimit, rateLimitResponse } from "@wacrm/lib/rate-limit";
import { resolveWacrmTeamIdentity, WacrmTeamIdentityError } from "@/lib/wacrm-team-identity.server";
import { executeWacrmPrismaQuery, executeWacrmPrismaRpc } from "@/lib/wacrm-prisma-data.server";
import type { PrismaQueryRequest } from "@wacrm/lib/prisma-data/query";

const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host")) {
      return NextResponse.json({ error: "Cross-site CRM requests are not allowed." }, { status: 403, headers: PRIVATE_HEADERS });
    }
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > 1_000_000) {
      return NextResponse.json({ error: "CRM request is too large." }, { status: 413, headers: PRIVATE_HEADERS });
    }

    const identity = await resolveWacrmTeamIdentity(request.headers);
    const limit = checkRateLimit(`wacrm-prisma:${identity.teamUserId}`, { limit: 300, windowMs: 60_000 });
    if (!limit.success) return rateLimitResponse(limit);

    const body = await request.json() as Partial<PrismaQueryRequest> & { rpc?: string; args?: Record<string, unknown> };
    if (body.rpc) {
      if (body.rpc.length > 100 || !/^[a-z][a-z0-9_]*$/.test(body.rpc) || !body.args || typeof body.args !== "object" || Array.isArray(body.args)) {
        return NextResponse.json({ data: null, error: { message: "Invalid Customer Operations action." } }, { status: 400, headers: PRIVATE_HEADERS });
      }
      return NextResponse.json(await executeWacrmPrismaRpc(body.rpc, body.args, identity), { headers: PRIVATE_HEADERS });
    }
    if (
      typeof body.table !== "string" ||
      !["select", "insert", "upsert", "update", "delete"].includes(body.action ?? "") ||
      !Array.isArray(body.filters) ||
      !Array.isArray(body.orders)
    ) {
      return NextResponse.json({ data: null, error: { message: "Invalid CRM query." } }, { status: 400, headers: PRIVATE_HEADERS });
    }

    const result = await executeWacrmPrismaQuery(body as PrismaQueryRequest, identity);
    return NextResponse.json(result, { headers: PRIVATE_HEADERS });
  } catch (error) {
    if (error instanceof WacrmTeamIdentityError) {
      return NextResponse.json({ error: error.message }, { status: error.status, headers: PRIVATE_HEADERS });
    }
    console.error("[wacrm-prisma-data] query failed:", error);
    return NextResponse.json({ data: null, error: { message: "Customer Operations data could not be loaded." } }, { status: 500, headers: PRIVATE_HEADERS });
  }
}
