import { NextResponse } from "next/server";

/** Team users and roles are the single source of CRM membership. */
export async function POST(_request: Request, _context: { params: Promise<{ token: string }> }) {
  return NextResponse.json({ error: "Customer Operations access is managed from Team user management." }, {
    status: 410,
    headers: { "Cache-Control": "private, no-store" },
  });
}
