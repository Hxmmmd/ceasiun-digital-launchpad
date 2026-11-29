import { timingSafeEqual } from "node:crypto";
import { after, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { supabaseAdmin } from "@wacrm/lib/flows/admin-client";
import {
    deliverBroadcast,
    finalizeBroadcastStatus,
} from "@wacrm/lib/whatsapp/broadcast-core";
import {
    planBroadcastResume,
    releaseBroadcastDelivery,
    RESUME_MAX_PER_REQUEST,
} from "@wacrm/lib/whatsapp/broadcast-resume";
import { DELIVERY_LOCK_STALE_MS } from "@wacrm/lib/whatsapp/broadcast-delivery-lease";

export const maxDuration = 300;

function hasValidCronSecret(request: Request): boolean {
    const expected = process.env.AUTOMATION_CRON_SECRET;
    if (!expected) return false;
    const supplied = Buffer.from(request.headers.get("x-cron-secret") ?? "");
    const expectedBytes = Buffer.from(expected);
    return (
        supplied.length === expectedBytes.length &&
        timingSafeEqual(supplied, expectedBytes)
    );
}

export async function GET(request: Request) {
    const expected = process.env.AUTOMATION_CRON_SECRET;
    if (!expected) {
        return NextResponse.json(
            { error: "cron not configured" },
            { status: 503 },
        );
    }
    if (!hasValidCronSecret(request)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const staleBefore = new Date(now.getTime() - DELIVERY_LOCK_STALE_MS);
    const due = await prisma.wacrmBroadcasts.findMany({
        where: {
            scheduledAt: { lte: now },
            status: { in: ["scheduled", "sending"] },
            OR: [
                { deliveryLockedAt: null },
                { deliveryLockedAt: { lt: staleBefore } },
            ],
        },
        select: { id: true, accountId: true },
        orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
        take: 20,
    });

    let claimed = 0;
    for (const broadcast of due) {
        const claim = await prisma.wacrmBroadcasts.updateMany({
            where: {
                id: broadcast.id,
                accountId: broadcast.accountId,
                scheduledAt: { lte: now },
                status: { in: ["scheduled", "sending"] },
                OR: [
                    { deliveryLockedAt: null },
                    { deliveryLockedAt: { lt: staleBefore } },
                ],
            },
            data: {
                status: "sending",
                deliveryLockedAt: now,
                deliveryLeaseUntil: null,
                updatedAt: now,
            },
        });
        if (claim.count !== 1) continue;

        claimed++;
        const admin = supabaseAdmin();
        after(async () => {
            try {
                const { plan, remaining } = await planBroadcastResume(
                    admin,
                    broadcast.accountId,
                    broadcast.id,
                    "pending",
                );
                await deliverBroadcast(admin, plan);
                // Large campaigns are drained in capped passes. Releasing the
                // lock leaves the remainder eligible for the next cron tick.
                if (remaining > RESUME_MAX_PER_REQUEST) {
                    console.info(
                        "[broadcast-cron] remaining scheduled recipients",
                        {
                            broadcastId: broadcast.id,
                            remaining,
                        },
                    );
                }
            } catch (error) {
                console.error(
                    "[broadcast-cron] scheduled delivery failed:",
                    error,
                );
                await prisma.wacrmBroadcasts.updateMany({
                    where: {
                        id: broadcast.id,
                        accountId: broadcast.accountId,
                        status: "sending",
                    },
                    data: { status: "failed", updatedAt: new Date() },
                });
                await finalizeBroadcastStatus(admin, broadcast.id).catch(
                    () => {},
                );
            } finally {
                await releaseBroadcastDelivery(admin, broadcast.id);
            }
        });
    }

    return NextResponse.json({ claimed, due: due.length });
}
