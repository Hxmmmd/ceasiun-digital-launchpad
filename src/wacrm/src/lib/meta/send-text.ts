import { decrypt } from "@wacrm/lib/whatsapp/encryption";
import {
    getMetaGraphApiVersion,
    metaGraphApiBase,
} from "@wacrm/lib/meta/graph-api";
import { prisma } from "@/lib/prisma";
import { createPublicWacrmStorageUrl } from "@/lib/wacrm-prisma-storage.server";
import { isSocialMessagingWindowOpen } from "@wacrm/lib/meta/messaging-window";

export class MetaTextSendError extends Error {
    constructor(
        message: string,
        readonly status: number,
    ) {
        super(message);
        this.name = "MetaTextSendError";
    }
}

export interface SendMetaTextInput {
    accountId: string;
    userId: string;
    conversationId: string;
    clientMessageId: string;
    text: string;
    /** Set only by the shared automation engine, never by the manual send route. */
    automated?: boolean;
    now?: Date;
    fetcher?: typeof fetch;
}

export interface SendMetaMediaInput {
    accountId: string;
    userId: string;
    conversationId: string;
    clientMessageId: string;
    kind: "image" | "video" | "audio" | "document";
    path: string;
    caption?: string;
    filename?: string;
    now?: Date;
    fetcher?: typeof fetch;
}

interface SendMetaOutboundInput extends Omit<SendMetaTextInput, "text"> {
    text?: string;
    media?: Pick<SendMetaMediaInput, "kind" | "path" | "caption" | "filename">;
}

const MIME_KIND: Record<string, SendMetaMediaInput["kind"]> = {
    "image/jpeg": "image",
    "image/png": "image",
    "image/webp": "image",
    "video/mp4": "video",
    "video/3gpp": "video",
    "audio/aac": "audio",
    "audio/mp4": "audio",
    "audio/mpeg": "audio",
    "audio/ogg": "audio",
    "audio/wav": "audio",
    "application/pdf": "document",
    "application/msword": "document",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "document",
    "application/vnd.ms-excel": "document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "document",
    "application/vnd.ms-powerpoint": "document",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": "document",
    "text/plain": "document",
};

const IG_ALLOWED_MIME = new Set([
    "image/jpeg", "image/png", "video/mp4", "video/3gpp",
    "audio/aac", "audio/mp4", "audio/mpeg", "audio/ogg", "audio/wav",
    "application/pdf",
]);

export function buildMetaMediaMessage(
    kind: SendMetaMediaInput["kind"],
    url: string,
    caption?: string,
) {
    return {
        ...(caption ? { text: caption } : {}),
        attachment: {
            type: kind === "document" ? "file" : kind,
            payload: { url, is_reusable: true },
        },
    };
}

function isUniqueViolation(error: unknown) {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
    );
}

export function resolveSocialConversationRecipient(
    lastInboundSenderId: string | null | undefined,
    identities: Array<{ externalId: string }>,
): string | null {
    if (lastInboundSenderId) {
        return identities.find((identity) => identity.externalId === lastInboundSenderId)?.externalId ?? null;
    }
    return identities.length === 1 ? identities[0].externalId : null;
}

/** Meta can revoke a token before its recorded expiry; code 190 is the
 * Graph API's explicit invalid/expired access-token response. */
export function isMetaAccessTokenRejected(payload: unknown): boolean {
    if (!payload || typeof payload !== "object" || !("error" in payload)) return false;
    const error = (payload as { error?: unknown }).error;
    if (!error || typeof error !== "object") return false;
    const code = (error as { code?: unknown }).code;
    return code === 190 || code === "190";
}

export async function sendMetaTextMessage(input: SendMetaTextInput) {
    return sendMetaOutboundMessage(input);
}

export async function sendMetaMediaMessage(input: SendMetaMediaInput) {
    return sendMetaOutboundMessage({
        ...input,
        text: input.caption ?? (input.kind === "document" ? input.filename ?? "" : ""),
        media: input,
    });
}

async function sendMetaOutboundMessage(input: SendMetaOutboundInput) {
    const text = (input.media?.caption ?? input.text ?? "").trim();
    if (!input.media && !text)
        throw new MetaTextSendError("Enter a message before sending.", 400);
    if (!input.media && Buffer.byteLength(text, "utf8") > 1000) {
        throw new MetaTextSendError(
            "This message exceeds the 1,000-byte limit for social direct messages.",
            400,
        );
    }
    if (input.media && text.length > 1024) {
        throw new MetaTextSendError("This caption exceeds the 1,024-character limit.", 400);
    }

    let mediaUrl: string | null = null;
    let mediaType: string | null = null;
    if (input.media) {
        // Accept only objects uploaded into this account's chat-media folder.
        // The browser-provided URL is display-only and is never used as a Meta fetch URL.
        const expectedPrefix = `account-${input.accountId}/`;
        if (!input.media.path.startsWith(expectedPrefix) || input.media.path.includes("..")) {
            throw new MetaTextSendError("The attachment is outside this workspace.", 403);
        }
        const stored = await prisma.wacrmStorageObjects.findFirst({
            where: { bucket: "chat-media", path: input.media.path, accountId: input.accountId },
            select: { contentType: true, size: true },
        });
        const mime = stored?.contentType.split(";")[0]?.trim().toLowerCase() ?? "";
        if (!stored || stored.size <= 0 || MIME_KIND[mime] !== input.media.kind) {
            throw new MetaTextSendError("The attachment is missing or has an unsupported file type.", 400);
        }
        if (input.media.kind === "image" && stored.size > 5 * 1024 * 1024) {
            throw new MetaTextSendError("Images must be 5 MB or smaller.", 413);
        }
        if (stored.size > 16 * 1024 * 1024) {
            throw new MetaTextSendError("Attachments must be 16 MB or smaller.", 413);
        }
        mediaType = mime;
        mediaUrl = createPublicWacrmStorageUrl("chat-media", input.media.path);
    }

    const now = input.now ?? new Date();
    const conversation = await prisma.wacrmConversations.findFirst({
        where: {
            id: input.conversationId,
            accountId: input.accountId,
            channel: { in: ["instagram", "messenger"] },
        },
        select: {
            id: true,
            accountId: true,
            channel: true,
            contactId: true,
            channelConnectionId: true,
            lastInboundAt: true,
            metaAdMessagingWindowStartedAt: true,
            aiAutoreplyDisabled: true,
            metaThreadControlStatus: true,
        },
    });
    if (
        !conversation ||
        (conversation.channel !== "instagram" &&
            conversation.channel !== "messenger")
    ) {
        throw new MetaTextSendError(
            "Social conversation was not found in this workspace.",
            404,
        );
    }
    if (!conversation.channelConnectionId) {
        throw new MetaTextSendError(
            "This conversation is not linked to an active channel connection.",
            409,
        );
    }
    const [connection, lastInboundMessage, identities, existing] = await Promise.all([
        prisma.wacrmChannelConnection.findFirst({
            where: {
                id: conversation.channelConnectionId,
                accountId: input.accountId,
                channel: conversation.channel,
                status: "connected",
            },
            select: {
                id: true,
                channel: true,
                platformAccountId: true,
                encryptedAccessToken: true,
                tokenExpiresAt: true,
                grantedPermissions: true,
            },
        }),
        prisma.wacrmMessages.findFirst({
            where: {
                conversationId: conversation.id,
                senderType: "customer",
                senderId: { not: null },
            },
            orderBy: { createdAt: "desc" },
            select: { senderId: true },
        }),
        prisma.wacrmContactIdentity.findMany({
            where: {
                accountId: input.accountId,
                channelConnectionId: conversation.channelConnectionId,
                contactId: conversation.contactId,
                channel: conversation.channel,
            },
            select: { externalId: true },
            take: 2,
        }),
        prisma.wacrmMessages.findUnique({
            where: {
                conversationId_clientMessageId: {
                    conversationId: input.conversationId,
                    clientMessageId: input.clientMessageId,
                },
            },
        }),
    ]);

    if (existing) return { message: existing, alreadyAccepted: true };
    if (input.automated && conversation.aiAutoreplyDisabled) {
        throw new MetaTextSendError(
            "Automated replies are paused while a teammate has taken over this conversation.",
            409,
        );
    }
    if (
        conversation.metaThreadControlStatus !== null &&
        conversation.metaThreadControlStatus !== "owned"
    ) {
        throw new MetaTextSendError(
            "Meta has not confirmed this app as the current conversation owner. Wait for Meta to route the conversation before replying.",
            409,
        );
    }
    if (!connection)
        throw new MetaTextSendError(
            "The channel account is disconnected or unavailable.",
            409,
        );
    const recipientExternalId = resolveSocialConversationRecipient(
        lastInboundMessage?.senderId,
        identities,
    );
    if (!recipientExternalId)
        throw new MetaTextSendError(
            "This conversation has no unambiguous linked customer identity. Open the correct channel thread before replying.",
            409,
        );
    if (input.media && conversation.channel === "instagram" && !IG_ALLOWED_MIME.has(mediaType ?? "")) {
        throw new MetaTextSendError("Instagram supports images, videos, audio, and PDF attachments only.", 400);
    }
    if (!isSocialMessagingWindowOpen(
        conversation.lastInboundAt,
        conversation.metaAdMessagingWindowStartedAt,
        now,
    )) {
        throw new MetaTextSendError(
            "The customer service window has expired. This message cannot be sent.",
            422,
        );
    }
    if (connection.tokenExpiresAt && connection.tokenExpiresAt <= now) {
        throw new MetaTextSendError(
            "The channel access token has expired. Reconnect this account.",
            409,
        );
    }
    const requiredPermission =
        connection.channel === "instagram"
            ? "instagram_business_manage_messages"
            : "pages_messaging";
    if (!connection.grantedPermissions.includes(requiredPermission)) {
        throw new MetaTextSendError(
            "The channel connection is missing messaging permission.",
            403,
        );
    }
    if (!/^\d{5,30}$/.test(connection.platformAccountId)) {
        throw new MetaTextSendError(
            "The connected Meta account ID is invalid.",
            409,
        );
    }

    let pending;
    try {
        pending = await prisma.wacrmMessages.create({
            data: {
                conversationId: conversation.id,
                senderType: "agent",
                senderId: input.userId,
                contentType: input.media?.kind ?? "text",
                contentText: text,
                mediaUrl,
                mediaType,
                messageId: `pending:${input.clientMessageId}`,
                clientMessageId: input.clientMessageId,
                status: "sending",
                createdAt: now,
            },
        });
    } catch (error) {
        if (isUniqueViolation(error)) {
            const raced = await prisma.wacrmMessages.findUnique({
                where: {
                    conversationId_clientMessageId: {
                        conversationId: conversation.id,
                        clientMessageId: input.clientMessageId,
                    },
                },
            });
            if (raced) return { message: raced, alreadyAccepted: true };
        }
        throw error;
    }

    const host =
        connection.channel === "instagram"
            ? "graph.instagram.com"
            : "graph.facebook.com";
    const apiUrl = `${metaGraphApiBase(host, getMetaGraphApiVersion())}/${connection.platformAccountId}/messages`;
    let response: Response;
    try {
        response = await (input.fetcher ?? fetch)(apiUrl, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${decrypt(connection.encryptedAccessToken)}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                recipient: { id: recipientExternalId },
                message: input.media
                    ? buildMetaMediaMessage(input.media.kind, mediaUrl!, text || undefined)
                    : { text },
            }),
            signal: AbortSignal.timeout(15_000),
            cache: "no-store",
        });
    } catch {
        // Delivery is ambiguous after a network timeout; leave the durable row in
        // `sending` so a repeated request with the same idempotency key cannot send twice.
        return {
            message: pending,
            alreadyAccepted: false,
            deliveryPending: true,
        };
    }

    const body = (await response.json().catch(() => null)) as {
        message_id?: unknown;
        error?: { code?: unknown };
    } | null;
    if (!response.ok) {
        await prisma.wacrmMessages.update({
            where: { id: pending.id },
            data: { status: "failed" },
        });
        if (isMetaAccessTokenRejected(body)) {
            // Stop later sends immediately and show admins that reconnection
            // is required. A rejection response is definitive, so the pending
            // outbound message is already marked failed above.
            try {
                await prisma.wacrmChannelConnection.updateMany({
                    where: {
                        id: connection.id,
                        accountId: input.accountId,
                        status: "connected",
                    },
                    data: { status: "reauth_required", lastHealthCheckAt: new Date() },
                });
            } catch (error) {
                console.error(
                    "[meta-send] Could not update the revoked connection state.",
                    error instanceof Error ? error.name : "unknown",
                );
            }
            throw new MetaTextSendError(
                "Meta rejected the channel access token. Reconnect this account before sending again.",
                409,
            );
        }
        throw new MetaTextSendError(
            "Meta rejected this message. Check messaging permissions and customer eligibility.",
            502,
        );
    }
    if (typeof body?.message_id !== "string" || !body.message_id) {
        return {
            message: pending,
            alreadyAccepted: false,
            deliveryPending: true,
        };
    }

    const sentAt = new Date();
    const message = await prisma.$transaction(async (tx) => {
        await tx.wacrmMessages.updateMany({
            where: { id: pending.id, status: "sending" },
            data: { messageId: body.message_id as string, status: "sent" },
        });
        await tx.wacrmMessages.updateMany({
            where: { id: pending.id, status: { in: ["delivered", "read"] } },
            data: { messageId: body.message_id as string },
        });
        await tx.wacrmConversations.update({
            where: { id: conversation.id },
            data: {
                lastReplyAt: sentAt,
                status: "open",
                closedAt: null,
                updatedAt: sentAt,
            },
        });
        await tx.wacrmConversations.updateMany({
            where: {
                id: conversation.id,
                OR: [
                    { lastMessageAt: null },
                    { lastMessageAt: { lte: sentAt } },
                ],
            },
            data: {
                lastMessageAt: sentAt,
                lastMessageText: text || (input.media ? `Sent ${input.media.kind}` : text),
            },
        });
        return tx.wacrmMessages.findUniqueOrThrow({
            where: { id: pending.id },
        });
    });
    return { message, alreadyAccepted: false, deliveryPending: false };
}
