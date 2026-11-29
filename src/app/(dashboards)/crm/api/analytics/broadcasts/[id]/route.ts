import { Prisma } from "../../../../../../../../generated/prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";
import {
    checkRateLimit,
    rateLimitResponse,
    RATE_LIMITS,
} from "@wacrm/lib/rate-limit";

const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ALLOWED_DAYS = [7, 30, 90] as const;

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { accountId } = await requireRole("agent");
        const { id } = await params;
        if (!UUID.test(id)) {
            return NextResponse.json(
                { error: "Invalid campaign id." },
                { status: 400 },
            );
        }

        const limit = checkRateLimit(
            `broadcast-timeline:${accountId}`,
            RATE_LIMITS.dashboardAnalytics,
        );
        if (!limit.success) return rateLimitResponse(limit);

        const rawDays = new URL(request.url).searchParams.get("days");
        const days = rawDays === null ? 30 : Number(rawDays);
        if (
            !Number.isInteger(days) ||
            !ALLOWED_DAYS.includes(days as (typeof ALLOWED_DAYS)[number])
        ) {
            return NextResponse.json(
                { error: "Choose a 7, 30, or 90 day range." },
                { status: 400 },
            );
        }

        const broadcast = await prisma.wacrmBroadcasts.findFirst({
            where: { id, accountId },
            select: { id: true },
        });
        if (!broadcast) {
            return NextResponse.json(
                { error: "Campaign not found." },
                { status: 404 },
            );
        }

        const periodStart = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        const [rows, cohortRows] = await Promise.all([
            prisma.$queryRaw<
                Array<{
                    day: string;
                    event_type: string;
                    event_count: bigint;
                }>
            >(Prisma.sql`
                SELECT to_char(e.occurred_at AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS day,
                       e.event_type,
                       COUNT(*)::bigint AS event_count
                FROM broadcast_recipient_events e
                WHERE e.account_id = ${accountId}::uuid
                  AND e.broadcast_id = ${id}::uuid
                  AND e.occurred_at >= ${periodStart}
                GROUP BY day, e.event_type
                ORDER BY day ASC, e.event_type ASC
            `),
            prisma.$queryRaw<
                Array<{
                    recipient_count: bigint;
                    linked_contact_count: bigint;
                    contacts_with_deals: bigint;
                    open_deals: bigint;
                    won_deals: bigint;
                    lost_deals: bigint;
                }>
            >(Prisma.sql`
                WITH campaign_contacts AS (
                    SELECT DISTINCT r.contact_id
                    FROM broadcast_recipients r
                    JOIN broadcasts b
                      ON b.id = r.broadcast_id
                     AND b.account_id = ${accountId}::uuid
                    WHERE b.id = ${id}::uuid
                      AND r.contact_id IS NOT NULL
                )
                SELECT
                    (
                        SELECT COUNT(*)::bigint
                        FROM broadcast_recipients r
                        JOIN broadcasts b
                          ON b.id = r.broadcast_id
                         AND b.account_id = ${accountId}::uuid
                        WHERE b.id = ${id}::uuid
                    ) AS recipient_count,
                    COUNT(DISTINCT cc.contact_id)::bigint AS linked_contact_count,
                    COUNT(DISTINCT cc.contact_id) FILTER (WHERE d.id IS NOT NULL)::bigint AS contacts_with_deals,
                    COUNT(DISTINCT d.id) FILTER (WHERE d.status = 'open')::bigint AS open_deals,
                    COUNT(DISTINCT d.id) FILTER (WHERE d.status = 'won')::bigint AS won_deals,
                    COUNT(DISTINCT d.id) FILTER (WHERE d.status = 'lost')::bigint AS lost_deals
                FROM campaign_contacts cc
                LEFT JOIN deals d
                  ON d.account_id = ${accountId}::uuid
                 AND d.contact_id = cc.contact_id
            `),
        ]);
        const cohort = cohortRows[0];

        return NextResponse.json(
            {
                days,
                periodStart: periodStart.toISOString(),
                events: rows.map((row) => ({
                    day: row.day,
                    status: row.event_type,
                    count: Number(row.event_count),
                })),
                recipientCohort: {
                    recipientCount: Number(cohort?.recipient_count ?? 0),
                    linkedContactCount: Number(
                        cohort?.linked_contact_count ?? 0,
                    ),
                    contactsWithDeals: Number(cohort?.contacts_with_deals ?? 0),
                    deals: {
                        open: Number(cohort?.open_deals ?? 0),
                        won: Number(cohort?.won_deals ?? 0),
                        lost: Number(cohort?.lost_deals ?? 0),
                    },
                    asOf: new Date().toISOString(),
                },
                historicalCoverage:
                    "Available from recorded timestamps and campaign status changes since event tracking began.",
            },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        return toErrorResponse(error);
    }
}
