import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    row: null as Record<string, unknown> | null,
    tokenLookup: null as Record<string, unknown> | null,
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmMetaAppConfig: {
            findUnique: vi.fn(async () => h.row),
            findFirst: vi.fn(
                async (args: { where: Record<string, unknown> }) => {
                    h.tokenLookup = args.where;
                    return h.row;
                },
            ),
        },
    },
}));
vi.mock("@wacrm/lib/whatsapp/encryption", () => ({
    decrypt: (value: string) => `decrypted:${value}`,
    isEncryptionKeyConfigured: () => true,
}));

import {
    getMetaOAuthCredentials,
    getMetaOAuthRedirectUri,
    getMetaOAuthSetup,
    isMetaWebhookVerifyTokenValid,
} from "./oauth-config";

describe("account-scoped Meta settings", () => {
    beforeEach(() => {
        h.row = null;
        h.tokenLookup = null;
        vi.stubEnv("META_APP_ID", "");
        vi.stubEnv("META_APP_SECRET", "");
        vi.stubEnv("META_INSTAGRAM_APP_ID", "");
        vi.stubEnv("META_INSTAGRAM_APP_SECRET", "");
        vi.stubEnv("META_OAUTH_REDIRECT_URI", "");
        vi.stubEnv("META_WEBHOOK_VERIFY_TOKEN", "");
        vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crm.example.com");
        vi.stubEnv("BETTER_AUTH_SECRET", "test-state-secret");
    });

    it("loads and decrypts saved app credentials for the requested account", async () => {
        h.row = {
            appId: "meta-app-17",
            appSecretEncrypted: "ciphertext",
            instagramAppId: null,
            instagramAppSecretEncrypted: null,
            publicAppOrigin: "https://crm.ceasiun.test",
        };

        await expect(
            getMetaOAuthCredentials("messenger", "account-17"),
        ).resolves.toEqual({
            appId: "meta-app-17",
            appSecret: "decrypted:ciphertext",
        });
        await expect(getMetaOAuthRedirectUri("account-17")).resolves.toBe(
            "https://crm.ceasiun.test/crm/api/meta/oauth/callback",
        );
    });

    it("uses the Instagram-specific credentials when provided and the shared app otherwise", async () => {
        h.row = {
            appId: "shared-app",
            appSecretEncrypted: "shared-secret",
            instagramAppId: "instagram-app",
            instagramAppSecretEncrypted: "instagram-secret",
            publicAppOrigin: "https://crm.ceasiun.test",
        };
        await expect(
            getMetaOAuthCredentials("instagram", "account-17"),
        ).resolves.toEqual({
            appId: "instagram-app",
            appSecret: "decrypted:instagram-secret",
        });

        h.row = {
            ...h.row,
            instagramAppId: null,
            instagramAppSecretEncrypted: null,
        };
        await expect(
            getMetaOAuthCredentials("instagram", "account-17"),
        ).resolves.toEqual({
            appId: "shared-app",
            appSecret: "decrypted:shared-secret",
        });
    });

    it("rejects a redirect origin that does not match the account public origin", async () => {
        h.row = { publicAppOrigin: "https://crm.ceasiun.test" };
        vi.stubEnv(
            "META_OAUTH_REDIRECT_URI",
            "https://other.ceasiun.test/crm/api/meta/oauth/callback",
        );
        await expect(getMetaOAuthRedirectUri("account-17")).rejects.toThrow(
            /origin must match/i,
        );
    });

    it("reports readiness without returning credentials and verifies stored webhook token hashes", async () => {
        h.row = {
            appId: "meta-app-17",
            appSecretEncrypted: "ciphertext",
            publicAppOrigin: "https://crm.ceasiun.test",
            webhookVerifyTokenHash: createHash("sha256")
                .update("hook-token")
                .digest("hex"),
        };
        await expect(
            getMetaOAuthSetup("messenger", "account-17"),
        ).resolves.toEqual({
            appId: true,
            appSecret: true,
            redirectUri: true,
            stateSigning: true,
            tokenEncryption: true,
        });
        await expect(isMetaWebhookVerifyTokenValid("hook-token")).resolves.toBe(
            true,
        );
        expect(h.tokenLookup).toEqual({
            webhookVerifyTokenHash: createHash("sha256")
                .update("hook-token")
                .digest("hex"),
        });
    });
});
