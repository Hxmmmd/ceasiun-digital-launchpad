import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({
    error: "The shared Customer Operations workspace stays owned by the Team Super Admin. Manage Team roles in Team user management.",
  }, { status: 410, headers: { "Cache-Control": "private, no-store" } });
}
