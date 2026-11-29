"use client";

import { useEffect, useMemo, useState } from "react";

type Insight = {
    dateStart: string;
    currency: string | null;
    marketingMessagesSpend: number | null;
    marketingMessagesDeliveryRate: number | null;
    marketingMessagesReadRate: number | null;
    marketingMessagesLinkButtonClickRate: number | null;
};

type InsightsResponse = {
    status: "available" | "not_configured" | "unavailable";
    days: number;
    campaignId: string;
    campaignName: string | null;
    insights: Insight[];
};

export function MetaCampaignInsights({
    broadcastId,
}: {
    broadcastId: string;
}) {
    const [days, setDays] = useState(30);
    const [data, setData] = useState<InsightsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        fetch(
            `/crm/api/analytics/broadcasts/${broadcastId}/meta?days=${days}`,
            { signal: controller.signal, cache: "no-store" },
        )
            .then(async (response) => {
                const body = (await response.json()) as InsightsResponse & {
                    error?: string;
                };
                if (!response.ok) {
                    throw new Error(body.error ?? "Could not load Meta insights.");
                }
                setData(body);
            })
            .catch((cause: unknown) => {
                if (cause instanceof Error && cause.name === "AbortError") return;
                setError(
                    cause instanceof Error
                        ? cause.message
                        : "Could not load Meta insights.",
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [broadcastId, days]);

    const spend = useMemo(() => {
        const values = data?.insights
            .map((row) => row.marketingMessagesSpend)
            .filter((value): value is number => value !== null) ?? [];
        return values.length
            ? values.reduce((total, value) => total + value, 0)
            : null;
    }, [data]);
    const currency = data?.insights.find((row) => row.currency)?.currency ?? null;
    const money = (value: number | null) => {
        if (value === null) return "—";
        try {
            return currency
                ? new Intl.NumberFormat(undefined, {
                      style: "currency",
                      currency,
                  }).format(value)
                : new Intl.NumberFormat().format(value);
        } catch {
            return `${new Intl.NumberFormat().format(value)} ${currency ?? ""}`.trim();
        }
    };
    const percent = (value: number | null) =>
        value === null ? "—" : `${new Intl.NumberFormat().format(value)}%`;

    return (
        <section className="rounded-xl border border-border bg-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
                <div>
                    <h2 className="text-sm font-medium text-foreground">
                        Meta Ads campaign insights
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Meta-reported figures for the linked campaign; these are
                        separate from this broadcast’s CRM delivery counts.
                    </p>
                </div>
                <select
                    aria-label="Meta campaign insights date range"
                    className="rounded-md border border-border bg-background px-3 py-1.5 text-sm text-foreground"
                    value={days}
                    onChange={(event) => setDays(Number(event.target.value))}
                >
                    {[7, 30, 90].map((range) => (
                        <option key={range} value={range}>{`Last ${range} days`}</option>
                    ))}
                </select>
            </div>
            <div className="p-4">
                {loading ? (
                    <p className="text-sm text-muted-foreground">
                        Loading Meta campaign insights…
                    </p>
                ) : error ? (
                    <p role="alert" className="text-sm text-red-400">
                        {error}
                    </p>
                ) : data?.status === "not_configured" ? (
                    <p className="text-sm text-muted-foreground">
                        Connect WhatsApp, configure the Meta ad account, and grant
                        `ads_read` access to load campaign insights.
                    </p>
                ) : data?.status === "unavailable" ? (
                    <p className="text-sm text-muted-foreground">
                        Meta campaign insights are unavailable right now.
                    </p>
                ) : !data?.insights.length ? (
                    <p className="text-sm text-muted-foreground">
                        Meta returned no campaign insights for the selected date
                        range.
                    </p>
                ) : (
                    <>
                        <div className="mb-4 grid gap-3 sm:grid-cols-2">
                            <Metric label="Meta campaign" value={data.campaignName ?? data.campaignId} />
                            <Metric label={`Meta-reported spend · ${days} days`} value={money(spend)} />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[540px] text-left text-sm">
                                <thead>
                                    <tr className="text-xs text-muted-foreground">
                                        <th className="pb-2 pr-4 font-medium">Date (UTC)</th>
                                        <th className="pb-2 px-2 text-right font-medium">Spend</th>
                                        <th className="pb-2 px-2 text-right font-medium">Delivery</th>
                                        <th className="pb-2 px-2 text-right font-medium">Read</th>
                                        <th className="pb-2 pl-2 text-right font-medium">Link clicks</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...data.insights]
                                        .sort((left, right) => right.dateStart.localeCompare(left.dateStart))
                                        .map((row) => (
                                            <tr key={row.dateStart} className="border-t border-border">
                                                <th className="py-2 pr-4 font-normal text-foreground">{row.dateStart}</th>
                                                <td className="px-2 py-2 text-right text-muted-foreground">{money(row.marketingMessagesSpend)}</td>
                                                <td className="px-2 py-2 text-right text-muted-foreground">{percent(row.marketingMessagesDeliveryRate)}</td>
                                                <td className="px-2 py-2 text-right text-muted-foreground">{percent(row.marketingMessagesReadRate)}</td>
                                                <td className="pl-2 py-2 text-right text-muted-foreground">{percent(row.marketingMessagesLinkButtonClickRate)}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}

function Metric({ label, value }: { label: string; value: string }) {
    return (
        <dl className="rounded-lg border border-border bg-muted/20 p-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-lg font-semibold text-foreground">{value}</dd>
        </dl>
    );
}
