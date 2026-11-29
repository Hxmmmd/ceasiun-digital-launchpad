"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
    Activity,
    ArrowDownRight,
    ArrowRight,
    BriefcaseBusiness,
    Building2,
    CheckCircle2,
    CircleUserRound,
    Clock3,
    Plus,
    Search,
    ShieldCheck,
    UserRound,
    UserRoundX,
    UsersRound,
} from "lucide-react";

type DashboardData = {
    stats: {
        totalUsers: number;
        superAdmins: number;
        administrators: number;
        managers: number;
        employees: number;
        affiliateMarketers: number;
        clients: number;
        activeUsers: number;
        disabledUsers: number;
    };
    roleCounts: { role: string; count: number }[];
    departments: { name: string; count: number }[];
    organizations: { id: string; name: string; count: number }[];
    recentUsers: {
        id: string;
        name: string;
        role: string | null;
        createdAt: string;
    }[];
    recentActivity: {
        id: string;
        action: string;
        summary: string;
        createdAt: string;
        actor: { name: string };
    }[];
};

const statsCards = [
    ["totalUsers", "Total users", UsersRound],
    ["superAdmins", "Super admins", ShieldCheck],
    ["administrators", "Administrators", BriefcaseBusiness],
    ["managers", "Managers", UserRound],
    ["employees", "Employees", CircleUserRound],
    ["affiliateMarketers", "Affiliate marketers", UsersRound],
    ["clients", "Client accounts", Building2],
    ["activeUsers", "Active accounts", CheckCircle2],
    ["disabledUsers", "Disabled accounts", UserRoundX],
] as const;

export default function UserManagementOverview() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [error, setError] = useState("");
    useEffect(() => {
        fetch("/api/team/user-management", { cache: "no-store" })
            .then(async (response) => {
                if (!response.ok)
                    throw new Error("We could not load user management data.");
                return response.json();
            })
            .then(setData)
            .catch((reason: Error) => setError(reason.message));
    }, []);

    const maxRole = Math.max(
        1,
        ...(data?.roleCounts || []).map((item) => item.count),
    );
    const maxDepartment = Math.max(
        1,
        ...(data?.departments || []).map((item) => item.count),
    );
    const maxOrganization = Math.max(
        1,
        ...(data?.organizations || []).map((item) => item.count),
    );

    return (
        <main className="um-page">
            <div className="um-page-head">
                <div>
                    <p className="um-eyebrow">TEAM DIRECTORY</p>
                    <h1>User Management</h1>
                    <p className="um-subtitle">
                        Provision accounts, manage access, and review your team
                        and client directory.
                    </p>
                </div>
                <div className="um-actions">
                    <Link
                        className="um-button um-button-quiet"
                        href="/dashboard/user-management/search"
                    >
                        <Search size={16} /> Search users
                    </Link>
                    <Link
                        className="um-button um-button-primary"
                        href="/dashboard/user-management/create"
                    >
                        <Plus size={17} /> Create user
                    </Link>
                </div>
            </div>

            {error ? (
                <div className="um-error" role="alert">
                    {error}
                </div>
            ) : null}

            <section className="um-stats-grid" aria-label="Account statistics">
                {statsCards.map(([key, label, Icon]) => (
                    <article className="um-stat-card" key={key}>
                        <div className="um-stat-icon">
                            <Icon size={17} />
                        </div>
                        <p>{label}</p>
                        <strong>
                            {data ? (
                                data.stats[key]
                            ) : (
                                <span className="um-skeleton" />
                            )}
                        </strong>
                    </article>
                ))}
            </section>

            <section className="um-section-head">
                <div>
                    <p className="um-eyebrow">ACCOUNT INSIGHTS</p>
                    <h2>Directory overview</h2>
                </div>
                <Link
                    className="um-text-link"
                    href="/dashboard/user-management/search"
                >
                    View all users <ArrowRight size={15} />
                </Link>
            </section>

            <div className="um-insights-grid">
                <section className="um-panel">
                    <div className="um-panel-title">
                        <div>
                            <h3>Users by role</h3>
                            <p>Registered accounts across the system</p>
                        </div>
                        <Activity size={17} />
                    </div>
                    {!data ? (
                        <div className="um-loading-lines" />
                    ) : data.roleCounts.length === 0 ? (
                        <p className="um-empty">
                            No accounts have been registered yet.
                        </p>
                    ) : (
                        <div className="um-bars">
                            {data.roleCounts.map((item) => (
                                <div className="um-bar-row" key={item.role}>
                                    <div className="um-bar-label">
                                        <span>{item.role}</span>
                                        <b>{item.count}</b>
                                    </div>
                                    <div className="um-bar-track">
                                        <span
                                            style={{
                                                width: `${Math.max(3, (item.count / maxRole) * 100)}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
                <section className="um-panel">
                    <div className="um-panel-title">
                        <div>
                            <h3>Account status</h3>
                            <p>Active and disabled access</p>
                        </div>
                        <CheckCircle2 size={17} />
                    </div>
                    <div className="um-status-chart">
                        <div
                            className="um-status-ring"
                            style={
                                {
                                    "--active-share": `${data && data.stats.totalUsers ? (data.stats.activeUsers / data.stats.totalUsers) * 100 : 0}%`,
                                } as React.CSSProperties
                            }
                        >
                            <div>
                                <strong>{data?.stats.totalUsers ?? "—"}</strong>
                                <span>accounts</span>
                            </div>
                        </div>
                        <div className="um-status-legend">
                            <span>
                                <i className="um-dot-active" /> Active{" "}
                                <b>{data?.stats.activeUsers ?? "—"}</b>
                            </span>
                            <span>
                                <i className="um-dot-disabled" /> Disabled{" "}
                                <b>{data?.stats.disabledUsers ?? "—"}</b>
                            </span>
                        </div>
                    </div>
                </section>
                <section className="um-panel">
                    <div className="um-panel-title">
                        <div>
                            <h3>Employee departments</h3>
                            <p>Current employee category distribution</p>
                        </div>
                        <BriefcaseBusiness size={17} />
                    </div>
                    {!data ? (
                        <div className="um-loading-lines" />
                    ) : data.departments.length === 0 ? (
                        <p className="um-empty">
                            Department data will appear when employee profiles
                            are added.
                        </p>
                    ) : (
                        <div className="um-bars">
                            {data.departments.slice(0, 6).map((item) => (
                                <div className="um-bar-row" key={item.name}>
                                    <div className="um-bar-label">
                                        <span>{item.name}</span>
                                        <b>{item.count}</b>
                                    </div>
                                    <div className="um-bar-track">
                                        <span
                                            style={{
                                                width: `${Math.max(3, (item.count / maxDepartment) * 100)}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
                <section className="um-panel">
                    <div className="um-panel-title">
                        <div>
                            <h3>Client organizations</h3>
                            <p>Portal members by company</p>
                        </div>
                        <Building2 size={17} />
                    </div>
                    {!data ? (
                        <div className="um-loading-lines" />
                    ) : data.organizations.length === 0 ? (
                        <p className="um-empty">
                            No client organizations have been linked yet.
                        </p>
                    ) : (
                        <div className="um-bars">
                            {data.organizations.map((item) => (
                                <div className="um-bar-row" key={item.id}>
                                    <div className="um-bar-label">
                                        <span>{item.name}</span>
                                        <b>{item.count}</b>
                                    </div>
                                    <div className="um-bar-track">
                                        <span
                                            style={{
                                                width: `${Math.max(3, (item.count / maxOrganization) * 100)}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <div className="um-bottom-grid">
                <section className="um-panel">
                    <div className="um-panel-title">
                        <div>
                            <h3>Recently added</h3>
                            <p>Latest accounts in the directory</p>
                        </div>
                        <Clock3 size={17} />
                    </div>
                    {data?.recentUsers.length ? (
                        <div className="um-activity-list">
                            {data.recentUsers.map((user) => (
                                <Link
                                    className="um-activity-row"
                                    href={`/dashboard/user-management/${user.id}`}
                                    key={user.id}
                                >
                                    <span className="um-avatar">
                                        {user.name.slice(0, 1).toUpperCase()}
                                    </span>
                                    <span className="um-activity-copy">
                                        <b>{user.name}</b>
                                        <small>
                                            {user.role || "Unassigned"} ·{" "}
                                            {new Date(
                                                user.createdAt,
                                            ).toLocaleDateString()}
                                        </small>
                                    </span>
                                    <ArrowDownRight size={15} />
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="um-empty">
                            {data ? "No accounts yet." : "Loading accounts…"}
                        </p>
                    )}
                </section>
                <section className="um-panel">
                    <div className="um-panel-title">
                        <div>
                            <h3>Recent account activity</h3>
                            <p>Administrative changes recorded by the system</p>
                        </div>
                        <Activity size={17} />
                    </div>
                    {data?.recentActivity.length ? (
                        <div className="um-activity-list">
                            {data.recentActivity.map((item) => (
                                <div className="um-activity-row" key={item.id}>
                                    <span className="um-activity-icon">
                                        <Activity size={14} />
                                    </span>
                                    <span className="um-activity-copy">
                                        <b>{item.summary}</b>
                                        <small>
                                            {item.actor.name} ·{" "}
                                            {new Date(
                                                item.createdAt,
                                            ).toLocaleString()}
                                        </small>
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="um-empty">
                            {data
                                ? "No account activity has been recorded yet."
                                : "Loading activity…"}
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}
