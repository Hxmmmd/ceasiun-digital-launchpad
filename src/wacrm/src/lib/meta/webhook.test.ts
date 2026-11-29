import crypto from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    identifyMetaWebhookChannel,
    MetaWebhookPayloadError,
    parseMetaWebhookEvents,
    verifyMetaSocialWebhookSignature,
    verifyMetaWebhookVerifyToken,
} from "@wacrm/lib/meta/webhook";

afterEach(() => vi.unstubAllEnvs());

describe("Meta social webhook helpers", () => {
    it("identifies supported Meta webhook objects", () => {
        expect(
            identifyMetaWebhookChannel('{"object":"instagram","entry":[]}'),
        ).toBe("instagram");
        expect(identifyMetaWebhookChannel('{"object":"page","entry":[]}')).toBe(
            "messenger",
        );
        expect(() =>
            identifyMetaWebhookChannel(
                '{"object":"whatsapp_business_account"}',
            ),
        ).toThrow(MetaWebhookPayloadError);
    });

    it("splits change and messaging deliveries into stable, deduplicable events", () => {
        const body = JSON.stringify({
            object: "page",
            entry: [
                {
                    id: "page-1",
                    changes: [
                        {
                            field: "feed",
                            value: { comment_id: "c1", item: "comment" },
                        },
                    ],
                    messaging: [
                        {
                            sender: { id: "u1" },
                            message: { mid: "m1", text: "hello" },
                        },
                    ],
                },
            ],
        });
        const events = parseMetaWebhookEvents(body);
        expect(events.map((event) => event.eventType)).toEqual([
            "change.feed",
            "messaging.message",
        ]);
        expect(
            events.every(
                (event) =>
                    event.channel === "messenger" &&
                    event.platformAccountId === "page-1",
            ),
        ).toBe(true);

        const reordered = JSON.stringify({
            entry: [
                {
                    id: "page-1",
                    changes: [
                        {
                            value: { item: "comment", comment_id: "c1" },
                            field: "feed",
                        },
                    ],
                },
            ],
            object: "page",
        });
        expect(parseMetaWebhookEvents(reordered)[0].eventKey).toBe(
            events[0].eventKey,
        );
    });

    it("queues delivery and read receipts as message processing work", () => {
        const events = parseMetaWebhookEvents(
            JSON.stringify({
                object: "page",
                entry: [
                    {
                        id: "page-1",
                        messaging: [
                            {
                                sender: { id: "page-1" },
                                recipient: { id: "user-1" },
                                delivery: { mids: ["mid-1"] },
                            },
                            {
                                sender: { id: "user-1" },
                                recipient: { id: "page-1" },
                                read: { watermark: 1795255200000 },
                            },
                        ],
                    },
                ],
            }),
        );
        expect(events.map((event) => event.eventType)).toEqual([
            "messaging.delivery",
            "messaging.read",
        ]);
    });

    it("keeps separate caption mentions on the same media independently deduplicated", () => {
        const parse = (time: number) => parseMetaWebhookEvents(JSON.stringify({
            object: "instagram",
            entry: [{
                id: "1234567890",
                time,
                changes: [{ field: "mentions", value: { media_id: "1234567891" } }],
            }],
        }))[0];
        const first = parse(1795255200);
        const retry = parse(1795255200);
        const laterMention = parse(1795255260);
        expect(first.eventKey).toBe(retry.eventKey);
        expect(first.eventKey).not.toBe(laterMention.eventKey);
        expect(first.payload).toMatchObject({ field: "mentions", entry_time: 1795255200 });
    });

    it("routes handover events to the message processor", () => {
        const events = parseMetaWebhookEvents(JSON.stringify({
            object: "page",
            entry: [{ id: "page-1", messaging: [{
                sender: { id: "page-1" }, recipient: { id: "person-1" },
                pass_thread_control: { new_owner_app_id: "app-1" },
            }] }],
        }));
        expect(events[0].eventType).toBe("messaging.handover");
    });

    it("rejects malformed entries and oversized event fan-out", () => {
        expect(() =>
            parseMetaWebhookEvents('{"object":"instagram","entry":[{}]}'),
        ).toThrow("platform account ID");
        const changes = Array.from({ length: 501 }, (_, index) => ({
            field: "comments",
            value: { id: `${index}` },
        }));
        expect(() =>
            parseMetaWebhookEvents(
                JSON.stringify({
                    object: "instagram",
                    entry: [{ id: "ig-1", changes }],
                }),
            ),
        ).toThrow("too many individual events");
    });

    it("verifies signatures against configured channel secrets and fails closed", () => {
        const raw = '{"object":"instagram"}';
        const secret = "test-secret";
        const signature = `sha256=${crypto.createHmac("sha256", secret).update(raw).digest("hex")}`;
        vi.stubEnv("META_INSTAGRAM_APP_SECRET", secret);
        expect(
            verifyMetaSocialWebhookSignature(raw, signature, "instagram"),
        ).toBe(true);
        expect(
            verifyMetaSocialWebhookSignature(`${raw} `, signature, "instagram"),
        ).toBe(false);
        expect(verifyMetaSocialWebhookSignature(raw, null, "instagram")).toBe(
            false,
        );
        vi.stubEnv("META_INSTAGRAM_APP_SECRET", "");
        vi.stubEnv("META_APP_SECRET", "");
        expect(
            verifyMetaSocialWebhookSignature(raw, signature, "instagram"),
        ).toBe(false);
    });

    it("verifies signatures against account-configured app secrets", async () => {
        const raw = '{"object":"page"}';
        const secret = "account-app-secret";
        const signature = `sha256=${crypto.createHmac("sha256", secret).update(raw).digest("hex")}`;
        const { verifyMetaSocialWebhookSignatureWithSecrets } = await import("./webhook");
        expect(verifyMetaSocialWebhookSignatureWithSecrets(raw, signature, [secret])).toBe(true);
        expect(verifyMetaSocialWebhookSignatureWithSecrets(raw, signature, ["another-secret"])).toBe(false);
    });

    it("compares webhook subscription tokens and rejects missing values", () => {
        expect(verifyMetaWebhookVerifyToken("configured", "configured")).toBe(
            true,
        );
        expect(verifyMetaWebhookVerifyToken("configured", "wrong")).toBe(false);
        expect(verifyMetaWebhookVerifyToken(undefined, "configured")).toBe(
            false,
        );
        expect(verifyMetaWebhookVerifyToken("configured", null)).toBe(false);
    });
});
