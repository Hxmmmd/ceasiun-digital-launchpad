import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    row: null as Record<string, unknown> | null,
    upsertArgs: null as Record<string, unknown> | null,
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmMetaAppConfig: {
            findUnique: vi.fn(async () => h.row),
            upsert: vi.fn(async (args: Record<string, unknown>) => {
                h.upsertArgs = args;
                return args.create;
            }),
        },
    },
}));
vi.mock("@wacrm/lib/auth/account", () => ({
    requireRole: vi.fn(async () => ({ accountId: "account-1" })),
    toErrorResponse: vi.fn((error: Error) =>
        Response.json({ error: error.message }, { status: 401 }),
    ),
}));
vi.mock("@wacrm/lib/whatsapp/encryption", () => ({
    encrypt: (value: string) => `encrypted:${value}`,
    isEncryptionKeyConfigured: () => true,
}));

import { GET, PUT } from "./route";
import { requireRole } from "@wacrm/lib/auth/account";

describe("Meta app settings route", () => {
    beforeEach(() => {
        h.row = null;
        h.upsertArgs = null;
        vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crm.example.com");
        vi.stubEnv("META_APP_SECRET", "");
        vi.stubEnv("META_WEBHOOK_VERIFY_TOKEN", "");
        vi.mocked(requireRole).mockResolvedValue({
            accountId: "account-1",
        } as never);
    });

    it("does not expose secrets when loading settings", async () => {
        h.row = {
            accountId: "account-1",
            appId: "app-42",
            instagramAppId: null,
            appSecretEncrypted: "ciphertext",
            instagramAppSecretEncrypted: null,
            publicAppOrigin: "https://crm.ceasiun.test",
            webhookVerifyTokenHash: "hash",
            webhookVerifyTokenEncrypted: "ciphertext",
        };
        const response = await GET();
        const payload = await response.json();
        expect(response.status).toBe(200);
        expect(payload.config).toMatchObject({
            appId: "app-42",
            hasAppSecret: true,
            hasWebhookVerifyToken: true,
            callbackUrl: "https://crm.ceasiun.test/crm/api/meta/oauth/callback",
        });
        expect(JSON.stringify(payload)).not.toContain("ciphertext");
        expect(payload.config).not.toHaveProperty("appSecret");
        expect(JSON.stringify(payload)).not.toContain("ciphertext");
    });

    it("encrypts secrets, stores only a token hash for lookup, and returns a generated token once", async () => {
        const response = await PUT(
            new Request("https://crm.test/crm/api/meta/app-config", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    appId: "app-42",
                    appSecret: "meta-secret",
                    instagramAppSecret: "instagram-secret",
                    publicAppOrigin: "https://crm.ceasiun.test",
                    generateWebhookVerifyToken: true,
                }),
            }),
        );
        const payload = await response.json();
        const create = h.upsertArgs?.create as Record<string, unknown>;
        expect(response.status).toBe(200);
        expect(create).toMatchObject({
            accountId: "account-1",
            appId: "app-42",
            appSecretEncrypted: "encrypted:meta-secret",
            instagramAppSecretEncrypted: "encrypted:instagram-secret",
            publicAppOrigin: "https://crm.ceasiun.test",
            webhookVerifyTokenEncrypted: `encrypted:${payload.generatedWebhookVerifyToken}`,
        });
        expect(payload.generatedWebhookVerifyToken).toMatch(
            /^[A-Za-z0-9_-]{40,}$/,
        );
        expect(create.webhookVerifyTokenHash).not.toBe(
            payload.generatedWebhookVerifyToken,
        );
        expect(payload).not.toHaveProperty("appSecret");
    });

    it("leaves encrypted credentials untouched when secret fields are blank", async () => {
        const response = await PUT(
            new Request("https://crm.test/crm/api/meta/app-config", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    appId: "app-42",
                    appSecret: "",
                    instagramAppSecret: "",
                    webhookVerifyToken: "",
                    publicAppOrigin: "https://crm.ceasiun.test",
                }),
            }),
        );
        const update = h.upsertArgs?.update as Record<string, unknown>;
        expect(response.status).toBe(200);
        expect(update).not.toHaveProperty("appSecretEncrypted");
        expect(update).not.toHaveProperty("instagramAppSecretEncrypted");
        expect(update).not.toHaveProperty("webhookVerifyTokenEncrypted");
    });

    it("rejects non-HTTPS public origins and unsupported fields", async () => {
        const insecure = await PUT(
            new Request("https://crm.test/config", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    publicAppOrigin: "http://outside.test",
                }),
            }),
        );
        const unknown = await PUT(
            new Request("https://crm.test/config", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accessToken: "must-not-be-stored" }),
            }),
        );
        expect(insecure.status).toBe(400);
        expect(unknown.status).toBe(400);
        expect(h.upsertArgs).toBeNull();
    });

    it("preserves authorization failures instead of returning an internal error", async () => {
        vi.mocked(requireRole).mockRejectedValueOnce(
            new Error("Unauthorized."),
        );
        const response = await GET();
        expect(response.status).toBe(401);
    });
});
