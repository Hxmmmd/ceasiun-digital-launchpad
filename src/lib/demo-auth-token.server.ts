import { createHmac, timingSafeEqual } from "node:crypto";
import { demoAuthConfig } from "@/lib/demo-auth-config";

type TokenPurpose = "challenge" | "session";
type DemoToken = { email: string; exp: number; purpose: TokenPurpose };

function secret() {
    return process.env.DEMO_AUTH_SECRET || process.env.BETTER_AUTH_SECRET || "";
}

function signature(payload: string) {
    const key = secret();
    if (!key) throw new Error("Set DEMO_AUTH_SECRET to enable demo sign-in.");
    return createHmac("sha256", key).update(payload).digest("base64url");
}

export function issueDemoToken(purpose: TokenPurpose, lifetimeSeconds: number) {
    const payload = Buffer.from(
        JSON.stringify({
            email: demoAuthConfig.email,
            exp: Math.floor(Date.now() / 1000) + lifetimeSeconds,
            purpose,
        } satisfies DemoToken),
    ).toString("base64url");
    return `${payload}.${signature(payload)}`;
}

export function verifyDemoToken(
    token: string | undefined,
    expectedPurpose: TokenPurpose,
) {
    if (!token || !secret()) return false;
    const [payload, receivedSignature, extra] = token.split(".");
    if (!payload || !receivedSignature || extra) return false;
    const expectedSignature = signature(payload);
    const received = Buffer.from(receivedSignature);
    const expected = Buffer.from(expectedSignature);
    if (
        received.length !== expected.length ||
        !timingSafeEqual(received, expected)
    )
        return false;
    try {
        const decoded = JSON.parse(
            Buffer.from(payload, "base64url").toString("utf8"),
        ) as DemoToken;
        return (
            decoded.email === demoAuthConfig.email &&
            decoded.purpose === expectedPurpose &&
            Number.isFinite(decoded.exp) &&
            decoded.exp > Math.floor(Date.now() / 1000)
        );
    } catch {
        return false;
    }
}

export function secureCookieOptions(maxAge: number) {
    return {
        httpOnly: true,
        sameSite: "lax" as const,
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge,
    };
}
