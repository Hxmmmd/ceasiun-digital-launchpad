import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { demoAuthConfig } from "@/lib/demo-auth-config";
import {
    issueDemoToken,
    secureCookieOptions,
} from "@/lib/demo-auth-session.server";

const credentials = z.object({
    email: z.string().email().max(254),
    password: z.string().min(1).max(256),
});

function matches(value: string, expected: string) {
    const received = Buffer.from(value);
    const target = Buffer.from(expected);
    return (
        received.length === target.length && timingSafeEqual(received, target)
    );
}

export async function POST(request: Request) {
    if (!demoAuthConfig.enabled)
        return NextResponse.json(
            { error: "Demo sign-in is disabled." },
            { status: 404 },
        );
    const parsed = credentials.safeParse(
        await request.json().catch(() => null),
    );
    if (
        !parsed.success ||
        !matches(
            parsed.data.email.trim().toLowerCase(),
            demoAuthConfig.email,
        ) ||
        !matches(parsed.data.password, demoAuthConfig.password)
    )
        return NextResponse.json(
            { error: "Email or password is incorrect." },
            { status: 401 },
        );

    try {
        const response = NextResponse.json({
            ok: true,
            phone: demoAuthConfig.phone,
        });
        response.cookies.set(
            demoAuthConfig.challengeCookie,
            issueDemoToken("challenge", 5 * 60),
            secureCookieOptions(5 * 60),
        );
        return response;
    } catch {
        return NextResponse.json(
            { error: "Demo sign-in is not configured on this server." },
            { status: 503 },
        );
    }
}
