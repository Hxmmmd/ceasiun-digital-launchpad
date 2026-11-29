import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    candidates: [] as Array<{ id: string; accountId: string; encryptedAccessToken: string; grantedPermissions: string[] }>,
    findManyArgs: null as unknown,
    updateArgs: [] as unknown[],
    updateCount: 1,
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmChannelConnection: {
            findMany: vi.fn(async (args: unknown) => {
                h.findManyArgs = args;
                return h.candidates;
            }),
            updateMany: vi.fn(async (args: unknown) => {
                h.updateArgs.push(args);
                return { count: h.updateCount };
            }),
        },
    },
}));

vi.mock("@wacrm/lib/whatsapp/encryption", () => ({
    decrypt: (value: string) => value.replace(/^encrypted:/, ""),
    encrypt: (value: string) => "encrypted:" + value,
}));

import { refreshInstagramAccessTokens } from "./refresh-instagram-tokens";

describe("Instagram access-token refresh worker", () => {
    const now = new Date("2026-11-23T12:00:00.000Z");

    beforeEach(() => {
        h.candidates = [{
            id: "connection-1",
            accountId: "account-1",
            encryptedAccessToken: "encrypted:old-token",
            grantedPermissions: ["instagram_business_basic", "instagram_business_manage_messages"],
        }];
        h.findManyArgs = null;
        h.updateArgs = [];
        h.updateCount = 1;
    });

    it("refreshes a near-expiry token server-side and conditionally stores the replacement", async () => {
        const fetcher = vi.fn(async (_input: URL | RequestInfo) => new Response(JSON.stringify({
            access_token: "new-token",
            expires_in: 5_183_944,
        }), { status: 200 }));

        await expect(refreshInstagramAccessTokens(now, fetcher)).resolves.toEqual({
            checked: 1, refreshed: 1, reauthRequired: 0, skipped: 0, failed: 0,
        });

        expect(h.findManyArgs).toMatchObject({
            where: {
                channel: "instagram",
                status: "connected",
                tokenExpiresAt: {
                    gt: now,
                    lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
                },
            },
            take: 10,
        });
        const url = new URL(String(fetcher.mock.calls[0][0]));
        expect(url.origin).toBe("https://graph.instagram.com");
        expect(url.pathname).toBe("/refresh_access_token");
        expect(url.searchParams.get("grant_type")).toBe("ig_refresh_token");
        expect(url.searchParams.get("access_token")).toBe("old-token");
        expect(h.updateArgs[0]).toMatchObject({
            where: {
                id: "connection-1",
                accountId: "account-1",
                status: "connected",
                encryptedAccessToken: "encrypted:old-token",
            },
            data: {
                encryptedAccessToken: "encrypted:new-token",
                tokenExpiresAt: new Date(now.getTime() + 5_183_944_000),
                lastHealthCheckAt: now,
            },
        });
    });

    it("requires a fresh login when Meta confirms the token is revoked", async () => {
        const fetcher = vi.fn(async () => new Response(JSON.stringify({
            error: { code: 190, message: "Invalid access token" },
        }), { status: 400 }));

        await expect(refreshInstagramAccessTokens(now, fetcher)).resolves.toEqual({
            checked: 1, refreshed: 0, reauthRequired: 1, skipped: 0, failed: 0,
        });
        expect(h.updateArgs[0]).toMatchObject({
            where: { id: "connection-1", accountId: "account-1", status: "connected" },
            data: { status: "reauth_required", lastHealthCheckAt: now },
        });
    });

    it("leaves the connection active after a transient Meta error", async () => {
        const fetcher = vi.fn(async () => new Response(JSON.stringify({
            error: { code: 2, message: "Temporary service error" },
        }), { status: 503 }));

        await expect(refreshInstagramAccessTokens(now, fetcher)).resolves.toEqual({
            checked: 1, refreshed: 0, reauthRequired: 0, skipped: 0, failed: 1,
        });
        expect(h.updateArgs).toHaveLength(0);
    });

    it("does not overwrite a token another worker already refreshed", async () => {
        h.updateCount = 0;
        const fetcher = vi.fn(async () => new Response(JSON.stringify({
            access_token: "new-token",
            expires_in: 5_183_944,
        }), { status: 200 }));

        await expect(refreshInstagramAccessTokens(now, fetcher)).resolves.toEqual({
            checked: 1, refreshed: 0, reauthRequired: 0, skipped: 1, failed: 0,
        });
    });

    it("does not refresh a token without Meta's required basic permission", async () => {
        h.candidates[0].grantedPermissions = ["instagram_business_manage_messages"];
        const fetcher = vi.fn(async () => new Response(JSON.stringify({
            access_token: "should-not-be-used",
            expires_in: 5_183_944,
        }), { status: 200 }));

        await expect(refreshInstagramAccessTokens(now, fetcher)).resolves.toEqual({
            checked: 1, refreshed: 0, reauthRequired: 0, skipped: 0, failed: 1,
        });
        expect(fetcher).not.toHaveBeenCalled();
        expect(h.updateArgs).toHaveLength(0);
    });
});
