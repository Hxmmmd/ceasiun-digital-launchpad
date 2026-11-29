import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    updateMany: vi.fn(),
    findFirst: vi.fn(),
    findMany: vi.fn(),
    findTeam: vi.fn(),
    findTeams: vi.fn(),
    executeRaw: vi.fn(),
    transaction: vi.fn(),
    memberId: "agent-2" as string | null,
    memberError: null as { message: string } | null,
    profiles: [
        { user_id: "agent-2", full_name: "Agent Two" },
        { user_id: "actor-1", full_name: "Current Agent" },
    ],
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        $transaction: h.transaction,
        wacrmConversations: { findFirst: h.findFirst },
        wacrmConversationEvents: { findMany: h.findMany },
        wacrmConversationTeams: {
            findFirst: h.findTeam,
            findMany: h.findTeams,
        },
    },
}));
vi.mock("@wacrm/lib/auth/account", () => ({
    requireRole: vi.fn(async () => ({
        accountId: "account-1",
        userId: "actor-1",
        supabase: {
            from: () => {
                const filters: Record<string, string> = {};
                const builder = {
                    select: () => builder,
                    eq: (field: string, value: string) => {
                        filters[field] = value;
                        return builder;
                    },
                    in: async () => ({ data: h.profiles, error: null }),
                    maybeSingle: async () => ({
                        data:
                            filters.account_id === "account-1" &&
                            filters.user_id === h.memberId
                                ? { user_id: h.memberId }
                                : null,
                        error: h.memberError,
                    }),
                };
                return builder;
            },
        },
    })),
    toErrorResponse: vi.fn(() =>
        Response.json({ error: "unexpected" }, { status: 500 }),
    ),
}));
vi.mock("@wacrm/lib/rate-limit", () => ({
    RATE_LIMITS: { send: { limit: 60, windowMs: 60_000 } },
    checkRateLimit: vi.fn(() => ({ success: true })),
    rateLimitResponse: vi.fn(() =>
        Response.json({ error: "limited" }, { status: 429 }),
    ),
}));

import { GET, PATCH } from "./route";

const conversationId = "123e4567-e89b-42d3-a456-426614174000";
const context = { params: Promise.resolve({ id: conversationId }) };

describe("conversation assignment route", () => {
    beforeEach(() => {
        h.memberId = "agent-2";
        h.memberError = null;
        h.profiles = [
            { user_id: "agent-2", full_name: "Agent Two" },
            { user_id: "actor-1", full_name: "Current Agent" },
        ];
        h.updateMany.mockReset();
        h.findFirst.mockReset();
        h.findMany.mockReset();
        h.findTeam.mockReset();
        h.findTeams.mockReset();
        h.executeRaw.mockReset();
        h.transaction.mockReset().mockImplementation(async (callback) =>
            callback({
                $executeRaw: h.executeRaw,
                wacrmConversations: { updateMany: h.updateMany },
            }),
        );
        h.executeRaw.mockResolvedValue(1);
    });

    it("records the authenticated actor transactionally when assigning an account member", async () => {
        h.updateMany.mockResolvedValue({ count: 1 });
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({ assigned_agent_id: "agent-2" }),
            }),
            context,
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
            assignedAgentId: "agent-2",
            assignedTeamId: null,
        });
        expect(h.executeRaw).toHaveBeenCalledOnce();
        expect(h.updateMany).toHaveBeenCalledWith({
            where: { id: conversationId, accountId: "account-1" },
            data: { assignedAgentId: "agent-2", assignedTeamId: null },
        });
    });

    it("rejects assignment to a person outside the workspace", async () => {
        h.memberId = "someone-else";
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({ assigned_agent_id: "agent-2" }),
            }),
            context,
        );
        expect(response.status).toBe(400);
        expect(h.transaction).not.toHaveBeenCalled();
    });

    it("records clearing an assignment through the same audited path", async () => {
        h.updateMany.mockResolvedValue({ count: 1 });
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({ assigned_agent_id: null }),
            }),
            context,
        );
        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
            assignedAgentId: null,
            assignedTeamId: null,
        });
        expect(h.executeRaw).toHaveBeenCalledOnce();
        expect(h.updateMany).toHaveBeenCalledWith({
            where: { id: conversationId, accountId: "account-1" },
            data: { assignedAgentId: null, assignedTeamId: null },
        });
    });

    it("rejects malformed assignment values before database updates", async () => {
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({ assigned_agent_id: 42 }),
            }),
            context,
        );
        expect(response.status).toBe(400);
        expect(h.transaction).not.toHaveBeenCalled();
    });

    it("assigns an account team and clears individual ownership", async () => {
        const teamId = "223e4567-e89b-42d3-a456-426614174001";
        h.findTeam.mockResolvedValue({ id: teamId });
        h.updateMany.mockResolvedValue({ count: 1 });
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({ assigned_team_id: teamId }),
            }),
            context,
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toEqual({
            assignedAgentId: null,
            assignedTeamId: teamId,
        });
        expect(h.findTeam).toHaveBeenCalledWith({
            where: { id: teamId, accountId: "account-1" },
            select: { id: true },
        });
        expect(h.updateMany).toHaveBeenCalledWith({
            where: { id: conversationId, accountId: "account-1" },
            data: { assignedAgentId: null, assignedTeamId: teamId },
        });
    });

    it("rejects a team from outside the workspace", async () => {
        const response = await PATCH(
            new Request("https://example.test", {
                method: "PATCH",
                body: JSON.stringify({
                    assigned_team_id: "223e4567-e89b-42d3-a456-426614174001",
                }),
            }),
            context,
        );
        expect(response.status).toBe(400);
        expect(h.transaction).not.toHaveBeenCalled();
    });

    it("returns only assignment history for a conversation in the authenticated workspace", async () => {
        h.findFirst.mockResolvedValue({ id: conversationId });
        h.findMany.mockResolvedValue([
            {
                previousAssigneeId: null,
                assignedAgentId: "agent-2",
                actorUserId: "actor-1",
                changedAt: new Date("2026-11-22T12:00:00.000Z"),
            },
        ]);
        const response = await GET(
            new Request("https://example.test"),
            context,
        );

        expect(response.status).toBe(200);
        expect(await response.json()).toMatchObject({
            events: [
                {
                    previousAssigneeName: null,
                    assignedAgentName: "Agent Two",
                    actorName: "Current Agent",
                    changedAt: "2026-11-22T12:00:00.000Z",
                },
            ],
        });
        expect(h.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    accountId: "account-1",
                    conversationId,
                    eventType: "assignment_changed",
                },
                take: 50,
            }),
        );
    });
});
