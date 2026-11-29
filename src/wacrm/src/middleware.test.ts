import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

let mockUser: { id: string } | null = null;

vi.mock("@supabase/ssr", () => ({
    createServerClient: (
        _url: string,
        _key: string,
        _opts: { cookies: { setAll: (c: unknown[]) => void } },
    ) => ({
        auth: {
            getUser: async () => ({ data: { user: mockUser } }),
        },
    }),
}));

// Imported after the mock is registered.
const { middleware } = await import("./middleware");
const { middleware: hostMiddleware, config: hostMiddlewareConfig } =
    await import("../../middleware");

beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
    mockUser = null;
    mockUser = null;
});

afterEach(() => vi.clearAllMocks());

describe("middleware — legacy CRM pages move into the Team dashboard", () => {
    it("redirects the CRM root to the host dashboard overview", async () => {
        const res = await middleware(new NextRequest("https://app.test/crm"));
        expect(res.status).toBe(308);
        expect(res.headers.get("location")).toContain("/dashboard");
    });

    it("maps a CRM module and preserves nested paths and query parameters", async () => {
        const res = await middleware(
            new NextRequest(
                "https://app.test/crm/automations/abc/edit?from=list",
            ),
        );
        expect(res.status).toBe(308);
        expect(res.headers.get("location")).toContain(
            "/dashboard/customer-operations/automations/abc/edit?from=list",
        );
    });

    it("routes old CRM authentication screens to the Team sign-in", async () => {
        const res = await middleware(
            new NextRequest("https://app.test/crm/login"),
        );
        expect(res.status).toBe(307);
        expect(res.headers.get("location")).toContain("/auth");
    });

    it("moves invitation links into the Team dashboard and preserves the invite token", async () => {
        const res = await middleware(
            new NextRequest(
                "https://app.test/crm/join/invite-token?source=email",
            ),
        );
        expect(res.status).toBe(308);
        expect(res.headers.get("location")).toContain(
            "/dashboard/customer-operations/join/invite-token?source=email",
        );
    });

    it("leaves CRM API requests in the existing API namespace", async () => {
        mockUser = { id: "user-1" };
        const res = await middleware(
            new NextRequest("https://app.test/crm/api/whatsapp/send"),
        );
        expect(res.headers.get("location")).toBeNull();
        expect(res.headers.get("x-middleware-next")).toBe("1");
    });
});

describe("host middleware keeps CRM API auth at route boundaries", () => {
    it("does not run slow Team identity checks in middleware", async () => {
        expect(
            hostMiddlewareConfig.matcher.some((pattern) =>
                pattern.includes("crm/api"),
            ),
        ).toBe(false);

        const response = await hostMiddleware(
            new NextRequest("https://app.test/crm/api/whatsapp/send"),
        );

        expect(response.headers.get("location")).toBeNull();
        expect(response.headers.get("x-middleware-next")).toBe("1");
    });

    it("redirects legacy CRM pages from the active host middleware", async () => {
        const response = await hostMiddleware(
            new NextRequest("https://app.test/CRM/inbox?filter=unread"),
        );
        expect(response.status).toBe(308);
        expect(response.headers.get("location")).toContain(
            "/dashboard/customer-operations/inbox?filter=unread",
        );
    });

    it("routes invitation links through the host sign-in experience", async () => {
        const response = await hostMiddleware(
            new NextRequest("https://app.test/crm/join/token-123"),
        );
        expect(response.status).toBe(308);
        expect(response.headers.get("location")).toContain(
            "/dashboard/customer-operations/join/token-123",
        );
    });

    it("routes legacy CRM password recovery through Team authentication", async () => {
        const response = await hostMiddleware(
            new NextRequest("https://app.test/crm/forgot-password"),
        );
        expect(response.status).toBe(307);
        expect(response.headers.get("location")).toContain(
            "/auth/forgot-password",
        );
    });
});
