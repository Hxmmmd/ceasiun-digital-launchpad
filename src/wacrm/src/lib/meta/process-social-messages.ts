import { createHash } from "node:crypto";
import { decrypt } from "@wacrm/lib/whatsapp/encryption";
import {
    normalizeSocialAdReferral,
    normalizeSocialMessageEvent,
} from "@wacrm/lib/meta/social-message";
import { runAutomationsForTrigger } from "@wacrm/lib/automations/engine";
import type { AutomationTriggerType } from "@wacrm/types";
import { downloadSocialAttachment } from "@wacrm/lib/meta/social-media";
import { normalizeMetaConversationControl } from "@wacrm/lib/meta/conversation-routing";
import type { SocialMetaChannel } from "@wacrm/lib/meta/oauth-config";
import { prisma } from "@/lib/prisma";
import {
    storeWacrmObject,
    WACRM_STORAGE_MAX_BYTES,
} from "@/lib/wacrm-prisma-storage.server";
import { Prisma } from "../../../../../generated/prisma/client";

const MAX_ATTEMPTS = 8;
const STALE_PROCESSING_MS = 5 * 60 * 1000;
const RETRY_BASE_MS = 30 * 1000;
const RETRY_MAX_MS = 6 * 60 * 60 * 1000;

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function stringValue(value: unknown): string | null {
    return typeof value === "string" && value.trim() ? value.trim() : null;
}

function receiptTimestamp(value: unknown): Date | null {
    const numeric =
        typeof value === "number"
            ? value
            : typeof value === "string"
              ? Number(value)
              : NaN;
    if (!Number.isFinite(numeric) || numeric <= 0) return null;
    const date = new Date(numeric < 10_000_000_000 ? numeric * 1000 : numeric);
    return Number.isNaN(date.getTime()) ? null : date;
}

const AD_STARTED_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

async function applyAdReferralToConversation(
    tx: Prisma.TransactionClient,
    referral: { id: string; adId: string; occurredAt: Date },
    accountId: string,
    conversationId: string,
    now: Date,
) {
    const age = now.getTime() - referral.occurredAt.getTime();
    if (age < 0 || age >= AD_STARTED_WINDOW_MS) return;
    await tx.wacrmConversations.updateMany({
        where: {
            id: conversationId,
            accountId,
            OR: [
                { metaAdMessagingWindowStartedAt: null },
                { metaAdMessagingWindowStartedAt: { lte: referral.occurredAt } },
            ],
        },
        data: {
            metaAdMessagingWindowStartedAt: referral.occurredAt,
            metaAdId: referral.adId,
        },
    });
    await tx.wacrmSocialAdReferral.updateMany({
        where: {
            id: referral.id,
            OR: [{ conversationId: null }, { conversationId }],
        },
        data: { conversationId },
    });
}

async function processSocialAdReferralEvent(
    payload: unknown,
    eventKey: string,
    connection: { id: string; accountId: string; channel: string; platformAccountId: string },
    now: Date,
) {
    const referral = normalizeSocialAdReferral(payload, connection.platformAccountId);
    if (!referral || connection.channel === "whatsapp") return;
    const age = now.getTime() - referral.occurredAt.getTime();
    if (age < 0 || age >= AD_STARTED_WINDOW_MS) return;

    await prisma.$transaction(async (tx) => {
        const storedReferral = await tx.wacrmSocialAdReferral.upsert({
            where: { eventKey },
            create: {
                eventKey,
                accountId: connection.accountId,
                channelConnectionId: connection.id,
                customerExternalId: referral.customerExternalId,
                adId: referral.adId,
                occurredAt: referral.occurredAt,
            },
            update: {},
            select: { id: true, adId: true, occurredAt: true },
        });
        const identity = await tx.wacrmContactIdentity.findUnique({
            where: {
                accountId_channel_channelConnectionId_externalId: {
                    accountId: connection.accountId,
                    channel: connection.channel,
                    channelConnectionId: connection.id,
                    externalId: referral.customerExternalId,
                },
            },
            select: { contactId: true },
        });
        if (!identity) return;
        const conversation = await tx.wacrmConversations.findFirst({
            where: {
                accountId: connection.accountId,
                channel: connection.channel,
                channelConnectionId: connection.id,
                contactId: identity.contactId,
                messages: {
                    some: { senderType: "customer", senderId: referral.customerExternalId },
                },
            },
            orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
            select: { id: true },
        });
        if (conversation) {
            await applyAdReferralToConversation(
                tx,
                storedReferral,
                connection.accountId,
                conversation.id,
                now,
            );
        }
    });
}

async function processOutboundReceipt(
    payload: unknown,
    eventType: string,
    connection: {
        id: string;
        accountId: string;
        channel: string;
        platformAccountId: string;
    },
    now: Date,
) {
    const eventPayload =
        eventType.startsWith("change.") &&
        isRecord(payload) &&
        isRecord(payload.value)
            ? payload.value
            : payload;
    if (
        !isRecord(eventPayload) ||
        !isRecord(eventPayload.sender) ||
        !isRecord(eventPayload.recipient)
    )
        return;
    const isReadReceipt = [
        "messaging.read",
        "change.message_reads",
        "change.messaging_seen",
    ].includes(eventType);
    // Delivery receipts and echoes flow from the business account to the customer.
    // Read receipts flow in the opposite direction: the customer read the business message.
    if (isReadReceipt) {
        if (
            stringValue(eventPayload.recipient.id) !==
            connection.platformAccountId
        )
            return;
    } else if (
        stringValue(eventPayload.sender.id) !== connection.platformAccountId
    )
        return;
    const customerExternalId = stringValue(
        isReadReceipt ? eventPayload.sender.id : eventPayload.recipient.id,
    );
    if (!customerExternalId) return;
    const identity = await prisma.wacrmContactIdentity.findUnique({
        where: {
            accountId_channel_channelConnectionId_externalId: {
                accountId: connection.accountId,
                channel: connection.channel,
                channelConnectionId: connection.id,
                externalId: customerExternalId,
            },
        },
        select: { contactId: true },
    });
    if (!identity) return;
    const conversation = await prisma.wacrmConversations.findFirst({
        where: {
            accountId: connection.accountId,
            channel: connection.channel,
            channelConnectionId: connection.id,
            contactId: identity.contactId,
        },
        orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
        select: { id: true },
    });
    if (!conversation) return;

    const read = isRecord(eventPayload.read) ? eventPayload.read : null;
    const delivery = isRecord(eventPayload.delivery)
        ? eventPayload.delivery
        : null;
    const message = isRecord(eventPayload.message)
        ? eventPayload.message
        : null;
    const mids =
        delivery && Array.isArray(delivery.mids)
            ? delivery.mids.filter(
                  (mid): mid is string =>
                      typeof mid === "string" && Boolean(mid.trim()),
              )
            : [];
    const directMid = stringValue(read?.mid);
    const readAt =
        receiptTimestamp(read?.watermark) ??
        receiptTimestamp(eventPayload.timestamp) ??
        now;

    if (
        eventType === "messaging.delivery" ||
        eventType === "change.message_deliveries"
    ) {
        if (mids.length) {
            await prisma.wacrmMessages.updateMany({
                where: {
                    conversationId: conversation.id,
                    messageId: { in: mids },
                    senderType: "agent",
                    status: { in: ["sending", "sent"] },
                },
                data: { status: "delivered" },
            });
        }
        return;
    }
    if (isReadReceipt) {
        if (directMid) {
            await prisma.wacrmMessages.updateMany({
                where: {
                    conversationId: conversation.id,
                    messageId: directMid,
                    senderType: "agent",
                    status: { in: ["sending", "sent", "delivered"] },
                },
                data: { status: "read" },
            });
        } else {
            await prisma.wacrmMessages.updateMany({
                where: {
                    conversationId: conversation.id,
                    senderType: "agent",
                    status: { in: ["sending", "sent", "delivered"] },
                    createdAt: { lte: readAt },
                },
                data: { status: "read" },
            });
        }
        return;
    }

    // Echoes confirm accepted sends. Match by provider ID first; for an ambiguous
    // HTTP timeout, attach the echo only when exactly one recent pending row has
    // the same customer and exact text.
    if (
        eventType === "messaging.message" &&
        (message?.is_echo === true || message?.is_self === true)
    ) {
        const externalMessageId = stringValue(message.mid);
        if (!externalMessageId) return;
        const exact = await prisma.wacrmMessages.findFirst({
            where: {
                conversationId: conversation.id,
                messageId: externalMessageId,
                senderType: "agent",
            },
            select: { id: true },
        });
        if (exact) {
            await prisma.wacrmMessages.updateMany({
                where: { id: exact.id, status: { in: ["sending", "sent"] } },
                data: { status: "sent" },
            });
            return;
        }
        const text = stringValue(message.text);
        if (!text) return;
        const candidates = await prisma.wacrmMessages.findMany({
            where: {
                conversationId: conversation.id,
                senderType: "agent",
                status: "sending",
                messageId: { startsWith: "pending:" },
                contentText: text,
                createdAt: { gte: new Date(now.getTime() - 5 * 60 * 1000) },
            },
            select: { id: true },
            take: 2,
        });
        if (candidates.length === 1) {
            await prisma.wacrmMessages.updateMany({
                where: {
                    id: candidates[0].id,
                    status: "sending",
                    messageId: { startsWith: "pending:" },
                },
                data: { messageId: externalMessageId, status: "sent" },
            });
        }
    }
}

async function processConversationControl(
    payload: unknown,
    eventType: string,
    connection: { id: string; accountId: string; channel: string; platformAccountId: string },
) {
    const configuredAppId = connection.channel === "instagram"
        ? process.env.META_INSTAGRAM_APP_ID?.trim() || process.env.META_APP_ID?.trim() || null
        : process.env.META_APP_ID?.trim() || null;
    const update = normalizeMetaConversationControl({
        eventType,
        payload,
        platformAccountId: connection.platformAccountId,
        currentAppId: configuredAppId,
    });
    if (!update) return;
    const identity = await prisma.wacrmContactIdentity.findUnique({
        where: {
            accountId_channel_channelConnectionId_externalId: {
                accountId: connection.accountId,
                channel: connection.channel,
                channelConnectionId: connection.id,
                externalId: update.customerExternalId,
            },
        },
        select: { contactId: true },
    });
    if (!identity) return;
    const conversation = await prisma.wacrmConversations.findFirst({
        where: {
            accountId: connection.accountId,
            channel: connection.channel,
            channelConnectionId: connection.id,
            contactId: identity.contactId,
        },
        orderBy: [{ lastMessageAt: "desc" }, { createdAt: "desc" }],
        select: { id: true },
    });
    if (!conversation) return;
    await prisma.wacrmConversations.updateMany({
        where: { id: conversation.id, accountId: connection.accountId },
        data: {
            metaThreadControlStatus: update.status,
            metaThreadOwnerAppId: update.ownerAppId,
        },
    });
}

export async function processSocialMessageWebhookEvent(
    eventId: string,
    now = new Date(),
) {
    const claim = await prisma.wacrmMetaWebhookEvent.updateMany({
        where: { id: eventId, status: "pending", nextAttemptAt: { lte: now } },
        data: {
            status: "processing",
            processingStartedAt: now,
            attempts: { increment: 1 },
        },
    });
    if (claim.count !== 1)
        return { claimed: false, processed: false, unsupported: false };

    const event = await prisma.wacrmMetaWebhookEvent.findUnique({
        where: { id: eventId },
        select: {
            id: true,
            eventKey: true,
            eventType: true,
            encryptedPayload: true,
            attempts: true,
            manualRetryBaseline: true,
            connection: {
                select: {
                    id: true,
                    accountId: true,
                    channel: true,
                    platformAccountId: true,
                    encryptedAccessToken: true,
                    status: true,
                    accounts: { select: { ownerUserId: true } },
                },
            },
        },
    });
    if (!event) return { claimed: true, processed: false, unsupported: false };
    if (event.connection.status === "disconnected") {
        await prisma.wacrmMetaWebhookEvent.update({
            where: { id: eventId },
            data: {
                status: "failed",
                processingStartedAt: null,
                lastError: "The channel was disconnected before this event was processed.",
            },
        });
        return { claimed: true, processed: false, unsupported: false };
    }
    if (
        event.connection.channel !== "instagram" &&
        event.connection.channel !== "messenger"
    ) {
        await prisma.wacrmMetaWebhookEvent.update({
            where: { id: eventId },
            data: {
                status: "failed",
                processingStartedAt: null,
                lastError: "Webhook connection is unavailable.",
            },
        });
        return { claimed: true, processed: false, unsupported: false };
    }

    try {
        const payload = JSON.parse(decrypt(event.encryptedPayload)) as unknown;
        if (event.eventType === "messaging.referral" || event.eventType === "change.messaging_referral") {
            await processSocialAdReferralEvent(
                payload,
                event.eventKey,
                event.connection,
                now,
            );
        } else if (
            event.eventType === "messaging.handover" ||
            event.eventType === "change.messaging_handover" ||
            (isRecord(payload) && isRecord(payload.message) &&
                typeof payload.message.admin_text === "string")
        ) {
            await processConversationControl(payload, event.eventType, event.connection);
        } else if (
            [
                "messaging.delivery",
                "messaging.read",
                "change.message_deliveries",
                "change.message_reads",
                "change.messaging_seen",
            ].includes(event.eventType)
        ) {
            await processOutboundReceipt(
                payload,
                event.eventType,
                event.connection,
                now,
            );
        } else if (
            event.eventType === "messaging.message" &&
            isRecord(payload) &&
            isRecord(payload.message) &&
            (payload.message.is_echo === true ||
                payload.message.is_self === true)
        ) {
            await processOutboundReceipt(
                payload,
                event.eventType,
                event.connection,
                now,
            );
        } else {
            const normalized = normalizeSocialMessageEvent(
                event.connection.channel as SocialMetaChannel,
                event.eventType,
                payload,
                event.eventKey,
                event.connection.platformAccountId,
            );

            if (normalized.kind === "unsupported_attachment") {
                await prisma.wacrmMetaWebhookEvent.update({
                    where: { id: eventId },
                    data: {
                        status: "failed",
                        processingStartedAt: null,
                        lastError:
                            "The attached media was not stored because social media archiving is not available yet.",
                    },
                });
                return { claimed: true, processed: false, unsupported: true };
            }

            if (normalized.kind === "message") {
                const message = normalized.message;
                const archivedAttachments: Array<{
                    contentType: "image" | "video" | "audio" | "document";
                    mediaUrl: string | null;
                    mediaType: string | null;
                    fileName: string | null;
                }> = [];
                let remainingMediaBytes = WACRM_STORAGE_MAX_BYTES;
                let accessToken: string | null = null;
                for (const [
                    index,
                    attachment,
                ] of message.attachments.entries()) {
                    if (!attachment.url) {
                        archivedAttachments.push({
                            contentType: attachment.contentType,
                            mediaUrl: null,
                            mediaType: null,
                            fileName: attachment.fileName,
                        });
                        continue;
                    }
                    accessToken ??= decrypt(
                        event.connection.encryptedAccessToken,
                    );
                    const media = await downloadSocialAttachment({
                        url: attachment.url,
                        accessToken,
                        declaredMimeType: attachment.mimeType,
                        declaredFileSize: attachment.fileSize,
                        maxBytes: remainingMediaBytes,
                    });
                    if (!media || media.data.byteLength > remainingMediaBytes) {
                        archivedAttachments.push({
                            contentType: attachment.contentType,
                            mediaUrl: null,
                            mediaType: null,
                            fileName: attachment.fileName,
                        });
                        continue;
                    }
                    remainingMediaBytes -= media.data.byteLength;
                    const messageHash = createHash("sha256")
                        .update(message.externalMessageId)
                        .digest("hex");
                    const path = `account-${event.connection.accountId}/social-inbound/${message.channel}/${messageHash}-${index}.${media.extension}`;
                    await storeWacrmObject(
                        {
                            teamUserId: "",
                            teamRole: "Meta webhook",
                            accountId: "",
                            accountRole: "owner",
                            system: true,
                        },
                        {
                            bucket: "chat-media",
                            path,
                            data: media.data,
                            contentType: media.contentType,
                            upsert: true,
                        },
                    );
                    archivedAttachments.push({
                        contentType: media.contentTypeKind,
                        mediaUrl: `/crm/api/prisma-storage?bucket=chat-media&path=${encodeURIComponent(path)}`,
                        mediaType: media.contentType,
                        fileName: attachment.fileName,
                    });
                }
                const currentInboundMessageIds = archivedAttachments.length
                    ? archivedAttachments.map((_, index) => index === 0
                        ? message.externalMessageId
                        : `${message.externalMessageId}:attachment:${index}`)
                    : [message.externalMessageId];
                const automationDispatch = await prisma.$transaction(async (tx) => {
                    const identityWhere = {
                        accountId_channel_channelConnectionId_externalId: {
                            accountId: event.connection.accountId,
                            channel: message.channel,
                            channelConnectionId: event.connection.id,
                            externalId: message.senderExternalId,
                        },
                    };
                    let identity = await tx.wacrmContactIdentity.findUnique({
                        where: identityWhere,
                        select: {
                            id: true,
                            contactId: true,
                            contacts: { select: { name: true } },
                        },
                    });
                    const incomingDisplayName =
                        message.senderName ?? message.senderUsername;
                    if (!identity) {
                        const label = incomingDisplayName
                            ? (message.senderName ??
                              `@${message.senderUsername}`)
                            : `${message.channel === "instagram" ? "Instagram" : "Messenger"} user`;
                        const contact = await tx.wacrmContacts.create({
                            data: {
                                accountId: event.connection.accountId,
                                userId: event.connection.accounts.ownerUserId,
                                phone: "",
                                phoneNormalized: null,
                                name: label,
                            },
                            select: { id: true, name: true },
                        });
                        identity = await tx.wacrmContactIdentity.create({
                            data: {
                                accountId: event.connection.accountId,
                                channelConnectionId: event.connection.id,
                                contactId: contact.id,
                                channel: message.channel,
                                externalId: message.senderExternalId,
                                username: message.senderUsername,
                                displayName: incomingDisplayName,
                            },
                            select: {
                                id: true,
                                contactId: true,
                                contacts: { select: { name: true } },
                            },
                        });
                    } else {
                        await tx.wacrmContactIdentity.update({
                            where: { id: identity.id },
                            data: {
                                username: message.senderUsername ?? undefined,
                                displayName: incomingDisplayName ?? undefined,
                            },
                        });
                        if (
                            incomingDisplayName &&
                            (!identity.contacts.name ||
                                identity.contacts.name === "Instagram user" ||
                                identity.contacts.name === "Messenger user")
                        ) {
                            await tx.wacrmContacts.update({
                                where: { id: identity.contactId },
                                data: {
                                    name:
                                        message.senderName ??
                                        `@${message.senderUsername}`,
                                },
                            });
                        }
                    }

                    let conversation = await tx.wacrmConversations.findFirst({
                        where: {
                            accountId: event.connection.accountId,
                            channel: message.channel,
                            contactId: identity.contactId,
                            channelConnectionId: event.connection.id,
                            messages: {
                                some: {
                                    senderType: "customer",
                                    senderId: message.senderExternalId,
                                },
                            },
                        },
                        orderBy: [
                            { lastMessageAt: "desc" },
                            { createdAt: "desc" },
                        ],
                        select: { id: true, firstInboundAt: true },
                    });
                    if (!conversation) {
                        conversation = await tx.wacrmConversations.create({
                            data: {
                                accountId: event.connection.accountId,
                                userId: event.connection.accounts.ownerUserId,
                                contactId: identity.contactId,
                                channel: message.channel,
                                channelConnectionId: event.connection.id,
                                status: "open",
                                unreadCount: 0,
                            },
                            select: { id: true, firstInboundAt: true },
                        });
                    }

                    let adReferral: { id: string; adId: string; occurredAt: Date } | null = null;
                    if (message.adReferral) {
                        adReferral = await tx.wacrmSocialAdReferral.upsert({
                            where: { eventKey: event.eventKey },
                            create: {
                                eventKey: event.eventKey,
                                accountId: event.connection.accountId,
                                channelConnectionId: event.connection.id,
                                customerExternalId: message.adReferral.customerExternalId,
                                adId: message.adReferral.adId,
                                occurredAt: message.adReferral.occurredAt,
                            },
                            update: {},
                            select: { id: true, adId: true, occurredAt: true },
                        });
                    } else {
                        adReferral = await tx.wacrmSocialAdReferral.findFirst({
                            where: {
                                accountId: event.connection.accountId,
                                channelConnectionId: event.connection.id,
                                customerExternalId: message.senderExternalId,
                                conversationId: null,
                                occurredAt: {
                                    lte: message.timestamp,
                                    gte: new Date(message.timestamp.getTime() - AD_STARTED_WINDOW_MS),
                                },
                            },
                            orderBy: { occurredAt: "desc" },
                            select: { id: true, adId: true, occurredAt: true },
                        });
                    }
                    if (adReferral) {
                        await applyAdReferralToConversation(
                            tx,
                            adReferral,
                            event.connection.accountId,
                            conversation.id,
                            now,
                        );
                    }

                    const prior = await tx.wacrmMessages.findUnique({
                        where: {
                            conversationId_messageId: {
                                conversationId: conversation.id,
                                messageId: message.externalMessageId,
                            },
                        },
                        select: { id: true },
                    });
                    if (prior) {
                        // A provider can emit the same message through distinct
                        // event receipts. Only a retry of this claimed receipt
                        // needs to recover a missed automation dispatch.
                        if (event.attempts <= 1) return null;
                        const earlierInbound = await tx.wacrmConversations.findFirst({
                            where: {
                                accountId: event.connection.accountId,
                                contactId: identity.contactId,
                                messages: {
                                    some: {
                                        senderType: "customer",
                                        messageId: { notIn: currentInboundMessageIds },
                                    },
                                },
                            },
                            select: { id: true },
                        });
                        return {
                            contactId: identity.contactId,
                            conversationId: conversation.id,
                            isFirstInbound: !earlierInbound,
                        };
                    }

                    const earlierInbound = await tx.wacrmConversations.findFirst({
                        where: {
                            accountId: event.connection.accountId,
                            contactId: identity.contactId,
                            messages: {
                                some: {
                                    senderType: "customer",
                                    messageId: { notIn: currentInboundMessageIds },
                                },
                            },
                        },
                        select: { id: true },
                    });

                    const replyTo = message.replyToExternalMessageId
                        ? await tx.wacrmMessages.findUnique({
                              where: {
                                  conversationId_messageId: {
                                      conversationId: conversation.id,
                                      messageId:
                                          message.replyToExternalMessageId,
                                  },
                              },
                              select: { id: true },
                          })
                        : null;
                    const messageRows = archivedAttachments.length
                        ? archivedAttachments.map((attachment, index) => ({
                              conversationId: conversation.id,
                              senderType: "customer",
                              senderId: message.senderExternalId,
                              contentType: attachment.contentType,
                              contentText:
                                  index === 0
                                      ? message.contentText ||
                                        attachment.fileName ||
                                        null
                                      : attachment.fileName || null,
                              mediaUrl: attachment.mediaUrl,
                              mediaType: attachment.mediaType,
                              messageId:
                                  index === 0
                                      ? message.externalMessageId
                                      : `${message.externalMessageId}:attachment:${index}`,
                              status: "delivered",
                              createdAt: message.timestamp,
                              replyToMessageId: replyTo?.id ?? null,
                              interactiveReplyId: message.interactiveReplyId,
                              interactivePayload: message.interactivePayload
                                  ? (JSON.parse(
                                        JSON.stringify(
                                            message.interactivePayload,
                                        ),
                                    ) as Prisma.InputJsonValue)
                                  : undefined,
                          }))
                        : [
                              {
                                  conversationId: conversation.id,
                                  senderType: "customer",
                                  senderId: message.senderExternalId,
                                  contentType: message.contentType,
                                  contentText: message.contentText,
                                  messageId: message.externalMessageId,
                                  status: "delivered",
                                  createdAt: message.timestamp,
                                  replyToMessageId: replyTo?.id ?? null,
                                  interactiveReplyId:
                                      message.interactiveReplyId,
                                  interactivePayload: message.interactivePayload
                                      ? (JSON.parse(
                                            JSON.stringify(
                                                message.interactivePayload,
                                            ),
                                        ) as Prisma.InputJsonValue)
                                      : undefined,
                              },
                          ];
                    const inserted = await tx.wacrmMessages.createMany({
                        data: messageRows,
                        skipDuplicates: true,
                    });
                    if (inserted.count === 0) return null;

                    await tx.wacrmConversations.update({
                        where: { id: conversation.id },
                        data: {
                            unreadCount: { increment: 1 },
                            status: "open",
                            closedAt: null,
                            updatedAt: now,
                        },
                    });
                    await tx.wacrmConversations.updateMany({
                        where: {
                            id: conversation.id,
                            OR: [
                                { lastMessageAt: null },
                                { lastMessageAt: { lte: message.timestamp } },
                            ],
                        },
                        data: {
                            lastMessageAt: message.timestamp,
                            lastMessageText:
                                message.contentText ||
                                (message.attachments.length > 0
                                    ? "Attachment"
                                    : ""),
                        },
                    });
                    await tx.wacrmConversations.updateMany({
                        where: { id: conversation.id, firstInboundAt: null },
                        data: { firstInboundAt: message.timestamp },
                    });
                    await tx.wacrmConversations.updateMany({
                        where: {
                            id: conversation.id,
                            OR: [
                                { lastInboundAt: null },
                                { lastInboundAt: { lte: message.timestamp } },
                            ],
                        },
                        data: { lastInboundAt: message.timestamp },
                    });
                    return {
                        contactId: identity.contactId,
                        conversationId: conversation.id,
                        isFirstInbound: !earlierInbound,
                    };
                });

                // Dispatch only after the contact, conversation, and message are
                // durable. A retry after message persistence re-enters through the
                // `prior` branch above; the engine's stable event key then prevents
                // the same automation run from executing twice.
                if (automationDispatch) {
                    const dispatchKey = createHash("sha256")
                        .update(`${event.connection.accountId}:${message.channel}:${event.connection.id}:${message.externalMessageId}`)
                        .digest("hex");
                    const context = {
                        channel: message.channel,
                        dispatch_key: dispatchKey,
                        occurred_at: message.timestamp.toISOString(),
                        conversation_id: automationDispatch.conversationId,
                        message_text: message.contentText,
                        interactive_reply_id: message.interactiveReplyId ?? undefined,
                    } as const;
                    const triggerTypes: AutomationTriggerType[] = [
                        ...(automationDispatch.isFirstInbound ? ["first_inbound_message" as const] : []),
                        "new_message_received",
                        "keyword_match",
                        ...(message.interactiveReplyId ? ["interactive_reply" as const] : []),
                    ];
                    for (const triggerType of triggerTypes) {
                        await runAutomationsForTrigger({
                            accountId: event.connection.accountId,
                            triggerType,
                            contactId: automationDispatch.contactId,
                            context,
                        });
                    }
                }
            }
        }

        await prisma.wacrmMetaWebhookEvent.update({
            where: { id: eventId },
            data: {
                status: "processed",
                processedAt: now,
                processingStartedAt: null,
                lastError: null,
            },
        });
        return { claimed: true, processed: true, unsupported: false };
    } catch {
        const cycleAttempts = event.attempts - event.manualRetryBaseline;
        const terminal = cycleAttempts >= MAX_ATTEMPTS;
        const retryDelay = Math.min(
            RETRY_BASE_MS * 2 ** Math.max(0, cycleAttempts - 1),
            RETRY_MAX_MS,
        );
        await prisma.wacrmMetaWebhookEvent.update({
            where: { id: eventId },
            data: {
                status: terminal ? "failed" : "pending",
                processingStartedAt: null,
                nextAttemptAt: terminal
                    ? now
                    : new Date(now.getTime() + retryDelay),
                lastError: "Social message event processing failed.",
            },
        });
        console.error(
            "[meta-webhook] A social message event could not be processed.",
        );
        return { claimed: true, processed: false, unsupported: false };
    }
}

export async function drainSocialMessageWebhookEvents(
    limit = 50,
    now = new Date(),
) {
    const staleBefore = new Date(now.getTime() - STALE_PROCESSING_MS);
    await prisma.wacrmMetaWebhookEvent.updateMany({
        where: {
            status: "processing",
            processingStartedAt: { lt: staleBefore },
        },
        data: {
            status: "pending",
            processingStartedAt: null,
            nextAttemptAt: now,
            lastError: "Recovered after an interrupted processing attempt.",
        },
    });
    const due = await prisma.wacrmMetaWebhookEvent.findMany({
        where: {
            status: "pending",
            nextAttemptAt: { lte: now },
            eventType: {
                in: [
                    "messaging.message",
                    "messaging.postback",
                    "messaging.delivery",
                    "messaging.read",
                    "messaging.handover",
                    "change.messaging_handover",
                    "change.message_deliveries",
                    "change.message_reads",
                    "change.messaging_seen",
                ],
            },
        },
        orderBy: [{ nextAttemptAt: "asc" }, { receivedAt: "asc" }],
        take: Math.min(Math.max(limit, 1), 100),
        select: { id: true },
    });
    let claimed = 0;
    let processed = 0;
    let unsupported = 0;
    for (const event of due) {
        const result = await processSocialMessageWebhookEvent(event.id, now);
        if (result.claimed) claimed++;
        if (result.processed) processed++;
        if (result.unsupported) unsupported++;
    }
    return { claimed, processed, unsupported };
}
