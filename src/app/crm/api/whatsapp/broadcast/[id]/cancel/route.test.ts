import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ count: 1, where: null as unknown }));

vi.mock("@wacrm/lib/auth/account", () => ({
    requireRole: vi.fn(async () => ({
        accountId: "account-1",
        userId: "agent-1",
    })),
    toErrorResponse: vi.fn(() =>
        Response.json({ error: "internal" }, { status: 500 }),
    ),
}));
vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmBroadcasts: {
            updateMany: vi.fn(async (args: { where: unknown }) => {
                h.where = args.where;
                return { count: h.count };
            }),
        },
    },
}));

import { POST } from "./route";

const params = Promise.resolve({ id: "11111111-1111-4111-8111-111111111111" });

describe("scheduled WhatsApp broadcast cancellation", () => {
    beforeEach(() => {
        h.count = 1;
        h.where = null;
    });

    it("cancels only a future scheduled campaign in the caller's account", async () => {
        const response = await POST(
            new Request("https://crm.test", { method: "POST" }),
            { params },
        );
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ cancelled: true });
        expect(h.where).toMatchObject({
            id: "11111111-1111-4111-8111-111111111111",
            accountId: "account-1",
            status: "scheduled",
            scheduledAt: { gt: expect.any(Date) },
        });
    });

    it("returns a conflict when dispatch has started or the campaign is not scheduled", async () => {
        h.count = 0;
        const response = await POST(
            new Request("https://crm.test", { method: "POST" }),
            { params },
        );
        expect(response.status).toBe(409);
    });
});
