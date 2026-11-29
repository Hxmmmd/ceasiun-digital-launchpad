"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarClock, ExternalLink, RefreshCw } from "lucide-react";
import type { Booking } from "@/lib/google-calendar-bookings";

type View = "Upcoming" | "Today" | "Past" | "All";
type Feed = {
    connected: boolean;
    source: "Google" | "Demo";
    timezone: string;
    bookings: Booking[];
};

function dayKey(value: string, timezone: string) {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date(value));
}

function dateLabel(value: string, timezone: string) {
    return new Intl.DateTimeFormat(undefined, {
        timeZone: timezone,
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
}

function timeLabel(value: string, timezone: string) {
    return new Intl.DateTimeFormat(undefined, {
        timeZone: timezone,
        hour: "numeric",
        minute: "2-digit",
    }).format(new Date(value));
}

export default function BookingsWorkspace() {
    const [feed, setFeed] = useState<Feed | null>(null);
    const [view, setView] = useState<View>("Upcoming");
    const [selected, setSelected] = useState<Booking | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const refresh = useCallback(async () => {
        setRefreshing(true);
        try {
            const response = await fetch("/api/dashboard/bookings", {
                cache: "no-store",
            });
            const result = await response.json();
            if (!response.ok)
                throw new Error(
                    result.error || "Bookings could not be loaded.",
                );
            setFeed(result as Feed);
            setError("");
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Bookings could not be loaded.",
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    const visibleBookings = useMemo(() => {
        const timezone = feed?.timezone || "Asia/Karachi";
        const now = Date.now();
        const today = dayKey(new Date().toISOString(), timezone);
        return (feed?.bookings || [])
            .filter((booking) => {
                if (view === "Today")
                    return dayKey(booking.start, timezone) === today;
                if (view === "Upcoming")
                    return new Date(booking.end).getTime() >= now;
                if (view === "Past")
                    return new Date(booking.end).getTime() < now;
                return true;
            })
            .sort((a, b) =>
                view === "Past"
                    ? b.start.localeCompare(a.start)
                    : a.start.localeCompare(b.start),
            );
    }, [feed, view]);

    const todayCount = (feed?.bookings || []).filter(
        (booking) =>
            dayKey(booking.start, feed?.timezone || "Asia/Karachi") ===
            dayKey(new Date().toISOString(), feed?.timezone || "Asia/Karachi"),
    ).length;
    const upcomingCount = (feed?.bookings || []).filter(
        (booking) => new Date(booking.end).getTime() >= Date.now(),
    ).length;

    return (
        <main className="mx-auto w-full max-w-7xl space-y-6 p-4 text-white sm:p-6 lg:p-8">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs uppercase tracking-[.24em] text-teal-300">
                        Customer appointments
                    </p>
                    <h1 className="mt-2 text-3xl font-semibold">Bookings</h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Appointments booked by clients, kept separate from your
                        business calendar.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => void refresh()}
                    disabled={refreshing}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 text-sm hover:bg-white/10 disabled:opacity-60"
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? "animate-spin" : ""}
                    />
                    {refreshing ? "Refreshing…" : "Refresh bookings"}
                </button>
            </header>

            {feed && !feed.connected && (
                <div
                    role="status"
                    className="flex flex-col gap-1 rounded-xl border border-amber-300/25 bg-amber-950/20 p-4 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                    <span className="font-medium text-amber-100">
                        Google Calendar is not connected. Showing clearly
                        labelled sample bookings.
                    </span>
                    <span className="w-fit rounded-full border border-amber-200/20 px-2.5 py-1 text-xs text-amber-100">
                        Demo data
                    </span>
                </div>
            )}
            {feed?.connected && (
                <p className="text-xs text-slate-500">
                    Connected to Google Calendar · Times shown in{" "}
                    {feed.timezone}
                </p>
            )}
            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-400/30 bg-red-950/30 p-4 text-sm text-red-200"
                >
                    {error}
                </div>
            )}

            <section
                aria-label="Booking summary"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
            >
                {[
                    ["All bookings", feed?.bookings.length ?? 0],
                    ["Upcoming", upcomingCount],
                    ["Today", todayCount],
                ].map(([label, value]) => (
                    <article
                        key={label}
                        className="rounded-2xl border border-white/10 bg-white/[.03] p-4 sm:p-5"
                    >
                        <p className="text-xs text-slate-400 sm:text-sm">
                            {label}
                        </p>
                        <p className="mt-2 text-2xl font-semibold">
                            {loading ? "—" : value}
                        </p>
                    </article>
                ))}
            </section>

            <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101010]">
                <div className="flex flex-col gap-3 border-b border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                    <div>
                        <h2 className="text-lg font-semibold">Appointments</h2>
                        <p className="mt-1 text-xs text-slate-400">
                            {feed
                                ? `Business timezone: ${feed.timezone}`
                                : "Client bookings from your connected source"}
                        </p>
                    </div>
                    <div
                        role="group"
                        aria-label="Filter bookings"
                        className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-white/10 bg-black/20 p-1"
                    >
                        {(["Upcoming", "Today", "Past", "All"] as const).map(
                            (item) => (
                                <button
                                    key={item}
                                    type="button"
                                    aria-pressed={view === item}
                                    onClick={() => setView(item)}
                                    className={`shrink-0 rounded-lg px-3 py-2 text-xs ${view === item ? "bg-teal-400 font-semibold text-black" : "text-slate-300 hover:bg-white/5"}`}
                                >
                                    {item}
                                </button>
                            ),
                        )}
                    </div>
                </div>

                {loading ? (
                    <div
                        role="status"
                        className="flex items-center gap-3 p-8 text-sm text-slate-400"
                    >
                        <CalendarClock className="animate-pulse" size={20} />
                        Loading bookings…
                    </div>
                ) : visibleBookings.length === 0 ? (
                    <div className="p-10 text-center">
                        <CalendarClock
                            className="mx-auto text-slate-500"
                            size={28}
                        />
                        <p className="mt-3 font-medium">
                            No {view.toLowerCase()} bookings
                        </p>
                        <p className="mt-1 text-sm text-slate-400">
                            Appointments matching this view will appear here.
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-white/10">
                        {visibleBookings.map((booking) => (
                            <li key={booking.id}>
                                <button
                                    type="button"
                                    onClick={() => setSelected(booking)}
                                    className="grid w-full min-w-0 gap-3 p-4 text-left transition hover:bg-white/[.03] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5"
                                >
                                    <span className="min-w-0">
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span className="truncate font-medium">
                                                {booking.clientName}
                                            </span>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] ${booking.status === "Cancelled" ? "bg-red-500/15 text-red-200" : booking.status === "Tentative" ? "bg-amber-500/15 text-amber-100" : "bg-emerald-500/15 text-emerald-100"}`}
                                            >
                                                {booking.status}
                                            </span>
                                            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                                                {booking.source === "Demo"
                                                    ? "Demo data"
                                                    : "Google"}
                                            </span>
                                        </span>
                                        <span className="mt-1 block truncate text-sm text-slate-300">
                                            {booking.title}
                                        </span>
                                        <span className="mt-1 block truncate text-xs text-slate-500">
                                            {booking.email ||
                                                "No email provided"}
                                            {booking.phone
                                                ? ` · ${booking.phone}`
                                                : ""}
                                        </span>
                                    </span>
                                    <span className="sm:text-right">
                                        <span className="block text-sm">
                                            {dateLabel(
                                                booking.start,
                                                feed?.timezone ||
                                                    "Asia/Karachi",
                                            )}
                                        </span>
                                        <span className="mt-1 block text-xs text-slate-400">
                                            {timeLabel(
                                                booking.start,
                                                feed?.timezone ||
                                                    "Asia/Karachi",
                                            )}{" "}
                                            –{" "}
                                            {timeLabel(
                                                booking.end,
                                                feed?.timezone ||
                                                    "Asia/Karachi",
                                            )}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {selected && (
                <div
                    className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-3 sm:p-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget)
                            setSelected(null);
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="booking-title"
                        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111] p-5 shadow-2xl sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                                <p className="text-xs uppercase tracking-widest text-teal-300">
                                    {selected.source === "Demo"
                                        ? "Demo booking"
                                        : "Google Calendar booking"}
                                </p>
                                <h2
                                    id="booking-title"
                                    className="mt-2 text-xl font-semibold"
                                >
                                    {selected.title}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                aria-label="Close booking details"
                                className="rounded-lg px-3 py-2 text-slate-300 hover:bg-white/10"
                            >
                                ✕
                            </button>
                        </div>
                        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {[
                                ["Client", selected.clientName],
                                ["Email", selected.email || "Not provided"],
                                ["Phone", selected.phone || "Not provided"],
                                ["Status", selected.status],
                                [
                                    "Date",
                                    dateLabel(
                                        selected.start,
                                        feed?.timezone || "Asia/Karachi",
                                    ),
                                ],
                                [
                                    "Time",
                                    `${timeLabel(selected.start, feed?.timezone || "Asia/Karachi")} – ${timeLabel(selected.end, feed?.timezone || "Asia/Karachi")}`,
                                ],
                                [
                                    "Source",
                                    selected.source === "Demo"
                                        ? "Demo data"
                                        : "Google Calendar",
                                ],
                            ].map(([label, value]) => (
                                <div key={label} className="min-w-0">
                                    <dt className="text-xs text-slate-500">
                                        {label}
                                    </dt>
                                    <dd className="mt-1 break-words text-sm">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <div className="mt-5 rounded-xl bg-white/[.03] p-4">
                            <p className="text-xs text-slate-500">
                                Event details
                            </p>
                            <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-300">
                                {selected.details ||
                                    "No additional details provided."}
                            </p>
                        </div>
                        <div className="mt-5 flex flex-wrap justify-end gap-2">
                            {selected.eventUrl && (
                                <a
                                    href={selected.eventUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/10 px-4 text-sm hover:bg-white/5"
                                >
                                    Open Google event <ExternalLink size={14} />
                                </a>
                            )}
                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                className="min-h-10 rounded-lg bg-teal-400 px-4 text-sm font-medium text-black"
                            >
                                Close
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </main>
    );
}
