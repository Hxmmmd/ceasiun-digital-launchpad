import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    connectionLookup: null as unknown,
    insertedEventCount: 0,
    envSignatureValid: true,
    expectedAccountSecret: "account-secret",
    secretsUsed: [] as string[],
    configRows: [] as Array<Record<string, unknown>>,
}));

vi.mock("next/server", () => ({
    after: vi.fn(),
    NextResponse: { json: (body: unknown, init?: ResponseInit) => Response.json(body, init) },
}));
vi.mock("@wacrm/lib/whatsapp/webhook-body", () => ({
    readCappedBody: async () => "signed-body",
}));
vi.mock("@wacrm/lib/whatsapp/encryption", () => ({
    encrypt: (value: string) => "encrypted:" + value,
    decrypt: (value: string) => value.replace(/^encrypted:/, ""),
}));
vi.mock("@wacrm/lib/meta/webhook", () => ({
    identifyMetaWebhookChannel: () => "messenger",
    MetaWebhookPayloadError: class extends Error {},
    parseMetaWebhookEvents: () => [{
        channel: "messenger",
        platformAccountId: "page-1",
        eventType: "messaging.message",
        eventKey: "event-key",
        payload: { message: { mid: "message-1" } },
    }],
    verifyMetaSocialWebhookSignature: () => h.envSignatureValid,
    verifyMetaSocialWebhookSignatureWithSecrets: (_body: string, _signature: string | null, secrets: string[]) => {
        h.secretsUsed = secrets;
        return secrets.includes(h.expectedAccountSecret);
    },
    verifyMetaWebhookVerifyToken: () => true,
}));
vi.mock("@wacrm/lib/meta/process-social-comments", () => ({
    processSocialCommentWebhookEvent: vi.fn(),
}));
vi.mock("@wacrm/lib/meta/process-social-messages", () => ({
    processSocialMessageWebhookEvent: vi.fn(),
}));
vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmChannelConnection: {
            findMany: vi.fn(async (args: unknown) => {
                h.connectionLookup = args;
                if (
                    args && typeof args === "object" &&
                    "where" in args && typeof args.where === "object" && args.where !== null &&
                    "platformAccountId" in args.where && typeof args.where.platformAccountId === "object"
                ) return [{ accountId: "account-1" }];
                return [];
            }),
        },
        wacrmMetaAppConfig: {
            findMany: vi.fn(async () => h.configRows),
            findFirst: vi.fn(async () => null),
        },
        wacrmMetaWebhookEvent: {
            createMany: vi.fn(async () => { h.insertedEventCount += 1; return { count: 1 }; }),
            findMany: vi.fn(async () => []),
        },
    },
}));

import { POST } from "./route";

describe("Meta webhook after a local channel disconnect", () => {
    beforeEach(() => {
        h.connectionLookup = null;
        h.insertedEventCount = 0;
        h.envSignatureValid = true;
        h.secretsUsed = [];
        h.configRows = [];
    });

    it("only maps active or reauthorization-required connections and does not queue a disconnected Page", async () => {
        h.connectionLookup = null;
        h.insertedEventCount = 0;
        const response = await POST(new Request("https://crm.test/crm/api/meta/webhooks", {
            method: "POST",
            headers: { "x-hub-signature-256": "sha256=valid" },
            body: "{}",
        }));

        expect(response.status).toBe(200);
        expect(h.connectionLookup).toMatchObject({
            where: {
                channel: "messenger",
                platformAccountId: "page-1",
                status: { in: ["connected", "reauth_required"] },
            },
        });
        expect(h.insertedEventCount).toBe(0);
    });

    it("verifies a request with the app secret encrypted in the connected account settings", async () => {
        h.envSignatureValid = false;
        h.configRows = [{
            appSecretEncrypted: "encrypted:account-secret",
            instagramAppSecretEncrypted: null,
        }];

        const response = await POST(new Request("https://crm.test/crm/api/meta/webhooks", {
            method: "POST",
            headers: { "x-hub-signature-256": "sha256=valid" },
            body: "{}",
        }));

        expect(response.status).toBe(200);
        expect(h.secretsUsed).toContain("account-secret");
    });
});
