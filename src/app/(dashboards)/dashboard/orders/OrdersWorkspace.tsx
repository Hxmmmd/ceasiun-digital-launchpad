"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { DASHBOARD_ORDERS, type OrderStatus } from "../DashboardShell";

const filters: Array<{ id: OrderStatus | "all"; label: string }> = [
    { id: "all", label: "All orders" },
    { id: "paid", label: "Paid" },
    { id: "pending", label: "Pending" },
    { id: "refunded", label: "Refunded" },
    { id: "failed", label: "Failed" },
];

const statusStyles: Record<OrderStatus, string> = {
    paid: "border-emerald-900 bg-emerald-950/50 text-emerald-300",
    pending: "border-amber-900 bg-amber-950/50 text-amber-300",
    refunded: "border-neutral-700 bg-neutral-900 text-neutral-300",
    failed: "border-red-900 bg-red-950/50 text-red-300",
};

const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export default function OrdersWorkspace() {
    const [filter, setFilter] = useState<OrderStatus | "all">("all");
    const [query, setQuery] = useState("");
    const visibleOrders = useMemo(() => {
        const search = query.trim().toLowerCase();
        return DASHBOARD_ORDERS.filter(
            (order) =>
                (filter === "all" || order.status === filter) &&
                (!search ||
                    `${order.id} ${order.customer} ${order.email}`
                        .toLowerCase()
                        .includes(search)),
        );
    }, [filter, query]);

    return (
        <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-6 text-[color:var(--bjork-text)] sm:px-6 lg:px-10 lg:py-9">
            <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--bjork-accent)]">
                        Sales
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                        Orders
                    </h1>
                    <p className="mt-2 text-sm text-[color:var(--bjork-text-muted)]">
                        Review order status, customer, and payment totals.
                    </p>
                </div>
                <span className="w-fit rounded-full border border-amber-900 bg-amber-950/40 px-3 py-1.5 text-xs text-amber-200">
                    Sample order data
                </span>
            </header>

            <section className="rounded-xl border border-[color:var(--bjork-border)] bg-[var(--bjork-panel)]">
                <div className="flex flex-col gap-3 border-b border-[color:var(--bjork-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div
                        className="flex flex-wrap gap-2"
                        aria-label="Filter orders"
                    >
                        {filters.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setFilter(item.id)}
                                aria-pressed={filter === item.id}
                                className={`rounded-lg border px-3 py-2 text-xs transition-colors ${
                                    filter === item.id
                                        ? "border-[var(--bjork-accent)] bg-[var(--bjork-accent-soft)] text-[var(--bjork-accent)]"
                                        : "border-[color:var(--bjork-border)] text-[color:var(--bjork-text-muted)] hover:bg-[var(--bjork-surface-hover)]"
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <label className="relative block w-full sm:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[color:var(--bjork-text-soft)]" />
                        <input
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Search orders"
                            className="w-full rounded-lg border border-[color:var(--bjork-border)] bg-[var(--bjork-field)] py-2.5 pl-9 pr-3 text-sm text-[color:var(--bjork-text)] outline-none placeholder:text-[color:var(--bjork-text-soft)] focus:border-[var(--bjork-accent)]"
                        />
                    </label>
                </div>

                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="text-xs text-[color:var(--bjork-text-soft)]">
                            <tr>
                                <th className="px-5 py-3 font-medium">Order</th>
                                <th className="px-5 py-3 font-medium">
                                    Customer
                                </th>
                                <th className="px-5 py-3 font-medium">Date</th>
                                <th className="px-5 py-3 font-medium">
                                    Channel
                                </th>
                                <th className="px-5 py-3 font-medium">
                                    Status
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Total
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleOrders.map((order) => (
                                <tr
                                    key={order.id}
                                    className="border-t border-[color:var(--bjork-border)]"
                                >
                                    <td className="px-5 py-4 font-medium">
                                        {order.id}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="block">
                                            {order.customer}
                                        </span>
                                        <span className="mt-1 block text-xs text-[color:var(--bjork-text-muted)]">
                                            {order.email}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-[color:var(--bjork-text-muted)]">
                                        {order.date}
                                    </td>
                                    <td className="px-5 py-4 text-[color:var(--bjork-text-muted)]">
                                        {order.channel}
                                    </td>
                                    <td className="px-5 py-4">
                                        <StatusBadge status={order.status} />
                                    </td>
                                    <td className="px-5 py-4 text-right font-medium">
                                        {money.format(order.amount / 100)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="grid gap-3 p-3 md:hidden">
                    {visibleOrders.map((order) => (
                        <article
                            key={order.id}
                            className="rounded-lg border border-[color:var(--bjork-border)] p-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold">
                                        {order.id}
                                    </p>
                                    <p className="mt-1 truncate text-sm">
                                        {order.customer}
                                    </p>
                                    <p className="mt-1 truncate text-xs text-[color:var(--bjork-text-muted)]">
                                        {order.email}
                                    </p>
                                </div>
                                <StatusBadge status={order.status} />
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t border-[color:var(--bjork-border)] pt-3 text-xs text-[color:var(--bjork-text-muted)]">
                                <span>
                                    {order.date} · {order.channel}
                                </span>
                                <strong className="text-sm text-[color:var(--bjork-text)]">
                                    {money.format(order.amount / 100)}
                                </strong>
                            </div>
                        </article>
                    ))}
                </div>

                {visibleOrders.length === 0 && (
                    <p className="px-5 py-12 text-center text-sm text-[color:var(--bjork-text-muted)]">
                        No orders match your search.
                    </p>
                )}
                <p className="border-t border-[color:var(--bjork-border)] px-5 py-3 text-xs text-[color:var(--bjork-text-soft)]">
                    {visibleOrders.length} sample{" "}
                    {visibleOrders.length === 1 ? "order" : "orders"}
                </p>
            </section>
        </main>
    );
}

function StatusBadge({ status }: { status: OrderStatus }) {
    return (
        <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] capitalize ${statusStyles[status]}`}
        >
            {status}
        </span>
    );
}
