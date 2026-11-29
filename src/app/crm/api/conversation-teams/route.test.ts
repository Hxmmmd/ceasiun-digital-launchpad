import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
  findMany: vi.fn(),
  create: vi.fn(),
  profileLookup: vi.fn(),
  checkRateLimit: vi.fn(() => ({ success: true })),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: { wacrmConversationTeams: { findMany: h.findMany, create: h.create } },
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

import { GET, POST } from "./route";

const memberId = "member-1";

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

describe("conversation teams collection routes", () => {
  beforeEach(() => {
    h.requireRole.mockReset().mockImplementation(async () => authContext());
    h.findMany.mockReset();
    h.create.mockReset();
    h.profileLookup.mockReset().mockResolvedValue({ data: [{ user_id: memberId, full_name: "Team Member" }], error: null });
    h.checkRateLimit.mockReset().mockReturnValue({ success: true });
  });

  it("lists only workspace teams and resolves names from workspace profiles", async () => {
    h.findMany.mockResolvedValue([{
      id: "team-1",
      name: "Support",
      members: [{ userId: memberId }],
    }]);
    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      teams: [{ id: "team-1", name: "Support", members: [{ id: memberId, name: "Team Member" }] }],
    });
    expect(h.requireRole).toHaveBeenCalledWith("agent");
    expect(h.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { accountId: "account-1" } }));
  });

  it("creates a team only after verifying every selected member belongs to the workspace", async () => {
    h.create.mockResolvedValue({ id: "team-1", name: "Support" });
    const response = await POST(new Request("https://example.test", {
      method: "POST",
      body: JSON.stringify({ name: " Support ", member_ids: [memberId] }),
    }));

    expect(response.status).toBe(201);
    expect(h.requireRole).toHaveBeenCalledWith("admin");
    expect(h.create).toHaveBeenCalledWith({
      data: {
        accountId: "account-1",
        name: "Support",
        createdBy: "admin-1",
        members: { create: [{ userId: memberId }] },
      },
      select: { id: true, name: true },
    });
  });

  it("rejects a member from another workspace without creating the team", async () => {
    h.profileLookup.mockResolvedValue({ data: [], error: null });
    const response = await POST(new Request("https://example.test", {
      method: "POST",
      body: JSON.stringify({ name: "Support", member_ids: [memberId] }),
    }));

    expect(response.status).toBe(400);
    expect(h.create).not.toHaveBeenCalled();
  });
});
