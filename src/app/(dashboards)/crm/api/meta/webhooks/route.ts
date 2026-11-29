import { after, NextResponse } from "next/server";
import { decrypt, encrypt } from "@wacrm/lib/whatsapp/encryption";
import { readCappedBody } from "@wacrm/lib/whatsapp/webhook-body";
import {
    identifyMetaWebhookChannel,
    MetaWebhookPayloadError,
    parseMetaWebhookEvents,
    verifyMetaSocialWebhookSignature,
    verifyMetaSocialWebhookSignatureWithSecrets,
} from "@wacrm/lib/meta/webhook";
import { isMetaWebhookVerifyTokenValid } from "@wacrm/lib/meta/oauth-config";
import { prisma } from "@/lib/prisma";
import { processSocialCommentWebhookEvent } from "@wacrm/lib/meta/process-social-comments";
import { processSocialMessageWebhookEvent } from "@wacrm/lib/meta/process-social-messages";

export const maxDuration = 60;

const PRIVATE_HEADERS = {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
};

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const mode = params.get("hub.mode");
    const challenge = params.get("hub.challenge");
    const verifyToken = params.get("hub.verify_token");
    if (
        mode !== "subscribe" ||
        !challenge ||
        !(await isMetaWebhookVerifyTokenValid(verifyToken))
    ) {
        return NextResponse.json(
            { error: "Webhook verification failed." },
            {
                status: 403,
                headers: PRIVATE_HEADERS,
            },
        );
    }
    return new Response(challenge, {
        status: 200,
        headers: { ...PRIVATE_HEADERS, "Content-Type": "text/plain" },
    });
}

export async function POST(request: Request) {
    const rawBody = await readCappedBody(request);
    if (rawBody === null) {
        return NextResponse.json(
            { error: "Webhook payload is too large." },
            {
                status: 413,
                headers: PRIVATE_HEADERS,
            },
        );
    }

    let channel: ReturnType<typeof identifyMetaWebhookChannel>;
    try {
        channel = identifyMetaWebhookChannel(rawBody);
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof MetaWebhookPayloadError
                        ? error.message
                        : "Invalid webhook payload.",
            },
            {
                status: 400,
                headers: PRIVATE_HEADERS,
            },
        );
    }
    let events;
    try {
        events = parseMetaWebhookEvents(rawBody);
    } catch (error) {
        return NextResponse.json(
            {
                error:
                    error instanceof MetaWebhookPayloadError
                        ? error.message
                        : "Invalid webhook payload.",
            },
            {
                status: 400,
                headers: PRIVATE_HEADERS,
            },
        );
    }

    if (events.length === 0) {
        return NextResponse.json(
            { status: "received", queued: 0 },
            { status: 200, headers: PRIVATE_HEADERS },
        );
    }

    const signature = request.headers.get("x-hub-signature-256");
    let verifiedSignature = verifyMetaSocialWebhookSignature(rawBody, signature, channel);
    if (!verifiedSignature) {
        try {
            const platformAccountIds = [...new Set(events.map((event) => event.platformAccountId))];
            const connections = await prisma.wacrmChannelConnection.findMany({
                where: {
                    channel,
                    platformAccountId: { in: platformAccountIds },
                    status: { in: ["connected", "reauth_required"] },
                },
                select: { accountId: true },
            });
            const accountIds = [...new Set(connections.map((connection) => connection.accountId))];
            const configurations = accountIds.length
                ? await prisma.wacrmMetaAppConfig.findMany({
                    where: { accountId: { in: accountIds } },
                    select: { appSecretEncrypted: true, instagramAppSecretEncrypted: true },
                })
                : [];
            const secrets: string[] = [];
            for (const config of configurations) {
                const encrypted = channel === "instagram"
                    ? config.instagramAppSecretEncrypted ?? config.appSecretEncrypted
                    : config.appSecretEncrypted;
                if (!encrypted) continue;
                try {
                    secrets.push(decrypt(encrypted));
                } catch {
                    // A key mismatch fails closed for this account's signature.
                }
            }
            verifiedSignature = verifyMetaSocialWebhookSignatureWithSecrets(rawBody, signature, secrets);
        } catch {
            verifiedSignature = false;
        }
    }
    if (!verifiedSignature) {
        return NextResponse.json(
            { error: "Invalid webhook signature." },
            { status: 401, headers: PRIVATE_HEADERS },
        );
    }

    try {
        const entriesByConnection = new Map<string, typeof events>();
        const connectionByPlatformId = new Map<
            string,
            { id: string; platformAccountId: string } | null
        >();
        let ambiguousAccount = false;
        for (const event of events) {
            const platformKey = `${event.channel}:${event.platformAccountId}`;
            if (!connectionByPlatformId.has(platformKey)) {
                const matches = await prisma.wacrmChannelConnection.findMany({
                    where: {
                        channel: event.channel,
                        platformAccountId: event.platformAccountId,
                        status: { in: ["connected", "reauth_required"] },
                    },
                    select: { id: true, platformAccountId: true },
                    take: 2,
                });
                // The same Page/account attached to multiple workspaces is ambiguous;
                // fail closed instead of delivering an event to the wrong tenant.
                if (matches.length > 1) ambiguousAccount = true;
                connectionByPlatformId.set(
                    platformKey,
                    matches.length === 1 ? matches[0] : null,
                );
            }
            const connection = connectionByPlatformId.get(platformKey);
            if (!connection) continue;
            const batch = entriesByConnection.get(connection.id) ?? [];
            batch.push(event);
            entriesByConnection.set(connection.id, batch);
        }

        if (ambiguousAccount) {
            console.error(
                "[meta-webhook] A platform account is connected to multiple workspaces.",
            );
            return NextResponse.json(
                { error: "Webhook account mapping is ambiguous." },
                {
                    status: 503,
                    headers: PRIVATE_HEADERS,
                },
            );
        }

        const commentEventIds: string[] = [];
        const messageEventIds: string[] = [];
        for (const [connectionId, connectionEvents] of entriesByConnection) {
            await prisma.wacrmMetaWebhookEvent.createMany({
                data: connectionEvents.map((event) => ({
                    connectionId,
                    eventKey: event.eventKey,
                    eventType: event.eventType,
                    encryptedPayload: encrypt(JSON.stringify(event.payload)),
                })),
                skipDuplicates: true,
            });
            const pendingComments = await prisma.wacrmMetaWebhookEvent.findMany(
                {
                    where: {
                        connectionId,
                        eventKey: {
                            in: connectionEvents.map((event) => event.eventKey),
                        },
                        eventType: {
                            in: [
                                "change.comments",
                                "change.live_comments",
                                "change.feed",
                                "change.mentions",
                            ],
                        },
                        status: "pending",
                    },
                    orderBy: { receivedAt: "asc" },
                    take: 50,
                    select: { id: true },
                },
            );
            commentEventIds.push(...pendingComments.map((event) => event.id));
            const pendingMessages = await prisma.wacrmMetaWebhookEvent.findMany(
                {
                    where: {
                        connectionId,
                        eventKey: {
                            in: connectionEvents.map((event) => event.eventKey),
                        },
                        eventType: {
                            in: [
                                "messaging.message",
                                "messaging.postback",
                                "messaging.delivery",
                                "messaging.read",
                                "messaging.handover",
                                "change.messaging_handover",
                            ],
                        },
                        status: "pending",
                    },
                    orderBy: { receivedAt: "asc" },
                    take: 50,
                    select: { id: true },
                },
            );
            messageEventIds.push(...pendingMessages.map((event) => event.id));
        }
        const uniqueCommentEventIds = [...new Set(commentEventIds)].slice(
            0,
            50,
        );
        const uniqueMessageEventIds = [...new Set(messageEventIds)].slice(
            0,
            50,
        );
        if (
            uniqueCommentEventIds.length > 0 ||
            uniqueMessageEventIds.length > 0
        ) {
            after(async () => {
                for (const eventId of uniqueCommentEventIds) {
                    await processSocialCommentWebhookEvent(eventId);
                }
                for (const eventId of uniqueMessageEventIds) {
                    await processSocialMessageWebhookEvent(eventId);
                }
            });
        }
        return NextResponse.json(
            { status: "received", queued: events.length },
            { status: 200, headers: PRIVATE_HEADERS },
        );
    } catch {
        // Do not expose provider payloads, connection identifiers, or crypto details.
        console.error("[meta-webhook] Failed to persist a verified delivery.");
        return NextResponse.json(
            { error: "Webhook receipt could not be persisted." },
            {
                status: 503,
                headers: PRIVATE_HEADERS,
            },
        );
    }
}
