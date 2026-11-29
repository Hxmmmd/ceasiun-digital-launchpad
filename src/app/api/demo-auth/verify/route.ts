import { NextResponse } from "next/server";
import { z } from "zod";
import { demoAuthConfig } from "@/lib/demo-auth-config";
import {
    issueDemoToken,
    secureCookieOptions,
} from "@/lib/demo-auth-session.server";
import { verifyDemoToken } from "@/lib/demo-auth-token.server";

const otpSchema = z.object({ otp: z.string().regex(/^\d{6}$/) });

export async function POST(request: Request) {
    if (!demoAuthConfig.enabled)
        return NextResponse.json(
            { error: "Demo sign-in is disabled." },
            { status: 404 },
        );
    const parsed = otpSchema.safeParse(await request.json().catch(() => null));
    const challenge = request.headers
        .get("cookie")
        ?.split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${demoAuthConfig.challengeCookie}=`))
        ?.slice(demoAuthConfig.challengeCookie.length + 1);
    if (
        !parsed.success ||
        !verifyDemoToken(challenge, "challenge") ||
        parsed.data.otp !== demoAuthConfig.otp
    )
        return NextResponse.json(
            { error: "The verification code is incorrect or has expired." },
            { status: 401 },
        );

    try {
        const response = NextResponse.json({ ok: true });
        response.cookies.set(
            demoAuthConfig.sessionCookie,
            issueDemoToken("session", demoAuthConfig.sessionDurationSeconds),
            secureCookieOptions(demoAuthConfig.sessionDurationSeconds),
        );
        response.cookies.set(demoAuthConfig.challengeCookie, "", {
            ...secureCookieOptions(0),
            expires: new Date(0),
        });
        return response;
    } catch {
        return NextResponse.json(
            { error: "Demo sign-in is not configured on this server." },
            { status: 503 },
        );
    }
}
