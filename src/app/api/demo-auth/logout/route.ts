import { NextResponse } from "next/server";
import { demoAuthConfig } from "@/lib/demo-auth-config";
import { secureCookieOptions } from "@/lib/demo-auth-session.server";

export async function POST() {
    const response = NextResponse.json({ ok: true });
    for (const name of [
        demoAuthConfig.sessionCookie,
        demoAuthConfig.challengeCookie,
    ])
        response.cookies.set(name, "", {
            ...secureCookieOptions(0),
            expires: new Date(0),
        });
    return response;
}
