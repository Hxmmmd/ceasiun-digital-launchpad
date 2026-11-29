import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    findBroadcast: vi.fn(),
    queryEvents: vi.fn(),
    queryCohort: vi.fn(),
    accountId: "account-1",
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmBroadcasts: { findFirst: h.findBroadcast },
        $queryRaw: vi.fn((query: { sql: string }) =>
            query.sql.includes("broadcast_recipient_events")
                ? h.queryEvents(query)
                : h.queryCohort(query),
        ),
    },
}));
vi.mock("@wacrm/lib/auth/account", () => ({
    requireRole: vi.fn(async () => ({ accountId: h.accountId })),
    toErrorResponse: vi.fn(() =>
        Response.json({ error: "unexpected" }, { status: 500 }),
    ),
}));
vi.mock("@wacrm/lib/rate-limit", () => ({
    RATE_LIMITS: { dashboardAnalytics: { limit: 30, windowMs: 60_000 } },
    checkRateLimit: vi.fn(() => ({ success: true })),
    rateLimitResponse: vi.fn(() =>
        Response.json({ error: "limited" }, { status: 429 }),
    ),
}));

import { GET } from "./route";

const campaignId = "11111111-1111-4111-8111-111111111111";
const context = { params: Promise.resolve({ id: campaignId }) };

describe("campaign analytics route", () => {
    beforeEach(() => {
        h.findBroadcast.mockReset();
        h.queryEvents.mockReset();
        h.queryCohort.mockReset();
        h.accountId = "account-1";
    });

    it("returns daily events only after checking campaign ownership", async () => {
        h.findBroadcast.mockResolvedValue({ id: "campaign-1" });
        h.queryEvents.mockResolvedValue([
            { day: "2026-11-22", event_type: "sent", event_count: 3n },
        ]);
        h.queryCohort.mockResolvedValue([
            {
                recipient_count: 5n,
                linked_contact_count: 4n,
                contacts_with_deals: 2n,
                open_deals: 1n,
                won_deals: 1n,
                lost_deals: 0n,
            },
        ]);
        const response = await GET(
            new Request(
                "https://example.test/crm/api/analytics/broadcasts/id?days=7",
            ),
            context,
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({
            days: 7,
            events: [{ day: "2026-11-22", status: "sent", count: 3 }],
            recipientCohort: {
                recipientCount: 5,
                linkedContactCount: 4,
                contactsWithDeals: 2,
                deals: { open: 1, won: 1, lost: 0 },
            },
        });
        expect(h.findBroadcast).toHaveBeenCalledWith({
            where: { id: campaignId, accountId: "account-1" },
            select: { id: true },
        });
        expect(h.queryEvents).toHaveBeenCalledOnce();
        expect(h.queryCohort).toHaveBeenCalledOnce();
        const cohortQuery = h.queryCohort.mock.calls[0][0] as {
            sql: string;
            values: unknown[];
        };
        expect(cohortQuery.sql).toContain("d.account_id");
        expect(cohortQuery.sql).toContain("SELECT DISTINCT r.contact_id");
        expect(cohortQuery.values).toContain("account-1");
        expect(cohortQuery.values).toContain(campaignId);
    });

    it("rejects unsupported ranges before querying campaign data", async () => {
        const response = await GET(
            new Request(
                "https://example.test/crm/api/analytics/broadcasts/id?days=365",
            ),
            context,
        );
        expect(response.status).toBe(400);
        expect(h.findBroadcast).not.toHaveBeenCalled();
        expect(h.queryEvents).not.toHaveBeenCalled();
        expect(h.queryCohort).not.toHaveBeenCalled();
    });

    it("does not reveal campaigns outside the authenticated account", async () => {
        h.findBroadcast.mockResolvedValue(null);
        const response = await GET(
            new Request("https://example.test/crm/api/analytics/broadcasts/id"),
            context,
        );
        expect(response.status).toBe(404);
        expect(await response.json()).toMatchObject({
            error: "Campaign not found.",
        });
        expect(h.queryEvents).not.toHaveBeenCalled();
        expect(h.queryCohort).not.toHaveBeenCalled();
    });
});
