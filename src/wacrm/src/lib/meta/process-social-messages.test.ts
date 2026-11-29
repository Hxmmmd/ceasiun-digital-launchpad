import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

afterEach(() => vi.unstubAllEnvs());

const h = vi.hoisted(() => ({
    claimCount: 1,
    attempts: 1,
    manualRetryBaseline: 0,
    payload: {} as Record<string, unknown>,
    saved: [] as Record<string, unknown>[],
    eventUpdates: [] as Record<string, unknown>[],
    stored: [] as Record<string, unknown>[],
    downloads: [] as Record<string, unknown>[],
    conversationQueries: [] as Record<string, unknown>[],
    dispatches: [] as Record<string, unknown>[],
    priorMessage: false,
    previousInbound: false,
    failStorage: false,
    eventType: "messaging.message",
    connectionStatus: "connected",
    controlUpdates: [] as Record<string, unknown>[],
    pendingAdReferral: null as { id: string; adId: string; occurredAt: Date } | null,
    storedAdReferrals: [] as Record<string, unknown>[],
    adReferralUpdates: [] as Record<string, unknown>[],
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmMetaWebhookEvent: {
            updateMany: vi.fn(async () => ({ count: h.claimCount })),
            findUnique: vi.fn(async () => ({
                id: "event-1",
                eventKey: "event-key",
                eventType: h.eventType,
                encryptedPayload: "payload-ciphertext",
                attempts: h.attempts,
                manualRetryBaseline: h.manualRetryBaseline,
                connection: {
                    id: "connection-1",
                    accountId: "account-1",
                    channel: "messenger",
                    platformAccountId: "page-1",
                    encryptedAccessToken: "token-ciphertext",
                    status: h.connectionStatus,
                    accounts: { ownerUserId: "owner-1" },
                },
            })),
            update: vi.fn(async (args: { data: Record<string, unknown> }) => {
                h.eventUpdates.push(args.data);
                return {};
            }),
        },
        wacrmContactIdentity: {
            findUnique: vi.fn(async () => ({
                id: "identity-1",
                contactId: "contact-1",
                contacts: { name: "Casey" },
            })),
        },
        wacrmConversations: {
            findFirst: vi.fn(async () => ({
                id: "conversation-1",
                firstInboundAt: null,
            })),
            updateMany: vi.fn(async (args: { data: Record<string, unknown> }) => {
                h.controlUpdates.push(args.data);
                return { count: 1 };
            }),
        },
        wacrmMessages: {
            findUnique: vi.fn(async () => h.priorMessage ? { id: "already-stored" } : null),
        },
        $transaction: vi.fn(
            async (callback: (tx: unknown) => Promise<unknown>) =>
                callback({
                    wacrmContactIdentity: {
                        findUnique: vi.fn(async () => ({
                            id: "identity-1",
                            contactId: "contact-1",
                            contacts: { name: "Casey" },
                        })),
                        update: vi.fn(async () => ({})),
                    },
                    wacrmContacts: { update: vi.fn(async () => ({})) },
                    wacrmConversations: {
                        findFirst: vi.fn(async (args: Record<string, unknown>) => {
                            h.conversationQueries.push(args);
                            const where = args.where as Record<string, unknown>;
                            const messages = where.messages as { some?: Record<string, unknown> } | undefined;
                            if (messages?.some && ("messageId" in messages.some)) {
                                return h.previousInbound ? { id: "previous-conversation" } : null;
                            }
                            return { id: "conversation-1", firstInboundAt: null };
                        }),
                        create: vi.fn(async () => ({
                            id: "conversation-1",
                            firstInboundAt: null,
                        })),
                        update: vi.fn(async () => ({})),
                        updateMany: vi.fn(async (args: { data: Record<string, unknown> }) => {
                            h.controlUpdates.push(args.data);
                            return { count: 1 };
                        }),
                    },
                    wacrmMessages: {
                        findUnique: vi.fn(async () => null),
                        createMany: vi.fn(
                            async (args: {
                                data: Record<string, unknown>[];
                            }) => {
                                h.saved.push(...args.data);
                                return { count: args.data.length };
                            },
                        ),
                    },
                    wacrmSocialAdReferral: {
                        upsert: vi.fn(async (args: { create: Record<string, unknown> }) => {
                            h.storedAdReferrals.push(args.create);
                            return {
                                id: "ad-referral-1",
                                adId: args.create.adId as string,
                                occurredAt: args.create.occurredAt as Date,
                            };
                        }),
                        findFirst: vi.fn(async () => h.pendingAdReferral),
                        updateMany: vi.fn(async (args: { where: Record<string, unknown>; data: Record<string, unknown> }) => {
                            h.adReferralUpdates.push(args);
                            return { count: 1 };
                        }),
                    },
                }),
        ),
    },
}));

vi.mock("@wacrm/lib/whatsapp/encryption", () => ({
    decrypt: (value: string) =>
        value === "payload-ciphertext"
            ? JSON.stringify(h.payload)
            : "access-token",
}));

vi.mock("@wacrm/lib/automations/engine", () => ({
    runAutomationsForTrigger: vi.fn(async (input: Record<string, unknown>) => {
        h.dispatches.push(input);
    }),
}));

vi.mock("@wacrm/lib/meta/social-media", () => ({
    downloadSocialAttachment: vi.fn(async (args: Record<string, unknown>) => {
        h.downloads.push(args);
        return {
            data: new Uint8Array([1, 2, 3]),
            contentType: "image/jpeg",
            contentTypeKind: "image",
            extension: "jpg",
        };
    }),
}));

vi.mock("@/lib/wacrm-prisma-storage.server", () => ({
    WACRM_STORAGE_MAX_BYTES: 16 * 1024 * 1024,
    storeWacrmObject: vi.fn(
        async (_identity: unknown, input: Record<string, unknown>) => {
            if (h.failStorage) throw new Error("storage failed");
            h.stored.push(input);
            return { path: input.path };
        },
    ),
}));

import { processSocialMessageWebhookEvent } from "@wacrm/lib/meta/process-social-messages";

describe("processSocialMessageWebhookEvent media archival", () => {
    beforeEach(() => {
        h.claimCount = 1;
        h.attempts = 1;
        h.manualRetryBaseline = 0;
        h.payload = {
            sender: { id: "person-1", username: "casey" },
            recipient: { id: "page-1" },
            timestamp: 1795255200000,
            message: {
                mid: "message-1",
                text: "See this",
                attachments: [
                    {
                        type: "image",
                        payload: {
                            url: "https://lookaside.fbsbx.com/image.jpg",
                            mime_type: "image/jpeg",
                        },
                    },
                ],
            },
        };
        h.saved = [];
        h.eventUpdates = [];
        h.stored = [];
        h.downloads = [];
        h.conversationQueries = [];
        h.dispatches = [];
        h.priorMessage = false;
        h.previousInbound = false;
        h.failStorage = false;
        h.eventType = "messaging.message";
        h.connectionStatus = "connected";
        h.controlUpdates = [];
        h.pendingAdReferral = null;
        h.storedAdReferrals = [];
        h.adReferralUpdates = [];
    });

    it("archives an inbound attachment under the connected account and stores a private media URL", async () => {
        const now = new Date("2026-11-21T12:00:00Z");
        const result = await processSocialMessageWebhookEvent("event-1", now);

        expect(result).toEqual({
            claimed: true,
            processed: true,
            unsupported: false,
        });
        expect(h.downloads[0]).toMatchObject({
            url: "https://lookaside.fbsbx.com/image.jpg",
            accessToken: "access-token",
            declaredMimeType: "image/jpeg",
        });
        expect(h.stored[0]).toMatchObject({
            bucket: "chat-media",
            path: expect.stringMatching(
                /^account-account-1\/social-inbound\/messenger\/.*\.jpg$/,
            ),
            contentType: "image/jpeg",
            upsert: true,
        });
        expect(h.saved[0]).toMatchObject({
            conversationId: "conversation-1",
            contentType: "image",
            contentText: "See this",
            mediaUrl: expect.stringMatching(/^\/crm\/api\/prisma-storage\?/),
            mediaType: "image/jpeg",
            messageId: "message-1",
            status: "delivered",
        });
        expect(h.conversationQueries[0]).toMatchObject({
            where: {
                contactId: "contact-1",
                channelConnectionId: "connection-1",
                messages: { some: { senderType: "customer", senderId: "person-1" } },
            },
        });
        expect(h.eventUpdates[0]).toMatchObject({
            status: "processed",
            processedAt: now,
        });
        expect(h.dispatches.map((dispatch) => dispatch.triggerType)).toEqual([
            "first_inbound_message",
            "new_message_received",
            "keyword_match",
        ]);
        expect(h.dispatches[0]).toMatchObject({
            accountId: "account-1",
            contactId: "contact-1",
            context: {
                channel: "messenger",
                conversation_id: "conversation-1",
                dispatch_key: expect.stringMatching(/^[a-f0-9]{64}$/),
            },
        });
    });

    it("dispatches after persistence recovery while retaining a stable dedupe key", async () => {
        h.priorMessage = true;
        h.attempts = 2;
        await processSocialMessageWebhookEvent("event-1", new Date("2026-11-21T12:00:00Z"));
        expect(h.dispatches).toHaveLength(3);
        expect(h.dispatches[0].context).toMatchObject({
            dispatch_key: expect.stringMatching(/^[a-f0-9]{64}$/),
        });
    });

    it("retries the durable event if private storage fails", async () => {
        h.failStorage = true;
        const now = new Date("2026-11-21T12:00:00Z");
        const result = await processSocialMessageWebhookEvent("event-1", now);

        expect(result).toEqual({
            claimed: true,
            processed: false,
            unsupported: false,
        });
        expect(h.saved).toHaveLength(0);
        expect(h.eventUpdates[0]).toMatchObject({
            status: "pending",
            nextAttemptAt: new Date(now.getTime() + 30_000),
            lastError: "Social message event processing failed.",
        });
    });

    it("stores confirmed Meta thread ownership from handover events without sending a message", async () => {
        vi.stubEnv("META_APP_ID", "app-1");
        h.eventType = "messaging.handover";
        h.payload = {
            sender: { id: "page-1" },
            recipient: { id: "person-1" },
            pass_thread_control: { new_owner_app_id: "app-1" },
        };

        const result = await processSocialMessageWebhookEvent("event-1", new Date("2026-11-21T12:00:00Z"));
        expect(result).toMatchObject({ claimed: true, processed: true, unsupported: false });
        expect(h.controlUpdates[0]).toMatchObject({ metaThreadControlStatus: "owned", metaThreadOwnerAppId: "app-1" });
        expect(h.saved).toHaveLength(0);
        expect(h.dispatches).toHaveLength(0);
    });

    it("stores a valid ad referral that arrives before its conversation message", async () => {
        const now = new Date("2026-11-21T12:00:00Z");
        h.eventType = "messaging.referral";
        h.payload = {
            sender: { id: "person-1" },
            recipient: { id: "page-1" },
            timestamp: now.getTime() - 60_000,
            referral: { source: "ADS", type: "OPEN_THREAD", ad_id: "123456789" },
        };

        const result = await processSocialMessageWebhookEvent("event-1", now);

        expect(result).toMatchObject({ claimed: true, processed: true, unsupported: false });
        expect(h.storedAdReferrals[0]).toMatchObject({
            eventKey: "event-key",
            accountId: "account-1",
            channelConnectionId: "connection-1",
            customerExternalId: "person-1",
            adId: "123456789",
        });
        expect(h.controlUpdates).toContainEqual(expect.objectContaining({
            metaAdMessagingWindowStartedAt: new Date(now.getTime() - 60_000),
            metaAdId: "123456789",
        }));
        expect(h.adReferralUpdates).toContainEqual(expect.objectContaining({
            data: { conversationId: "conversation-1" },
        }));
    });

    it("discards pending events after the workspace disconnects the channel", async () => {
        h.connectionStatus = "disconnected";

        const result = await processSocialMessageWebhookEvent("event-1");

        expect(result).toEqual({ claimed: true, processed: false, unsupported: false });
        expect(h.eventUpdates[0]).toMatchObject({
            status: "failed",
            lastError: "The channel was disconnected before this event was processed.",
        });
        expect(h.saved).toHaveLength(0);
        expect(h.downloads).toHaveLength(0);
    });

    it("links an earlier referral to a later incoming message when delivery order is reversed", async () => {
        const now = new Date("2026-11-21T12:00:00Z");
        h.pendingAdReferral = {
            id: "ad-referral-2",
            adId: "987654321",
            occurredAt: new Date(now.getTime() - 60_000),
        };
        h.payload = {
            sender: { id: "person-1" },
            recipient: { id: "page-1" },
            timestamp: now.getTime(),
            message: { mid: "message-2", text: "Ad reply" },
        };

        const result = await processSocialMessageWebhookEvent("event-1", now);

        expect(result).toMatchObject({ claimed: true, processed: true, unsupported: false });
        expect(h.controlUpdates).toContainEqual(expect.objectContaining({
            metaAdMessagingWindowStartedAt: new Date(now.getTime() - 60_000),
            metaAdId: "987654321",
        }));
        expect(h.adReferralUpdates).toContainEqual(expect.objectContaining({
            where: { id: "ad-referral-2", OR: [{ conversationId: null }, { conversationId: "conversation-1" }] },
        }));
    });
});
