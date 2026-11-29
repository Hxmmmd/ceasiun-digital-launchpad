import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    drainComments: vi.fn(async () => ({ processed: 1 })),
    drainMessages: vi.fn(async () => ({ processed: 2 })),
    recoverActions: vi.fn(async () => ({ recovered: 0 })),
    syncComments: vi.fn(async () => ({ processed: 3 })),
    recoverMentions: vi.fn(async () => ({ recovered: 0 })),
    refreshInstagramTokens: vi.fn(async () => ({
        checked: 1, refreshed: 1, reauthRequired: 0, skipped: 0, failed: 0,
    })),
}));

vi.mock("@wacrm/lib/meta/process-social-comments", () => ({
    drainSocialCommentWebhookEvents: h.drainComments,
}));
vi.mock("@wacrm/lib/meta/process-social-messages", () => ({
    drainSocialMessageWebhookEvents: h.drainMessages,
}));
vi.mock("@wacrm/lib/meta/comment-actions", () => ({
    recoverStaleSocialCommentActions: h.recoverActions,
}));
vi.mock("@wacrm/lib/meta/sync-social-comments", () => ({
    drainSocialCommentSyncJobs: h.syncComments,
}));
vi.mock("@wacrm/lib/meta/instagram-mention-actions", () => ({
    recoverStaleInstagramMentionReplies: h.recoverMentions,
}));
vi.mock("@wacrm/lib/meta/refresh-instagram-tokens", () => ({
    refreshInstagramAccessTokens: h.refreshInstagramTokens,
}));

import { GET } from "./route";

describe("Meta webhook cron", () => {
    beforeEach(() => {
        process.env.AUTOMATION_CRON_SECRET = "cron-secret";
        vi.clearAllMocks();
    });

    it("refreshes Instagram access tokens during the authenticated scheduled run", async () => {
        const response = await GET(new Request("https://crm.test/crm/api/meta/webhooks/cron", {
            headers: { "x-cron-secret": "cron-secret" },
        }));

        expect(response.status).toBe(200);
        expect(h.refreshInstagramTokens).toHaveBeenCalledOnce();
        expect(await response.json()).toMatchObject({
            instagramTokens: { checked: 1, refreshed: 1 },
        });
    });

    it("does not run token maintenance without the cron secret", async () => {
        delete process.env.AUTOMATION_CRON_SECRET;
        const response = await GET(new Request("https://crm.test/crm/api/meta/webhooks/cron"));

        expect(response.status).toBe(503);
        expect(h.refreshInstagramTokens).not.toHaveBeenCalled();
    });

    it("does not run token maintenance for an invalid cron secret", async () => {
        const response = await GET(new Request("https://crm.test/crm/api/meta/webhooks/cron", {
            headers: { "x-cron-secret": "wrong-secret" },
        }));

        expect(response.status).toBe(401);
        expect(h.refreshInstagramTokens).not.toHaveBeenCalled();
    });
});
