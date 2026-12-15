import { type NextRequest, NextResponse } from "next/server";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import { GET as originalGET } from "@/app/(dashboards)/invoice/api/invoice/warm/route";

export async function GET(request: NextRequest) {
    if (!isAuthEnabled)
        return NextResponse.json({ error: "Authentication is temporarily unavailable." }, { status: 503 });
    return originalGET(request);
}

export const runtime = "nodejs";
export const maxDuration = 30;
