import { describe, expect, it } from "vitest";
import type { Conversation } from "@wacrm/types";
import {
  applyInboxFilter,
  countInboxUnreadByChannel,
  isAwaitingReply,
  isWindowClosing,
  parseInboxFilter,
} from "./inbox-filters";

const NOW = Date.parse("2026-10-16T12:00:00Z");
const ago = (minutes: number) => new Date(NOW - minutes * 60_000).toISOString();

function conv(id: string, patch: Partial<Conversation> = {}): Conversation {
  return {
    id,
    user_id: "u",
    contact_id: `c-${id}`,
    status: "open",
    unread_count: 0,
    created_at: ago(2000),
    updated_at: ago(1),
    ...patch,
  };
}

describe("parseInboxFilter", () => {
  it("accepts every known filter and falls back to all", () => {
    expect(parseInboxFilter("waiting")).toBe("waiting");
    expect(parseInboxFilter("assigned_to_me")).toBe("assigned_to_me");
    expect(parseInboxFilter("assigned_to_my_teams")).toBe("assigned_to_my_teams");
    expect(parseInboxFilter("expiring")).toBe("expiring");
    expect(parseInboxFilter("bogus")).toBe("all");
    expect(parseInboxFilter(null)).toBe("all");
  });
});

describe("countInboxUnreadByChannel", () => {
  it("sums unread messages by channel and treats legacy rows as WhatsApp", () => {
    expect(
      countInboxUnreadByChannel([
        conv("wa-1", { unread_count: 2 }),
        conv("wa-2", { channel: "whatsapp", unread_count: 1 }),
        conv("ig", { channel: "instagram", unread_count: 4 }),
        conv("messenger", { channel: "messenger", unread_count: 3 }),
        conv("read", { channel: "instagram", unread_count: 0 }),
      ]),
    ).toEqual({ all: 10, whatsapp: 3, instagram: 4, messenger: 3 });
  });

  it("ignores invalid or negative unread counts", () => {
    expect(
      countInboxUnreadByChannel([
        conv("negative", { channel: "messenger", unread_count: -2 }),
        conv("invalid", { channel: "instagram", unread_count: Number.NaN }),
      ]),
    ).toEqual({ all: 0, whatsapp: 0, instagram: 0, messenger: 0 });
  });

  it("adds unread top-level social comments to their channel badge", () => {
    expect(countInboxUnreadByChannel([
      conv("wa", { unread_count: 2 }),
      conv("ig", { channel: "instagram", unread_count: 1 }),
    ], { instagram: 3, messenger: 2 })).toEqual({
      all: 8, whatsapp: 2, instagram: 4, messenger: 2,
    });
  });
});

describe("isAwaitingReply", () => {
  it("is true when the customer spoke last", () => {
    expect(isAwaitingReply(conv("a", { last_inbound_at: ago(10) }))).toBe(true);
    expect(isAwaitingReply(conv("b", { last_inbound_at: ago(10), last_reply_at: ago(20) }))).toBe(true);
  });

  it("is false once someone replied, or the chat is closed", () => {
    expect(isAwaitingReply(conv("a", { last_inbound_at: ago(20), last_reply_at: ago(10) }))).toBe(false);
    expect(isAwaitingReply(conv("b", { status: "closed", last_inbound_at: ago(10) }))).toBe(false);
    expect(isAwaitingReply(conv("c"))).toBe(false);
  });

  it("does not use unread_count, which resets when anyone opens the chat", () => {
    expect(isAwaitingReply(conv("a", { unread_count: 3 }))).toBe(false);
    expect(isAwaitingReply(conv("b", { unread_count: 0, last_inbound_at: ago(5) }))).toBe(true);
  });
});

describe("isWindowClosing", () => {
  it("flags waiting chats whose 24 h window ends within 2 h", () => {
    expect(isWindowClosing(conv("a", { last_inbound_at: ago(23 * 60) }), NOW)).toBe(true);
    expect(isWindowClosing(conv("b", { last_inbound_at: ago(20 * 60) }), NOW)).toBe(false);
    expect(isWindowClosing(conv("c", { last_inbound_at: ago(25 * 60) }), NOW)).toBe(false);
  });

  it("ignores chats that already got a reply", () => {
    expect(
      isWindowClosing(conv("a", { last_inbound_at: ago(23 * 60), last_reply_at: ago(60) }), NOW),
    ).toBe(false);
  });
});

describe("applyInboxFilter", () => {
  const list = [
    conv("recent", { last_inbound_at: ago(5) }),
    conv("old", { last_inbound_at: ago(90), assigned_agent_id: "agent-1" }),
    conv("answered", { last_inbound_at: ago(60), last_reply_at: ago(30) }),
    conv("pending", { status: "pending", assigned_agent_id: "agent-1" }),
    conv("unread", { unread_count: 2, assigned_agent_id: "agent-1" }),
  ];

  it("lists waiting chats oldest first", () => {
    expect(applyInboxFilter(list, "waiting", NOW).map((c) => c.id)).toEqual(["old", "recent"]);
  });

  it("lists open chats nobody is assigned to", () => {
    const withTeamOwned = [
      ...list,
      conv("team-owned", { assigned_team_id: "team-1" }),
    ];
    expect(applyInboxFilter(withTeamOwned, "unassigned", NOW).map((c) => c.id)).toEqual(["recent", "answered"]);
  });

  it("lists conversations assigned to the signed-in agent across channels", () => {
    const assigned = [
      conv("mine-wa", { assigned_agent_id: "agent-1" }),
      conv("mine-instagram", { channel: "instagram", assigned_agent_id: "agent-1", status: "pending" }),
      conv("someone-else", { channel: "messenger", assigned_agent_id: "agent-2" }),
      conv("unassigned", { assigned_agent_id: undefined }),
    ];
    expect(applyInboxFilter(assigned, "assigned_to_me", NOW, "agent-1").map((c) => c.id)).toEqual([
      "mine-wa",
      "mine-instagram",
    ]);
    expect(applyInboxFilter(assigned, "assigned_to_me", NOW)).toEqual([]);
  });

  it("lists conversations owned by any team the signed-in user belongs to", () => {
    const assigned = [
      conv("team-wa", { assigned_team_id: "team-1" }),
      conv("team-instagram", { channel: "instagram", assigned_team_id: "team-2", status: "pending" }),
      conv("other-team", { channel: "messenger", assigned_team_id: "team-3" }),
      conv("unassigned"),
    ];
    expect(applyInboxFilter(assigned, "assigned_to_my_teams", NOW, "agent-1", ["team-1", "team-2"]).map((c) => c.id)).toEqual([
      "team-wa",
      "team-instagram",
    ]);
    expect(applyInboxFilter(assigned, "assigned_to_my_teams", NOW, "agent-1")).toEqual([]);
  });

  it("keeps the existing unread and status filters", () => {
    expect(applyInboxFilter(list, "unread", NOW).map((c) => c.id)).toEqual(["unread"]);
    expect(applyInboxFilter(list, "pending", NOW).map((c) => c.id)).toEqual(["pending"]);
    expect(applyInboxFilter(list, "all", NOW)).toBe(list);
  });

  it("filters priority conversations across channels", () => {
    const priorityList = [
      conv("wa-priority", { is_priority: true }),
      conv("social-priority", { channel: "instagram", is_priority: true }),
      conv("normal", { channel: "messenger" }),
    ];
    expect(applyInboxFilter(priorityList, "priority", NOW).map((c) => c.id)).toEqual([
      "wa-priority",
      "social-priority",
    ]);
  });

  it("does not reorder the caller's array", () => {
    const before = list.map((c) => c.id);
    applyInboxFilter(list, "waiting", NOW);
    expect(list.map((c) => c.id)).toEqual(before);
  });
});
