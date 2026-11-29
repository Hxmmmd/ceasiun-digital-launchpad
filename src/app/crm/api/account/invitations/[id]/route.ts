import { NextResponse } from "next/server";

export async function DELETE(_request: Request, _context: { params: Promise<{ id: string }> }) {
  return NextResponse.json({ error: "Manage Team invitations from Team user management." }, {
    status: 410,
    headers: { "Cache-Control": "private, no-store" },
  });
}
