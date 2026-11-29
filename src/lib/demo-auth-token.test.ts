import { afterEach, describe, expect, it } from "vitest";
import {
    issueDemoToken,
    secureCookieOptions,
    verifyDemoToken,
} from "./demo-auth-token.server";
import { demoAuthConfig } from "./demo-auth-config";

const originalSecret = process.env.DEMO_AUTH_SECRET;
const originalFallbackSecret = process.env.BETTER_AUTH_SECRET;

afterEach(() => {
    if (originalSecret === undefined) delete process.env.DEMO_AUTH_SECRET;
    else process.env.DEMO_AUTH_SECRET = originalSecret;
    if (originalFallbackSecret === undefined)
        delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = originalFallbackSecret;
});

describe("demo authentication tokens", () => {
    it("keeps the existing base64url payload.signature format and verifies it", () => {
        process.env.DEMO_AUTH_SECRET = "test-secret";
        const token = issueDemoToken("session", 60);
        const [payload, signature, extra] = token.split(".");

        expect(extra).toBeUndefined();
        expect(payload).toMatch(/^[A-Za-z0-9_-]+$/);
        expect(signature).toMatch(/^[A-Za-z0-9_-]+$/);
        expect(
            JSON.parse(Buffer.from(payload, "base64url").toString("utf8")),
        ).toEqual({
            email: "demo@ceasiun.local",
            exp: expect.any(Number),
            purpose: "session",
        });
        expect(verifyDemoToken(token, "session")).toBe(true);
    });

    it("rejects wrong purposes, expired tokens, and altered signatures", () => {
        process.env.DEMO_AUTH_SECRET = "test-secret";
        const token = issueDemoToken("challenge", -1);

        expect(verifyDemoToken(token, "session")).toBe(false);
        expect(verifyDemoToken(token, "challenge")).toBe(false);
        expect(verifyDemoToken(`${token.slice(0, -1)}x`, "challenge")).toBe(
            false,
        );
    });

    it("fails closed when no signing secret is configured", () => {
        delete process.env.DEMO_AUTH_SECRET;
        delete process.env.BETTER_AUTH_SECRET;

        expect(verifyDemoToken(undefined, "session")).toBe(false);
        expect(verifyDemoToken("payload.signature", "session")).toBe(false);
    });

    it("keeps the Better Auth secret fallback and existing cookie contract", () => {
        delete process.env.DEMO_AUTH_SECRET;
        process.env.BETTER_AUTH_SECRET = "fallback-secret";
        const token = issueDemoToken("session", 60);

        expect(verifyDemoToken(token, "session")).toBe(true);
        expect(demoAuthConfig.sessionCookie).toBe("ceasiun_dashboard_session");
        expect(demoAuthConfig.challengeCookie).toBe(
            "ceasiun_dashboard_challenge",
        );
        expect(secureCookieOptions(300)).toEqual({
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: 300,
        });
    });
});
