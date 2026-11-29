import Link from "next/link";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoDashboardData } from "@/lib/demo-dashboard";

type Summary = NonNullable<Awaited<ReturnType<typeof getDemoDashboardData>>>;
const cards: [keyof Summary["stats"], string, string][] = [
    ["leads", "Sales pipeline", "/dashboard/leads"],
    ["hotLeads", "Hot leads", "/dashboard/leads"],
    ["projects", "Projects", "/dashboard/projects/active"],
    ["openTasks", "Open tasks", "/dashboard/projects/active"],
    ["overdueFollowUps", "Overdue follow-ups", "/dashboard/leads"],
    ["clients", "Clients", "/dashboard/clients"],
];
export default async function DemoDashboard() {
    const data = isDemoMode() ? await getDemoDashboardData() : null;
    return (
        <main className="mx-auto max-w-7xl space-y-7 p-6 text-white">
            <header>
                <p className="text-xs uppercase tracking-[.22em] text-teal-300">
                    Business overview
                </p>
                <h1 className="mt-2 text-3xl font-semibold">
                    {data
                        ? `Welcome back, ${String(data.actor.name).split(" ")[0]}`
                        : "Team dashboard"}
                </h1>
                <p className="mt-2 text-slate-400">
                    Your current workload and the next actions across Ceasiun.
                </p>
            </header>
            {!data && (
                <div
                    role="status"
                    className="rounded-xl border border-white/10 p-4 text-slate-300"
                >
                    Shared dashboard records are available in the local demo
                    workspace. Configure the business database mode to use this
                    page with PostgreSQL.
                </div>
            )}
            {data && (
                <>
                    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {cards.map(([key, label, href]) => (
                            <Link
                                key={key}
                                href={href}
                                className="rounded-2xl border border-white/10 bg-white/[.025] p-5 transition hover:border-teal-300/40"
                            >
                                <div className="text-sm text-slate-400">
                                    {label}
                                </div>
                                <div className="mt-2 text-3xl font-semibold">
                                    {data.stats[key] ?? 0}
                                </div>
                            </Link>
                        ))}
                    </section>
                    <section className="grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
                        <article className="rounded-2xl border border-white/10 p-5">
                            <h2 className="text-lg font-medium">
                                Projects in your workspace
                            </h2>
                            <div className="mt-4 divide-y divide-white/[.07]">
                                {data.recentProjects.map((project) => (
                                    <div key={project.id} className="py-3">
                                        <div className="flex justify-between gap-3">
                                            <div>
                                                <div>{project.name}</div>
                                                <div className="mt-1 text-xs text-slate-500">
                                                    {project.client} ·{" "}
                                                    {project.status}
                                                </div>
                                            </div>
                                            <div className="text-sm text-teal-200">
                                                {project.progress}%
                                            </div>
                                        </div>
                                        <div className="mt-3 h-1.5 rounded-full bg-white/10">
                                            <div
                                                className="h-1.5 rounded-full bg-teal-400"
                                                style={{
                                                    width: `${Math.min(project.progress, 100)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Link
                                href="/dashboard/projects/active"
                                className="mt-4 inline-block text-sm text-teal-200"
                            >
                                View project workspace →
                            </Link>
                        </article>
                        <article className="rounded-2xl border border-white/10 p-5">
                            <h2 className="text-lg font-medium">
                                Next actions
                            </h2>
                            <div className="mt-3 space-y-2">
                                {data.priorities.length ? (
                                    data.priorities.map((item) => (
                                        <div
                                            key={item.id}
                                            className="rounded-lg bg-white/[.035] p-3"
                                        >
                                            <div className="text-sm">
                                                {item.title}
                                            </div>
                                            <div className="mt-1 text-xs text-slate-500">
                                                {item.kind} ·{" "}
                                                {new Date(
                                                    item.dueAt,
                                                ).toLocaleDateString()}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="py-6 text-sm text-slate-500">
                                        No open actions right now.
                                    </p>
                                )}
                            </div>
                            <Link
                                href="/dashboard/leads"
                                className="mt-3 inline-block text-sm text-teal-200"
                            >
                                Open lead pipeline →
                            </Link>
                        </article>
                    </section>
                    <section className="rounded-2xl border border-white/10 p-5">
                        <h2 className="text-lg font-medium">
                            Recorded finances · PKR
                        </h2>
                        <p className="mt-2 text-sm text-slate-400">
                            Totals from all recorded demo transactions and
                            expenses.
                        </p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div>
                                <div className="text-xs text-slate-500">
                                    Recorded income
                                </div>
                                <div className="mt-1 text-2xl">
                                    {Number(
                                        data.stats.recordedIncome || 0,
                                    ).toLocaleString()}
                                </div>
                            </div>
                            <div>
                                <div className="text-xs text-slate-500">
                                    Recorded expenses
                                </div>
                                <div className="mt-1 text-2xl">
                                    {Number(
                                        data.stats.recordedExpenses || 0,
                                    ).toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </section>
                </>
            )}
        </main>
    );
}
