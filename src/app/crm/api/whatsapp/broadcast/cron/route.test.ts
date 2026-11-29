import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    afterCallbacks: [] as Array<() => Promise<void>>,
    due: [{ id: "broadcast-1", accountId: "account-1" }],
    claimCount: 1,
    query: null as unknown,
    claim: null as unknown,
    deliver: vi.fn(async () => undefined),
    release: vi.fn(async () => undefined),
}));

vi.mock("next/server", () => ({
    after: vi.fn(async (callback: () => Promise<void>) => {
        h.afterCallbacks.push(callback);
    }),
    NextResponse: {
        json: (data: unknown, init?: ResponseInit) => Response.json(data, init),
    },
}));
vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmBroadcasts: {
            findMany: vi.fn(async (args: unknown) => {
                h.query = args;
                return h.due;
            }),
            updateMany: vi.fn(async (args: unknown) => {
                h.claim = args;
                return { count: h.claimCount };
            }),
        },
    },
}));
vi.mock("@wacrm/lib/flows/admin-client", () => ({
    supabaseAdmin: vi.fn(() => ({ admin: true })),
}));
vi.mock("@wacrm/lib/whatsapp/broadcast-core", () => ({
    deliverBroadcast: h.deliver,
    finalizeBroadcastStatus: vi.fn(async () => undefined),
}));
vi.mock("@wacrm/lib/whatsapp/broadcast-resume", () => ({
    planBroadcastResume: vi.fn(async () => ({
        plan: { broadcastId: "broadcast-1" },
        remaining: 0,
    })),
    releaseBroadcastDelivery: h.release,
    RESUME_MAX_PER_REQUEST: 1000,
}));
vi.mock("@wacrm/lib/whatsapp/broadcast-delivery-lease", () => ({
    DELIVERY_LOCK_STALE_MS: 1_800_000,
}));

import { GET } from "./route";

describe("scheduled WhatsApp broadcast worker", () => {
    beforeEach(() => {
        vi.stubEnv("AUTOMATION_CRON_SECRET", "cron-test-secret");
        h.afterCallbacks = [];
        h.due = [{ id: "broadcast-1", accountId: "account-1" }];
        h.claimCount = 1;
        h.query = null;
        h.claim = null;
        h.deliver.mockClear();
        h.release.mockClear();
    });

    afterEach(() => vi.unstubAllEnvs());

    it("requires the configured shared cron secret", async () => {
        const response = await GET(
            new Request("https://crm.test/crm/api/whatsapp/broadcast/cron"),
        );
        expect(response.status).toBe(401);
        expect(h.afterCallbacks).toHaveLength(0);
    });

    it("atomically claims due work and invokes the guarded shared delivery path", async () => {
        const response = await GET(
            new Request("https://crm.test/crm/api/whatsapp/broadcast/cron", {
                headers: { "x-cron-secret": "cron-test-secret" },
            }),
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ claimed: 1, due: 1 });
        expect(h.query).toMatchObject({
            where: {
                status: { in: ["scheduled", "sending"] },
                scheduledAt: { lte: expect.any(Date) },
            },
        });
        expect(h.claim).toMatchObject({
            where: {
                id: "broadcast-1",
                accountId: "account-1",
                status: { in: ["scheduled", "sending"] },
            },
            data: { status: "sending", deliveryLeaseUntil: null },
        });
        expect(h.afterCallbacks).toHaveLength(1);

        await h.afterCallbacks[0]();
        expect(h.deliver).toHaveBeenCalledTimes(1);
        expect(h.release).toHaveBeenCalledTimes(1);
    });

    it("does not schedule work when another cron invocation won the claim", async () => {
        h.claimCount = 0;
        const response = await GET(
            new Request("https://crm.test/crm/api/whatsapp/broadcast/cron", {
                headers: { "x-cron-secret": "cron-test-secret" },
            }),
        );
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ claimed: 0, due: 1 });
        expect(h.afterCallbacks).toHaveLength(0);
    });
});
