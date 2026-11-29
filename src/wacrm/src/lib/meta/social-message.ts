import type { SocialMetaChannel } from "@wacrm/lib/meta/oauth-config";

export interface NormalizedSocialMessage {
    channel: SocialMetaChannel;
    senderExternalId: string;
    senderUsername: string | null;
    senderName: string | null;
    externalMessageId: string;
    timestamp: Date;
    contentType:
        "text" | "interactive" | "image" | "video" | "audio" | "document";
    contentText: string;
    attachments: NormalizedSocialAttachment[];
    interactiveReplyId: string | null;
    interactivePayload: Record<string, unknown> | null;
    replyToExternalMessageId: string | null;
    adReferral: NormalizedSocialAdReferral | null;
}

export interface NormalizedSocialAdReferral {
    customerExternalId: string;
    adId: string;
    occurredAt: Date;
}

export interface NormalizedSocialAttachment {
    contentType: "image" | "video" | "audio" | "document";
    url: string | null;
    mimeType: string | null;
    fileSize: number | null;
    fileName: string | null;
}

export type SocialMessageNormalization =
    | { kind: "message"; message: NormalizedSocialMessage }
    | { kind: "ignored" }
    | { kind: "unsupported_attachment" };

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown): string | null {
    return typeof value === "string" && value.trim() ? value.trim() : null;
}

function parseTimestamp(value: unknown): Date {
    const numeric =
        typeof value === "number"
            ? value
            : typeof value === "string"
              ? Number(value)
              : NaN;
    if (Number.isFinite(numeric)) {
        const date = new Date(
            numeric < 10_000_000_000 ? numeric * 1000 : numeric,
        );
        if (!Number.isNaN(date.getTime())) return date;
    }
    if (typeof value === "string") {
        const date = new Date(value);
        if (!Number.isNaN(date.getTime())) return date;
    }
    return new Date();
}

function parseReferralTimestamp(value: unknown): Date | null {
    const numeric = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
    if (!Number.isFinite(numeric) || numeric <= 0) return null;
    const date = new Date(numeric < 10_000_000_000 ? numeric * 1000 : numeric);
    return Number.isNaN(date.getTime()) ? null : date;
}

/** Accept only signed webhook referral data that identifies a Meta message ad. */
export function normalizeSocialAdReferral(
    payload: unknown,
    expectedRecipientId?: string,
): NormalizedSocialAdReferral | null {
    const eventPayload = isRecord(payload) && isRecord(payload.value) ? payload.value : payload;
    if (!isRecord(eventPayload) || !isRecord(eventPayload.sender)) return null;
    const senderId = stringValue(eventPayload.sender.id);
    if (!senderId) return null;
    if (
        expectedRecipientId &&
        (!isRecord(eventPayload.recipient) || stringValue(eventPayload.recipient.id) !== expectedRecipientId)
    ) return null;
    const message = isRecord(eventPayload.message) ? eventPayload.message : null;
    const postback = isRecord(eventPayload.postback) ? eventPayload.postback : null;
    const referral = [eventPayload.referral, message?.referral, postback?.referral].find(isRecord);
    if (!referral || stringValue(referral.source)?.toUpperCase() !== "ADS") return null;
    const adId = stringValue(referral.ad_id);
    const occurredAt = parseReferralTimestamp(eventPayload.timestamp);
    if (!adId || !/^\d+$/.test(adId) || !occurredAt) return null;
    return { customerExternalId: senderId, adId, occurredAt };
}

function normalizeAttachments(
    value: unknown,
): NormalizedSocialAttachment[] | null {
    if (!Array.isArray(value)) return [];
    const result: NormalizedSocialAttachment[] = [];
    for (const raw of value.slice(0, 10)) {
        if (!isRecord(raw)) continue;
        const rawType = stringValue(raw.type)?.toLowerCase();
        const contentType =
            rawType === "image" || rawType === "video" || rawType === "audio"
                ? rawType
                : rawType === "file" || rawType === "document"
                  ? "document"
                  : null;
        if (!contentType) continue;
        const media = isRecord(raw.payload) ? raw.payload : {};
        const url =
            stringValue(media.url) ??
            stringValue(media.attachment_url) ??
            stringValue(raw.url);
        const fileSizeValue = media.file_size ?? media.size ?? raw.file_size;
        const fileSize =
            typeof fileSizeValue === "number" &&
            Number.isFinite(fileSizeValue) &&
            fileSizeValue >= 0
                ? fileSizeValue
                : null;
        result.push({
            contentType,
            url,
            mimeType:
                stringValue(media.mime_type) ?? stringValue(raw.mime_type),
            fileSize,
            fileName:
                stringValue(media.name) ??
                stringValue(media.filename) ??
                stringValue(raw.name),
        });
    }
    return result;
}

/** Normalize customer text, postbacks, and supported incoming media references. */
export function normalizeSocialMessageEvent(
    channel: SocialMetaChannel,
    eventType: string,
    payload: unknown,
    fallbackMessageId: string,
    expectedRecipientId?: string,
): SocialMessageNormalization {
    if (!isRecord(payload) || !isRecord(payload.sender))
        return { kind: "ignored" };
    const sender = payload.sender;
    const senderExternalId = stringValue(sender.id);
    if (!senderExternalId) return { kind: "ignored" };

    if (eventType === "messaging.postback") {
        const postback = isRecord(payload.postback) ? payload.postback : null;
        if (!postback || payload.is_echo === true || payload.is_self === true)
            return { kind: "ignored" };
        const replyId = stringValue(postback.payload);
        const title =
            stringValue(postback.title) ?? replyId ?? "Button response";
        return {
            kind: "message",
            message: {
                channel,
                senderExternalId,
                senderUsername: stringValue(sender.username),
                senderName: stringValue(sender.name),
                externalMessageId:
                    stringValue(postback.mid) ?? fallbackMessageId,
                timestamp: parseTimestamp(payload.timestamp),
                contentType: "interactive",
                contentText: title,
                attachments: [],
                interactiveReplyId: replyId,
                interactivePayload: {
                    type: "postback",
                    title,
                    payload: replyId,
                },
                replyToExternalMessageId: null,
                adReferral: normalizeSocialAdReferral(payload, expectedRecipientId),
            },
        };
    }

    if (eventType !== "messaging.message" || !isRecord(payload.message))
        return { kind: "ignored" };
    const incoming = payload.message;
    if (incoming.is_echo === true || incoming.is_self === true)
        return { kind: "ignored" };
    const attachments = normalizeAttachments(incoming.attachments);
    if (!attachments) return { kind: "ignored" };
    const text = stringValue(incoming.text);
    if (
        Array.isArray(incoming.attachments) &&
        incoming.attachments.length > 0 &&
        attachments.length === 0 &&
        !text
    ) {
        return { kind: "unsupported_attachment" };
    }
    const quickReply = isRecord(incoming.quick_reply)
        ? incoming.quick_reply
        : null;
    const interactiveReplyId = stringValue(quickReply?.payload);
    if (!text && !interactiveReplyId && attachments.length === 0)
        return { kind: "ignored" };
    return {
        kind: "message",
        message: {
            channel,
            senderExternalId,
            senderUsername: stringValue(sender.username),
            senderName: stringValue(sender.name),
            externalMessageId: stringValue(incoming.mid) ?? fallbackMessageId,
            timestamp: parseTimestamp(payload.timestamp),
            contentType:
                attachments[0]?.contentType ??
                (interactiveReplyId ? "interactive" : "text"),
            contentText:
                text ??
                stringValue(quickReply?.title) ??
                (interactiveReplyId ? "Quick reply" : ""),
            attachments,
            interactiveReplyId,
            interactivePayload: interactiveReplyId
                ? { type: "quick_reply", payload: interactiveReplyId }
                : null,
            replyToExternalMessageId: isRecord(incoming.reply_to)
                ? stringValue(incoming.reply_to.mid)
                : null,
            adReferral: normalizeSocialAdReferral(payload, expectedRecipientId),
        },
    };
}
