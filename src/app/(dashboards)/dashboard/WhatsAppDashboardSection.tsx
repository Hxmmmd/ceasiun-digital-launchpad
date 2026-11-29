"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AuthProvider, useAuth } from "@wacrm/hooks/use-auth";
import { createClient } from "@wacrm/lib/supabase/client";
import { useRealtime } from "@wacrm/hooks/use-realtime";
import { loadActivity } from "@wacrm/lib/dashboard/queries";
import type { ActivityItem } from "@wacrm/lib/dashboard/types";
import {
    browserTimeZone,
    loadOverview,
    type DashboardOverview,
} from "@wacrm/lib/dashboard/overview";
import { derivePresence } from "@wacrm/lib/presence";
import { AttentionRow } from "@wacrm/components/dashboard/attention-row";
import { CampaignsCard } from "@wacrm/components/dashboard/campaigns-card";
import { KpiRow } from "@wacrm/components/dashboard/kpi-row";
import { MessageVolumeCard } from "@wacrm/components/dashboard/message-volume-card";
import { PipelineCard } from "@wacrm/components/dashboard/pipeline-card";
import { ReplyQueueCard } from "@wacrm/components/dashboard/reply-queue-card";
import { TeamCard } from "@wacrm/components/dashboard/team-card";
import { ActivityFeed } from "@wacrm/components/dashboard/activity-feed";

const REFRESH_MS = 60_000;

export default function WhatsAppDashboardSection() {
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        let active = true;
        let lastConnectAt = 0;
        const connect = async (establishSession = false) => {
            if (Date.now() - lastConnectAt < 60_000) return;
            lastConnectAt = Date.now();
            try {
                const response = await fetch(
                    establishSession ? "/api/team/wacrm/session" : "/api/team/wacrm/authorize",
                    {
                    method: "POST",
                    cache: "no-store",
                    },
                );
                if (active) setConnected(response.ok);
            } catch {
                if (active) setConnected(false);
            }
        };
        void connect(true);
        const timer = window.setInterval(() => {
            if (document.visibilityState === "visible") void connect();
        }, 4 * 60_000);
        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") void connect();
        };
        document.addEventListener("visibilitychange", onVisibilityChange);
        return () => {
            active = false;
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", onVisibilityChange);
        };
    }, []);

    if (!connected) return null;
    return (
        <AuthProvider>
            <WhatsAppDashboardData />
        </AuthProvider>
    );
}

function WhatsAppDashboardData() {
    const { defaultCurrency } = useAuth();
    const [overview, setOverview] = useState<DashboardOverview | null>(null);
    const [activity, setActivity] = useState<ActivityItem[] | null>(null);
    const [activityLoading, setActivityLoading] = useState(true);
    const [now, setNow] = useState(0);
    const requestId = useRef(0);
    const refresh = useCallback(() => {
        const id = ++requestId.current;
        loadOverview(createClient(), 7, browserTimeZone())
            .then((result) => {
                if (id === requestId.current) {
                    setOverview(result);
                    setNow(Date.now());
                }
            })
            .catch(() => {
                if (id === requestId.current) setOverview(null);
            });
    }, []);

    useEffect(() => {
        refresh();
        loadActivity(createClient(), 12)
            .then(setActivity)
            .catch(() => setActivity([]))
            .finally(() => setActivityLoading(false));
        const timer = window.setInterval(() => {
            if (document.visibilityState === "visible") refresh();
        }, REFRESH_MS);
        return () => window.clearInterval(timer);
    }, [refresh]);

    const scheduleRefresh = useCallback(() => {
        refresh();
    }, [refresh]);
    useRealtime({
        channelName: "team-dashboard-whatsapp-overview",
        onMessageEvent: scheduleRefresh,
        onConversationEvent: scheduleRefresh,
    });

    const onlineCount = useMemo(
        () =>
            (overview?.replies.team ?? []).filter(
                (member) =>
                    derivePresence(
                        member.presence ?? undefined,
                        member.lastSeenAt,
                        now,
                    ) === "online",
            ).length,
        [overview, now],
    );

    if (!overview) return null;

    return (
        <section className="crm-integration mx-auto mt-8 w-full max-w-7xl space-y-4 px-6 pb-8 text-white">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-xs uppercase tracking-[.22em] text-teal-300">
                        WhatsApp customer operations
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold">Inbox and campaign overview</h2>
                </div>
                <Link
                    href="/dashboard/customer-operations/inbox"
                    className="rounded-lg border border-teal-300/30 px-3 py-2 text-sm text-teal-100 hover:bg-teal-300/10"
                >
                    Open WhatsApp Inbox
                </Link>
            </header>
            <KpiRow data={overview} currency={defaultCurrency} />
            <AttentionRow data={overview} now={now} onlineCount={onlineCount} />
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
                <MessageVolumeCard data={overview} />
                <ReplyQueueCard data={overview} now={now} />
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                <PipelineCard data={overview} currency={defaultCurrency} />
                <TeamCard data={overview} now={now} />
                <CampaignsCard data={overview} />
            </div>
            <ActivityFeed items={activity} loading={activityLoading} />
        </section>
    );
}
