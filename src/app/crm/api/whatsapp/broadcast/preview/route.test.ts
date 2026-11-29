import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    preview: vi.fn(async () => ({
        totalCount: 4,
        eligibleCount: 2,
        ineligibleCount: 2,
        unmatchedCount: 0,
    })),
    allowed: true,
}));

vi.mock("@wacrm/lib/auth/account", () => ({
    requireRole: vi.fn(async () => ({
        accountId: "account-1",
        userId: "agent-1",
    })),
    toErrorResponse: vi.fn(() =>
        Response.json({ error: "internal" }, { status: 500 }),
    ),
}));

vi.mock("@wacrm/lib/rate-limit", () => ({
    checkRateLimit: vi.fn(() => ({
        success: h.allowed,
        remaining: 19,
        reset: Date.now() + 60_000,
        limit: 20,
    })),
    rateLimitResponse: vi.fn(() =>
        Response.json({ error: "rate limited" }, { status: 429 }),
    ),
    RATE_LIMITS: { audiencePreview: { limit: 20, windowMs: 60_000 } },
}));

vi.mock("@wacrm/lib/marketing/broadcast-audience-preview", () => ({
    previewBroadcastAudience: h.preview,
}));

import { POST } from "./route";

function jsonRequest(body: unknown) {
    return new Request("https://crm.test/crm/api/whatsapp/broadcast/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
}

describe("WhatsApp broadcast audience preview API", () => {
    beforeEach(() => {
        h.preview.mockClear();
        h.allowed = true;
    });

    it("returns a no-store account-scoped eligibility preview", async () => {
        const response = await POST(jsonRequest({ audience: { type: "all" } }));

        expect(response.status).toBe(200);
        expect(response.headers.get("Cache-Control")).toBe("private, no-store");
        expect(await response.json()).toEqual({
            totalCount: 4,
            eligibleCount: 2,
            ineligibleCount: 2,
            unmatchedCount: 0,
        });
        expect(h.preview).toHaveBeenCalledWith("account-1", { type: "all" });
    });

    it("rejects malformed audiences and rate limits preview requests", async () => {
        const malformed = await POST(
            jsonRequest({ audience: { type: "tags", tagIds: [] } }),
        );
        expect(malformed.status).toBe(400);
        expect(h.preview).not.toHaveBeenCalled();

        h.allowed = false;
        const limited = await POST(jsonRequest({ audience: { type: "all" } }));
        expect(limited.status).toBe(429);
        expect(h.preview).not.toHaveBeenCalled();
    });
});
