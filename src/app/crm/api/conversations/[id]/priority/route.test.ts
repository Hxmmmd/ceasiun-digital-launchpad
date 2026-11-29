import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ updateMany: vi.fn() }));

vi.mock("@/lib/prisma", () => ({
    prisma: { wacrmConversations: { updateMany: h.updateMany } },
}));
vi.mock("@wacrm/lib/auth/account", () => ({
    requireRole: vi.fn(async () => ({ accountId: "account-1" })),
    toErrorResponse: vi.fn(() => Response.json({ error: "unexpected" }, { status: 500 })),
}));

import { PATCH } from "./route";

const conversationId = "123e4567-e89b-42d3-a456-426614174000";
const context = { params: Promise.resolve({ id: conversationId }) };

describe("conversation priority route", () => {
    beforeEach(() => h.updateMany.mockReset());

    it("updates only a conversation in the authenticated workspace", async () => {
        h.updateMany.mockResolvedValue({ count: 1 });
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({ is_priority: true }),
            }),
            context,
        );
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({ isPriority: true });
        expect(h.updateMany).toHaveBeenCalledWith({
            where: { id: conversationId, accountId: "account-1" },
            data: { isPriority: true },
        });
    });

    it("rejects malformed priority values", async () => {
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({ is_priority: "yes" }),
            }),
            context,
        );
        expect(response.status).toBe(400);
        expect(h.updateMany).not.toHaveBeenCalled();
    });

    it("does not reveal conversations outside the workspace", async () => {
        h.updateMany.mockResolvedValue({ count: 0 });
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({ is_priority: false }),
            }),
            context,
        );
        expect(response.status).toBe(404);
    });
});
