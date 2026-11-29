import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
  findFirst: vi.fn(),
  update: vi.fn(),
  teamDelete: vi.fn(),
  memberDeleteMany: vi.fn(),
  memberCreateMany: vi.fn(),
  countConversations: vi.fn(),
  conversationDeleteCheck: vi.fn(),
  profileLookup: vi.fn(),
  transaction: vi.fn(),
  checkRateLimit: vi.fn(() => ({ success: true })),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: h.transaction,
    wacrmConversationTeams: { findFirst: h.findFirst, update: h.update, delete: h.teamDelete },
    wacrmConversationTeamMembers: { deleteMany: h.memberDeleteMany, createMany: h.memberCreateMany },
    wacrmConversations: { count: h.countConversations },
  },
}));
vi.mock("@wacrm/lib/auth/account", () => ({
  requireRole: h.requireRole,
  toErrorResponse: vi.fn(() => Response.json({ error: "unexpected" }, { status: 500 })),
}));
vi.mock("@wacrm/lib/rate-limit", () => ({
  RATE_LIMITS: { adminAction: { limit: 10, windowMs: 60_000 } },
  checkRateLimit: h.checkRateLimit,
  rateLimitResponse: vi.fn(() => Response.json({ error: "limited" }, { status: 429 })),
}));

import { DELETE, PATCH } from "./route";

const teamId = "223e4567-e89b-42d3-a456-426614174001";
const memberId = "member-1";
const context = { params: Promise.resolve({ id: teamId }) };

function authContext() {
  return {
    accountId: "account-1",
    userId: "admin-1",
    supabase: {
      from: () => ({
        select: () => ({
          eq: () => ({ in: (field: string, ids: string[]) => h.profileLookup(field, ids) }),
        }),
      }),
    },
  };
}

describe("conversation team item routes", () => {
  beforeEach(() => {
    h.requireRole.mockReset().mockImplementation(async () => authContext());
    h.findFirst.mockReset();
    h.update.mockReset();
    h.teamDelete.mockReset();
    h.memberDeleteMany.mockReset();
    h.memberCreateMany.mockReset();
    h.countConversations.mockReset();
    h.conversationDeleteCheck.mockReset();
    h.profileLookup.mockReset().mockResolvedValue({ data: [{ user_id: memberId }], error: null });
    h.transaction.mockReset().mockImplementation(async (callback) => callback({
      wacrmConversationTeams: { findFirst: h.findFirst, update: h.update },
      wacrmConversationTeamMembers: { deleteMany: h.memberDeleteMany, createMany: h.memberCreateMany },
    }));
    h.checkRateLimit.mockReset().mockReturnValue({ success: true });
  });

  it("updates membership only for a team in the admin's workspace", async () => {
    h.findFirst.mockResolvedValue({ id: teamId });
    const response = await PATCH(new Request("https://example.test", {
      method: "PATCH",
      body: JSON.stringify({ name: "Support", member_ids: [memberId] }),
    }), context);

    expect(response.status).toBe(200);
    expect(h.requireRole).toHaveBeenCalledWith("admin");
    expect(h.findFirst).toHaveBeenCalledWith({ where: { id: teamId, accountId: "account-1" }, select: { id: true } });
    expect(h.memberDeleteMany).toHaveBeenCalledWith({ where: { teamId } });
    expect(h.memberCreateMany).toHaveBeenCalledWith({ data: [{ teamId, userId: memberId }] });
  });

  it("rejects cross-workspace team members before changing membership", async () => {
    h.profileLookup.mockResolvedValue({ data: [], error: null });
    const response = await PATCH(new Request("https://example.test", {
      method: "PATCH",
      body: JSON.stringify({ name: "Support", member_ids: [memberId] }),
    }), context);

    expect(response.status).toBe(400);
    expect(h.transaction).not.toHaveBeenCalled();
  });

  it("prevents deleting a team that still owns conversations", async () => {
    h.findFirst.mockResolvedValue({ id: teamId });
    h.countConversations.mockResolvedValue(2);
    const response = await DELETE(new Request("https://example.test"), context);

    expect(response.status).toBe(409);
    expect(h.requireRole).toHaveBeenCalledWith("admin");
    expect(h.countConversations).toHaveBeenCalledWith({ where: { accountId: "account-1", assignedTeamId: teamId } });
    expect(h.teamDelete).not.toHaveBeenCalled();
  });
});
