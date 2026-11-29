"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useClientManagement } from "./ClientManagementProvider";
import CrmLegacyImportPanel from "../crm/CrmLegacyImportPanel";
import { isDemoLegacyClient } from "../crm/legacy-crm-filter";
import {
    BriefcaseBusiness,
    Building2,
    CircleDollarSign,
    ClipboardList,
    Plus,
    Search,
    UsersRound,
    UserRoundCheck,
    Trash2,
    Pencil,
    Eye,
    FolderKanban,
} from "lucide-react";

const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2 text-sm text-white outline-none focus:border-[#00e5bf]";
export default function ClientsDashboard() {
    const { data, ready, storageError, updateData } = useClientManagement();
    const [sharedAccounts, setSharedAccounts] = useState<Array<{
        id: string;
        status: string;
        organization: { id: string; name: string };
        primaryContact: { name: string; email: string | null } | null;
        projects: Array<{ id: string; name: string; status: string }>;
    }>>([]);
    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("");
    const [industry, setIndustry] = useState("");
    const [sort, setSort] = useState("name");
    const [page, setPage] = useState(1);
    const [deleteClient, setDeleteClient] = useState<string | null>(null);
    const pageSize = 8;
    useEffect(() => {
        fetch("/api/team/crm/clients", { cache: "no-store" })
            .then(async (response) => response.ok ? response.json() : null)
            .then((result) => setSharedAccounts(Array.isArray(result?.clientAccounts) ? result.clientAccounts : []))
            .catch(() => setSharedAccounts([]));
    }, []);
    const legacyClients = data.clients.filter((client) => !isDemoLegacyClient(client));
    const legacyClientIds = new Set(legacyClients.map((client) => client.id));
    const legacySnapshot = {
        version: data.version,
        clients: legacyClients,
        accounts: data.accounts.filter((record) => legacyClientIds.has(record.clientId)),
        projects: data.projects.filter((record) => legacyClientIds.has(record.clientId)),
        invoices: data.invoices.filter((record) => legacyClientIds.has(record.clientId)),
        quotations: data.quotations.filter((record) => legacyClientIds.has(record.clientId)),
        contracts: data.contracts.filter((record) => legacyClientIds.has(record.clientId)),
        activities: data.activities.filter((record) => legacyClientIds.has(record.clientId)),
    };
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = useMemo(
        () =>
            data.clients
                .filter((client) => {
                    const textMatch =
                        !normalizedQuery ||
                        [
                            client.name,
                            client.organizationName,
                            client.email,
                            client.phone,
                            client.whatsapp,
                        ].some((value) =>
                            value.toLowerCase().includes(normalizedQuery),
                        );
                    return (
                        textMatch &&
                        (!status || client.status === status) &&
                        (!industry || client.industry === industry)
                    );
                })
                .sort((a, b) =>
                    sort === "recent"
                        ? b.registeredAt.localeCompare(a.registeredAt)
                        : sort === "organization"
                          ? a.organizationName.localeCompare(b.organizationName)
                          : a.name.localeCompare(b.name),
                ),
        [data.clients, normalizedQuery, status, industry, sort],
    );
    const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const visible = filtered.slice((page - 1) * pageSize, page * pageSize);
    const stats = [
        {
            label: "Total clients",
            value: data.clients.length,
            icon: UsersRound,
        },
        {
            label: "Active clients",
            value: data.clients.filter((client) => client.status === "Active")
                .length,
            icon: UserRoundCheck,
        },
        {
            label: "Completed clients",
            value: data.clients.filter(
                (client) => client.status === "Completed",
            ).length,
            icon: ClipboardList,
        },
        {
            label: "Clients with active projects",
            value: new Set(
                data.projects
                    .filter((project) =>
                        ["In Progress", "Active"].includes(project.status),
                    )
                    .map((project) => project.clientId),
            ).size,
            icon: FolderKanban,
        },
        {
            label: "Clients with pending payments",
            value: new Set(
                data.invoices
                    .filter((invoice) =>
                        ["Pending", "Overdue", "Partially Paid"].includes(
                            invoice.status,
                        ),
                    )
                    .map((invoice) => invoice.clientId),
            ).size,
            icon: CircleDollarSign,
        },
        {
            label: "Client accounts",
            value: data.accounts.length,
            icon: BriefcaseBusiness,
        },
    ];
    const removeClient = async () => {
        if (!deleteClient) return;
        await updateData((current) => ({
            ...current,
            clients: current.clients.filter(
                (client) => client.id !== deleteClient,
            ),
            accounts: current.accounts.filter(
                (account) => account.clientId !== deleteClient,
            ),
            projects: current.projects.filter(
                (project) => project.clientId !== deleteClient,
            ),
            contracts: current.contracts.filter(
                (contract) => contract.clientId !== deleteClient,
            ),
            invoices: current.invoices.filter(
                (invoice) => invoice.clientId !== deleteClient,
            ),
            quotations: current.quotations.filter(
                (quotation) => quotation.clientId !== deleteClient,
            ),
            activities: current.activities.filter(
                (activity) => activity.clientId !== deleteClient,
            ),
        }));
        setDeleteClient(null);
        setPage(1);
    };

    if (!ready)
        return (
            <div className="p-8 text-sm text-slate-400">
                Loading client records…
            </div>
        );
    return (
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-3 py-5 @3xl:px-6">
            <CrmLegacyImportPanel
                inquiries={[]}
                clients={legacyClients as unknown as Record<string, unknown>[]}
                snapshot={legacySnapshot}
            />
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                        Relationship workspace
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-white">
                        Clients
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Client records, business relationships, and their
                        connected accounts.
                    </p>
                </div>
                <Link
                    href="/dashboard/clients/create"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#00e5bf] px-4 py-2.5 text-sm font-semibold text-[#04130f]"
                >
                    <Plus size={16} />
                    Create client
                </Link>
            </header>
            {storageError && (
                <p
                    role="alert"
                    className="rounded-lg border border-amber-400/20 bg-amber-400/[.06] p-3 text-xs text-amber-100"
                >
                    {storageError}
                </p>
            )}
            {sharedAccounts.length > 0 && <section className="overflow-hidden rounded-xl border border-[#00e5bf]/15 bg-[#101010]">
                <div className="border-b border-white/10 p-4">
                    <h2 className="text-sm font-medium text-white">Shared client accounts</h2>
                    <p className="mt-1 text-xs text-slate-400">CRM clients stored on the server and available to authorized team members.</p>
                </div>
                <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">
                    {sharedAccounts.map((account) => <article key={account.id} className="rounded-lg border border-white/[.07] bg-white/[.02] p-3">
                        <h3 className="text-sm font-medium text-white">{account.organization.name}</h3>
                        <p className="mt-1 text-xs text-slate-400">{account.primaryContact?.name || "Contact not set"}{account.primaryContact?.email ? ` · ${account.primaryContact.email}` : ""}</p>
                        <p className="mt-2 text-[10px] text-slate-500">{account.status} · {account.projects.length} linked projects</p>
                    </article>)}
                </div>
            </section>}
            <section className="grid grid-cols-2 gap-2.5 @3xl:grid-cols-3 @5xl:grid-cols-6">
                {stats.map(({ label, value, icon: Icon }) => (
                    <article
                        key={label}
                        className="rounded-xl border border-white/10 bg-[#101010] p-3.5"
                    >
                        <div className="mb-3 grid size-8 place-items-center rounded-lg bg-[#00e5bf]/10 text-[#00e5bf]">
                            <Icon size={16} />
                        </div>
                        <p className="text-[11px] text-slate-400">{label}</p>
                        <strong className="mt-1 block text-2xl text-white">
                            {value}
                        </strong>
                    </article>
                ))}
            </section>
            <section className="overflow-hidden rounded-xl border border-white/10 bg-[#101010]">
                <div className="flex flex-wrap items-end gap-2 border-b border-white/10 p-3.5">
                    <label className="relative min-w-[210px] flex-1">
                        <span className="sr-only">Search clients</span>
                        <Search
                            size={15}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                        />
                        <input
                            className={`${inputClass} pl-9`}
                            placeholder="Search name, organization, email, phone"
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setPage(1);
                            }}
                        />
                    </label>
                    <label>
                        <span className="sr-only">Filter by status</span>
                        <select
                            className={inputClass}
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All statuses</option>
                            {["Active", "Completed", "Prospect"].map((item) => (
                                <option key={item}>{item}</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        <span className="sr-only">Filter by industry</span>
                        <select
                            className={inputClass}
                            value={industry}
                            onChange={(event) => {
                                setIndustry(event.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">All industries</option>
                            {Array.from(
                                new Set(
                                    data.clients.map(
                                        (client) => client.industry,
                                    ),
                                ),
                            )
                                .sort()
                                .map((item) => (
                                    <option key={item}>{item}</option>
                                ))}
                        </select>
                    </label>
                    <label>
                        <span className="sr-only">Sort clients</span>
                        <select
                            className={inputClass}
                            value={sort}
                            onChange={(event) => setSort(event.target.value)}
                        >
                            <option value="name">Name A–Z</option>
                            <option value="organization">
                                Organization A–Z
                            </option>
                            <option value="recent">Recently registered</option>
                        </select>
                    </label>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[980px] border-collapse text-left">
                        <thead className="bg-white/[.025] text-[10px] uppercase tracking-wide text-slate-500">
                            <tr>
                                {[
                                    "Client / Organization",
                                    "Contact",
                                    "Industry",
                                    "Projects",
                                    "Invoices",
                                    "Status",
                                    "Registered",
                                    "Actions",
                                ].map((column) => (
                                    <th
                                        key={column}
                                        className="px-4 py-3 font-medium"
                                    >
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((client) => {
                                const clientProjects = data.projects.filter(
                                    (project) => project.clientId === client.id,
                                );
                                const clientInvoices = data.invoices.filter(
                                    (invoice) => invoice.clientId === client.id,
                                );
                                const badge =
                                    client.status === "Active"
                                        ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                                        : client.status === "Completed"
                                          ? "border-slate-500/20 bg-slate-500/10 text-slate-300"
                                          : "border-amber-500/20 bg-amber-500/10 text-amber-300";
                                return (
                                    <tr
                                        key={client.id}
                                        className="border-t border-white/[.06] align-middle hover:bg-white/[.02]"
                                    >
                                        <td className="px-4 py-3">
                                            <Link
                                                href={`/dashboard/clients/${client.id}`}
                                                className="block font-medium text-white hover:text-[#00e5bf]"
                                            >
                                                {client.name}
                                            </Link>
                                            <span className="mt-0.5 block text-xs text-slate-400">
                                                {client.organizationName ||
                                                    "Individual client"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="block text-xs text-slate-200">
                                                {client.email}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-slate-500">
                                                {client.phone}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-300">
                                            {client.industry}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-300">
                                            {clientProjects.length}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-300">
                                            {clientInvoices.length}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-full border px-2 py-1 text-[10px] ${badge}`}
                                            >
                                                {client.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-400">
                                            {new Date(
                                                client.registeredAt,
                                            ).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1">
                                                {[
                                                    [
                                                        Eye,
                                                        "View details",
                                                        `/dashboard/clients/${client.id}`,
                                                    ],
                                                    [
                                                        Pencil,
                                                        "Edit client",
                                                        `/dashboard/clients/${client.id}/edit`,
                                                    ],
                                                    [
                                                        Building2,
                                                        "Create client account",
                                                        `/dashboard/clients/${client.id}/accounts/create`,
                                                    ],
                                                    [
                                                        FolderKanban,
                                                        "View associated projects",
                                                        `/dashboard/clients/${client.id}?tab=Projects`,
                                                    ],
                                                ].map(([Icon, label, href]) => {
                                                    const ActionIcon =
                                                        Icon as typeof Eye;
                                                    return (
                                                        <Link
                                                            key={String(label)}
                                                            aria-label={String(
                                                                label,
                                                            )}
                                                            title={String(
                                                                label,
                                                            )}
                                                            href={String(href)}
                                                            className="grid size-8 place-items-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white"
                                                        >
                                                            <ActionIcon
                                                                size={15}
                                                            />
                                                        </Link>
                                                    );
                                                })}
                                                <button
                                                    aria-label="Delete client"
                                                    title="Delete client"
                                                    onClick={() =>
                                                        setDeleteClient(
                                                            client.id,
                                                        )
                                                    }
                                                    className="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-red-400/10 hover:text-red-300"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {visible.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 py-12 text-center text-sm text-slate-500"
                                    >
                                        No clients match the selected search and
                                        filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <footer className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs text-slate-500">
                    <span>
                        {filtered.length}{" "}
                        {filtered.length === 1 ? "client" : "clients"} · Page{" "}
                        {page} of {pageCount}
                    </span>
                    <div className="flex gap-2">
                        <button
                            disabled={page <= 1}
                            onClick={() => setPage((current) => current - 1)}
                            className="rounded-md border border-white/10 px-3 py-1.5 disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <button
                            disabled={page >= pageCount}
                            onClick={() => setPage((current) => current + 1)}
                            className="rounded-md border border-white/10 px-3 py-1.5 disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </footer>
            </section>
            {deleteClient && (
                <div
                    className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4"
                    role="presentation"
                >
                    <section
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-client-title"
                        className="w-full max-w-md rounded-xl border border-white/10 bg-[#141414] p-5 shadow-2xl"
                    >
                        <h2
                            id="delete-client-title"
                            className="font-semibold text-white"
                        >
                            Delete client and related records?
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                            This removes the client and associated accounts,
                            projects, milestones, invoices, quotations,
                            contracts, and activity from this local mock
                            workspace.
                        </p>
                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                onClick={() => setDeleteClient(null)}
                                className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => void removeClient()}
                                className="rounded-lg bg-red-500/90 px-3 py-2 text-sm font-semibold text-white"
                            >
                                Delete client
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}
