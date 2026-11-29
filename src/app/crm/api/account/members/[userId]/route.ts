import { NextResponse } from "next/server";

const response = () => NextResponse.json({
  error: "Team membership and roles are managed from Team user management.",
}, { status: 410, headers: { "Cache-Control": "private, no-store" } });

export async function PATCH(_request: Request, _context: { params: Promise<{ userId: string }> }) {
  return response();
}

export async function DELETE(_request: Request, _context: { params: Promise<{ userId: string }> }) {
  return response();
}
