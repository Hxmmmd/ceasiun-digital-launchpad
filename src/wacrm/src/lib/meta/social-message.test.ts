import { describe, expect, it } from "vitest";
import { normalizeSocialAdReferral, normalizeSocialMessageEvent } from "@wacrm/lib/meta/social-message";

describe("normalizeSocialAdReferral", () => {
    it("accepts an ad referral with a valid sender, ad ID, and event timestamp", () => {
        expect(normalizeSocialAdReferral({
            sender: { id: "person-1" },
            timestamp: 1795255200,
            referral: { source: "ADS", ad_id: "123456789", type: "OPEN_THREAD" },
        })).toEqual({
            customerExternalId: "person-1",
            adId: "123456789",
            occurredAt: new Date(1795255200000),
        });
    });

    it("accepts the Instagram change envelope and ignores unverified short links", () => {
        expect(normalizeSocialAdReferral({
            value: {
                sender: { id: "person-2" },
                timestamp: 1795255200000,
                referral: { source: "ADS", ad_id: "987654321" },
            },
        })).toMatchObject({ customerExternalId: "person-2", adId: "987654321" });
        expect(normalizeSocialAdReferral({
            sender: { id: "person-2" },
            timestamp: 1795255200000,
            referral: { source: "SHORTLINK", ad_id: "987654321" },
        })).toBeNull();
        expect(normalizeSocialAdReferral({
            sender: { id: "person-2" },
            recipient: { id: "another-page" },
            timestamp: 1795255200000,
            referral: { source: "ADS", ad_id: "987654321" },
        }, "expected-page")).toBeNull();
    });
});

describe("normalizeSocialMessageEvent", () => {
    it("normalizes an Instagram text message and reply reference", () => {
        expect(
            normalizeSocialMessageEvent(
                "instagram",
                "messaging.message",
                {
                    sender: { id: "ig-user-1", username: "casey" },
                    timestamp: 1795255200000,
                    message: {
                        mid: "ig-mid-1",
                        text: "Hello",
                        reply_to: { mid: "ig-parent" },
                        referral: { source: "ADS", ad_id: "123456789" },
                    },
                },
                "event-1",
            ),
        ).toMatchObject({
            kind: "message",
            message: {
                channel: "instagram",
                senderExternalId: "ig-user-1",
                senderUsername: "casey",
                externalMessageId: "ig-mid-1",
                contentType: "text",
                contentText: "Hello",
                replyToExternalMessageId: "ig-parent",
                adReferral: {
                    customerExternalId: "ig-user-1",
                    adId: "123456789",
                    occurredAt: new Date(1795255200000),
                },
            },
        });
    });

    it("normalizes Messenger postbacks and quick replies as interactive messages", () => {
        expect(
            normalizeSocialMessageEvent(
                "messenger",
                "messaging.postback",
                {
                    sender: { id: "fb-user-1" },
                    timestamp: 1795255200,
                    postback: { title: "Get pricing", payload: "pricing" },
                },
                "event-2",
            ),
        ).toMatchObject({
            kind: "message",
            message: {
                contentType: "interactive",
                contentText: "Get pricing",
                interactiveReplyId: "pricing",
            },
        });
        expect(
            normalizeSocialMessageEvent(
                "messenger",
                "messaging.message",
                {
                    sender: { id: "fb-user-1" },
                    message: {
                        mid: "quick-1",
                        quick_reply: { payload: "yes", title: "Yes" },
                    },
                },
                "event-3",
            ),
        ).toMatchObject({
            kind: "message",
            message: {
                contentType: "interactive",
                contentText: "Yes",
                interactiveReplyId: "yes",
            },
        });
    });

    it("normalizes supported media references and ignores echoes or unrelated events", () => {
        expect(
            normalizeSocialMessageEvent(
                "instagram",
                "messaging.message",
                {
                    sender: { id: "ig-user-1" },
                    message: {
                        mid: "ig-media-1",
                        text: "See these",
                        attachments: [
                            {
                                type: "image",
                                payload: {
                                    url: "https://lookaside.fbsbx.com/image.jpg",
                                    mime_type: "image/jpeg",
                                },
                            },
                            {
                                type: "file",
                                payload: {
                                    url: "https://lookaside.fbsbx.com/brief.pdf",
                                    name: "brief.pdf",
                                    mime_type: "application/pdf",
                                },
                            },
                        ],
                    },
                },
                "event-4",
            ),
        ).toMatchObject({
            kind: "message",
            message: {
                contentType: "image",
                contentText: "See these",
                attachments: [
                    {
                        contentType: "image",
                        url: "https://lookaside.fbsbx.com/image.jpg",
                        mimeType: "image/jpeg",
                    },
                    {
                        contentType: "document",
                        url: "https://lookaside.fbsbx.com/brief.pdf",
                        fileName: "brief.pdf",
                    },
                ],
            },
        });
        expect(
            normalizeSocialMessageEvent(
                "messenger",
                "messaging.message",
                {
                    sender: { id: "page-1" },
                    message: { is_echo: true, text: "Echo" },
                },
                "event-5",
            ),
        ).toEqual({ kind: "ignored" });
        expect(
            normalizeSocialMessageEvent(
                "messenger",
                "messaging.delivery",
                {},
                "event-6",
            ),
        ).toEqual({ kind: "ignored" });
    });

    it("caps the number of media items normalized from one webhook message", () => {
        const attachments = Array.from({ length: 12 }, (_, index) => ({
            type: "image",
            payload: { url: `https://lookaside.fbsbx.com/${index}.jpg` },
        }));
        const normalized = normalizeSocialMessageEvent(
            "messenger",
            "messaging.message",
            {
                sender: { id: "fb-user-1" },
                message: { mid: "multi-media", attachments },
            },
            "event-7",
        );
        expect(normalized.kind).toBe("message");
        if (normalized.kind === "message") {
            expect(normalized.message.attachments).toHaveLength(10);
        }
    });
});
