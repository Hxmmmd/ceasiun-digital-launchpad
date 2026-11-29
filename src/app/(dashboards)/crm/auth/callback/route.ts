import { NextResponse } from "next/server";

/** Supabase email links are retired; all sign-in and recovery uses Team /auth. */
export async function GET(request: Request) {
  const incoming = new URL(request.url);
  const target = new URL("/auth", incoming.origin);
  target.searchParams.set("notice", "team-auth-required");
  return NextResponse.redirect(target, 307);
}
