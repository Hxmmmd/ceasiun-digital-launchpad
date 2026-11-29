"use client";

import { useEffect, useState } from "react";
import { getEnglish } from "@wacrm/lib/i18n/translate";

type TimelineRow = { day: string; status: string; count: number };
type TimelineResponse = {
    days: number;
    events: TimelineRow[];
    recipientCohort: {
        recipientCount: number;
        linkedContactCount: number;
        contactsWithDeals: number;
        deals: { open: number; won: number; lost: number };
        asOf: string;
    };
    error?: string;
};

const statuses = ["sent", "delivered", "read", "replied", "failed"];
const labels: Record<string, string> = {
    sent: "Sent",
    delivered: "Delivered",
    read: "Read",
    replied: "Replied",
    failed: "Failed",
};

export function CampaignTimeline({ broadcastId }: { broadcastId: string }) {
    const t = getEnglish("Broadcasts.detail");
    const [days, setDays] = useState(30);
    const [data, setData] = useState<TimelineResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        fetch(`/crm/api/analytics/broadcasts/${broadcastId}?days=${days}`, {
            signal: controller.signal,
        })
            .then(async (response) => {
                const body = (await response.json()) as TimelineResponse;
                if (!response.ok)
                    throw new Error(
                        body.error ?? "Could not load campaign activity.",
                    );
                setData(body);
            })
            .catch((cause: unknown) => {
                if (cause instanceof Error && cause.name === "AbortError")
                    return;
                setError(
                    cause instanceof Error
                        ? cause.message
                        : "Could not load campaign activity.",
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [broadcastId, days]);

    const grouped = new Map<string, Record<string, number>>();
    for (const row of data?.events ?? []) {
        const day = grouped.get(row.day) ?? {};
        day[row.status] = row.count;
        grouped.set(row.day, day);
    }
    const entries = [...grouped.entries()].sort(([a], [b]) =>
        b.localeCompare(a),
    );

    return (
        <section className="rounded-xl border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
                <div>
                    <h2 className="text-sm font-medium text-foreground">
                        Campaign activity
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Status events by day, including failed attempts and
                        retries.
                    </p>
                </div>
                <select
                    aria-label="Campaign activity date range"
                    className="rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground"
                    value={days}
                    onChange={(event) => setDays(Number(event.target.value))}
                >
                    {[7, 30, 90].map((range) => (
                        <option
                            key={range}
                            value={range}
                        >{`Last ${range} days`}</option>
                    ))}
                </select>
            </div>
            <div className="p-4">
                {loading ? (
                    <p className="text-sm text-muted-foreground">
                        Loading activity…
                    </p>
                ) : error ? (
                    <p role="alert" className="text-sm text-red-400">
                        {error}
                    </p>
                ) : entries.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No campaign status events in this date range.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left text-sm">
                            <thead>
                                <tr className="text-xs text-muted-foreground">
                                    <th className="pb-2 pr-4 font-medium">
                                        Date (UTC)
                                    </th>
                                    {statuses.map((status) => (
                                        <th
                                            key={status}
                                            className="pb-2 px-2 font-medium"
                                        >
                                            {labels[status]}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {entries.map(([day, counts]) => (
                                    <tr
                                        key={day}
                                        className="border-t border-border"
                                    >
                                        <th className="py-2 pr-4 font-normal text-foreground">
                                            {day}
                                        </th>
                                        {statuses.map((status) => (
                                            <td
                                                key={status}
                                                className="px-2 py-2 text-muted-foreground"
                                            >
                                                {counts[status] ?? 0}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                    Older records include only timestamps already saved; full
                    retry history starts when event tracking is enabled.
                </p>
            </div>
            {data?.recipientCohort && (
                <div className="border-t border-border p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                            <h3 className="text-sm font-medium text-foreground">
                                {t("cohortTitle")}
                            </h3>
                            <p className="mt-1 max-w-3xl text-xs text-muted-foreground">
                                {t("cohortDescription")}
                            </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                            {t("cohortAsOf", {
                                date: new Date(data.recipientCohort.asOf),
                            })}
                        </span>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        <CohortMetric
                            label={t("cohortLinkedContacts")}
                            value={`${data.recipientCohort.linkedContactCount} / ${data.recipientCohort.recipientCount}`}
                        />
                        <CohortMetric
                            label={t("cohortWithDeals")}
                            value={data.recipientCohort.contactsWithDeals}
                        />
                        <CohortMetric
                            label={t("cohortOpenDeals")}
                            value={data.recipientCohort.deals.open}
                        />
                        <CohortMetric
                            label={t("cohortWonDeals")}
                            value={data.recipientCohort.deals.won}
                        />
                        <CohortMetric
                            label={t("cohortLostDeals")}
                            value={data.recipientCohort.deals.lost}
                        />
                    </div>
                </div>
            )}
        </section>
    );
}

function CohortMetric({
    label,
    value,
}: {
    label: string;
    value: number | string;
}) {
    return (
        <div className="rounded-lg border border-border bg-background/50 p-3">
            <p className="text-xl font-semibold tabular-nums text-foreground">
                {value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
        </div>
    );
}
