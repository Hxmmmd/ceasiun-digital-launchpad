import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    accountId: "account-1",
    updateArgs: null as unknown,
    updateCount: 1,
}));

vi.mock("@wacrm/lib/auth/account", () => ({
    requireRole: vi.fn(async () => ({ accountId: h.accountId })),
    toErrorResponse: vi.fn(() => Response.json({ error: "unexpected" }, { status: 500 })),
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmChannelConnection: {
            updateMany: vi.fn(async (args: unknown) => {
                h.updateArgs = args;
                return { count: h.updateCount };
            }),
        },
    },
}));

import { DELETE } from "./route";

const params = Promise.resolve({ id: "11111111-1111-4111-8111-111111111111" });

describe("Meta channel disconnect API", () => {
    beforeEach(() => {
        h.accountId = "account-1";
        h.updateArgs = null;
        h.updateCount = 1;
    });

    it("removes the workspace token but preserves the channel record and history", async () => {
        const response = await DELETE(new Request("https://crm.test"), { params });

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
            status: "disconnected",
            historyPreserved: true,
        });
        expect(h.updateArgs).toMatchObject({
            where: {
                id: "11111111-1111-4111-8111-111111111111",
                accountId: "account-1",
                channel: { in: ["instagram", "messenger"] },
            },
            data: {
                status: "disconnected",
                encryptedAccessToken: "",
                encryptedRefreshToken: null,
                tokenExpiresAt: null,
                grantedPermissions: [],
            },
        });
    });

    it("does not disconnect a connection owned by another workspace", async () => {
        h.updateCount = 0;
        const response = await DELETE(new Request("https://crm.test"), { params });

        expect(response.status).toBe(404);
        expect(await response.json()).toMatchObject({ error: "Connection was not found in this workspace." });
        expect(h.updateArgs).toMatchObject({
            where: { accountId: "account-1" },
        });
    });

    it("rejects malformed connection IDs before changing data", async () => {
        const response = await DELETE(new Request("https://crm.test"), {
            params: Promise.resolve({ id: "not-a-uuid" }),
        });

        expect(response.status).toBe(400);
        expect(h.updateArgs).toBeNull();
    });
});
