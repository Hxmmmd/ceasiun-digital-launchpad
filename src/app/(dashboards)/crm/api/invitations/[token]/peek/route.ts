import { NextResponse } from "next/server";

/** WACRM-only invitations are retired; membership is managed by Team users. */
export async function GET() {
  return NextResponse.json({ ok: false, reason: "team_membership_required" }, {
    status: 410,
    headers: { "Cache-Control": "private, no-store" },
  });
}
