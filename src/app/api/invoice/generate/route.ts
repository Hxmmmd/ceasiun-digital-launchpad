import { type NextRequest, NextResponse } from "next/server";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import { POST as originalPOST } from "@/app/(dashboards)/invoice/api/invoice/generate/route";

export async function POST(request: NextRequest) {
    if (!isAuthEnabled)
        return NextResponse.json({ error: "Authentication is temporarily unavailable." }, { status: 503 });
    return originalPOST(request);
}

export const runtime = "nodejs";
export const maxDuration = 60;
