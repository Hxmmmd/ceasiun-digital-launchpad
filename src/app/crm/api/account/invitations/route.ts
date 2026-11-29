import { NextResponse } from "next/server";

function retired() {
  return NextResponse.json({
    error: "Customer Operations invitations are retired. Add and manage people in Team user management.",
  }, { status: 410, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET() { return retired(); }
export async function POST() { return retired(); }
