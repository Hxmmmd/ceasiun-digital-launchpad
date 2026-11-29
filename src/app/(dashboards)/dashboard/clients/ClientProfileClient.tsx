"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
    ArrowLeft,
    BriefcaseBusiness,
    Building2,
    CalendarDays,
    CircleDollarSign,
    ExternalLink,
    FileText,
    FolderKanban,
    Plus,
    Shield,
    UsersRound,
} from "lucide-react";
import { readSecure } from "@/invoify/lib/secureStore";
import { calculateQuotation, type Quotation } from "@/invoify/lib/quotation";
import type { InvoiceType } from "@/types";
import { useClientManagement } from "./ClientManagementProvider";
import type { ClientInvoice, ClientQuotation } from "./client-model";

type Tab =
    | "Overview"
    | "Client Accounts"
    | "Projects"
    | "Invoices"
    | "Quotations"
    | "Contracts & Documents"
    | "Activity History";
const tabs: Tab[] = [
    "Overview",
    "Client Accounts",
    "Projects",
    "Invoices",
    "Quotations",
    "Contracts & Documents",
    "Activity History",
];
const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2 text-sm text-white outline-none focus:border-[#00e5bf]";
const money = (amount: number, currency = "PKR") =>
    `${currency} ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(amount)}`;

export default function ClientProfileClient() {
    const { clientId } = useParams<{ clientId: string }>();
    const { data, ready, updateData } = useClientManagement();
    const client = data.clients.find((record) => record.id === clientId);
    const [tab, setTab] = useState<Tab>(() =>
        typeof window === "undefined"
            ? "Overview"
            : tabs.includes(
                    new URLSearchParams(window.location.search).get(
                        "tab",
                    ) as Tab,
                )
              ? (new URLSearchParams(window.location.search).get("tab") as Tab)
              : "Overview",
    );
    const [linkType, setLinkType] = useState<"invoice" | "quotation" | "">("");
    const [savedInvoices, setSavedInvoices] = useState<InvoiceType[]>([]);
    const [savedQuotations, setSavedQuotations] = useState<Quotation[]>([]);
    const [externalId, setExternalId] = useState("");
    const [accountId, setAccountId] = useState("");
    const [projectId, setProjectId] = useState("");
    const [notice, setNotice] = useState("");

    const accounts = useMemo(
        () => data.accounts.filter((account) => account.clientId === clientId),
        [data.accounts, clientId],
    );
    const projects = useMemo(
        () => data.projects.filter((project) => project.clientId === clientId),
        [data.projects, clientId],
    );
    const invoices = useMemo(
        () => data.invoices.filter((invoice) => invoice.clientId === clientId),
        [data.invoices, clientId],
    );
    const quotations = useMemo(
        () =>
            data.quotations.filter(
                (quotation) => quotation.clientId === clientId,
            ),
        [data.quotations, clientId],
    );
    const contracts = useMemo(
        () =>
            data.contracts.filter((contract) => contract.clientId === clientId),
        [data.contracts, clientId],
    );
    const activities = useMemo(
        () =>
            data.activities
                .filter((activity) => activity.clientId === clientId)
                .sort((a, b) => b.date.localeCompare(a.date)),
        [data.activities, clientId],
    );
    const totalRevenue = invoices
        .filter((invoice) => invoice.status === "Paid")
        .reduce((sum, invoice) => sum + invoice.amount, 0);
    const outstanding = invoices
        .filter((invoice) => invoice.status !== "Paid")
        .reduce((sum, invoice) => sum + invoice.amount, 0);

    const openLinker = async (type: "invoice" | "quotation") => {
        setLinkType(type);
        setExternalId("");
        setAccountId(accounts[0]?.id ?? "");
        setProjectId("");
        const records = await readSecure<InvoiceType[] | Quotation[]>(
            type === "invoice" ? "savedInvoices" : "invoify:quotations",
        );
        if (type === "invoice")
            setSavedInvoices(
                Array.isArray(records) ? (records as InvoiceType[]) : [],
            );
        else
            setSavedQuotations(
                Array.isArray(records) ? (records as Quotation[]) : [],
            );
    };

    const linkExternalDocument = async () => {
        if (!client || !externalId) return;
        const now = new Date().toISOString().slice(0, 10);
        if (linkType === "invoice") {
            const source = savedInvoices[Number(externalId)];
            if (!source) return;
            const number =
                source.details.invoiceNumber ||
                `Invoice ${Number(externalId) + 1}`;
            const sourceId = `saved-invoice:${number}`;
            if (
                data.invoices.some(
                    (item) =>
                        item.clientId === clientId &&
                        item.sourceId === sourceId,
                )
            ) {
                setNotice("That invoice is already linked to this client.");
                return;
            }
            const record: ClientInvoice = {
                id: crypto.randomUUID(),
                sourceId,
                clientId,
                accountId,
                projectId,
                number,
                date: source.details.invoiceDate || now,
                dueDate: source.details.dueDate || now,
                amount: Number(source.details.totalAmount) || 0,
                currency: source.details.currency || "PKR",
                status: "Pending",
            };
            await updateData((current) => ({
                ...current,
                invoices: [record, ...current.invoices],
                activities: [
                    {
                        id: crypto.randomUUID(),
                        clientId,
                        date: now,
                        title: "Invoice linked",
                        detail: `${number} linked from the Invoice module.`,
                    },
                    ...current.activities,
                ],
            }));
            setNotice(
                `${number} linked to ${client.organizationName || client.name}.`,
            );
        } else if (linkType === "quotation") {
            const source = savedQuotations[Number(externalId)];
            if (!source) return;
            const number =
                source.quotationNumber || `Quotation ${Number(externalId) + 1}`;
            const sourceId = `saved-quotation:${number}`;
            if (
                data.quotations.some(
                    (item) =>
                        item.clientId === clientId &&
                        item.sourceId === sourceId,
                )
            ) {
                setNotice("That quotation is already linked to this client.");
                return;
            }
            const total = calculateQuotation(source).total;
            const record: ClientQuotation = {
                id: crypto.randomUUID(),
                sourceId,
                clientId,
                accountId,
                projectId,
                number,
                issueDate: source.issueDate || now,
                expiryDate: source.validUntil || now,
                amount: total,
                currency: source.pricing.currency || "PKR",
                status: source.status,
            };
            await updateData((current) => ({
                ...current,
                quotations: [record, ...current.quotations],
                activities: [
                    {
                        id: crypto.randomUUID(),
                        clientId,
                        date: now,
                        title: "Quotation linked",
                        detail: `${number} linked from the Quotation module.`,
                    },
                    ...current.activities,
                ],
            }));
            setNotice(
                `${number} linked to ${client.organizationName || client.name}.`,
            );
        }
        setLinkType("");
    };

    if (!ready)
        return (
            <p className="p-6 text-sm text-slate-400">
                Loading client profile…
            </p>
        );
    if (!client)
        return (
            <div className="p-6">
                <h1 className="text-lg font-semibold text-white">
                    Client not found
                </h1>
                <Link
                    className="mt-2 inline-block text-sm text-[#00e5bf]"
                    href="/dashboard/clients"
                >
                    Back to clients
                </Link>
            </div>
        );
    const relatedProjects = projects.filter(
        (project) => project.status !== "Completed",
    );

    return (
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-4 px-3 py-5 @3xl:px-6">
            <Link
                href="/dashboard/clients"
                className="inline-flex w-fit items-center gap-2 text-xs text-slate-400 hover:text-white"
            >
                <ArrowLeft size={14} />
                Back to Clients
            </Link>
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div className="grid size-11 place-items-center rounded-xl border border-[#00e5bf]/20 bg-[#00e5bf]/10 text-[#00e5bf]">
                        <Building2 size={19} />
                    </div>
                    <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                            Client profile
                        </p>
                        <h1 className="mt-0.5 text-2xl font-semibold text-white">
                            {client.organizationName || client.name}
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            {client.name} · {client.industry} ·{" "}
                            <span className="text-slate-300">
                                {client.status}
                            </span>
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link
                        href={`/dashboard/clients/${client.id}/edit`}
                        className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-200 hover:bg-white/5"
                    >
                        Edit client
                    </Link>
                    <Link
                        href={`/dashboard/clients/${client.id}/accounts/create`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#00e5bf] px-3 py-2 text-xs font-semibold text-[#05120f]"
                    >
                        <Plus size={14} />
                        Create client account
                    </Link>
                </div>
            </header>
            <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
                {[
                    {
                        label: "Client accounts",
                        value: accounts.length,
                        Icon: BriefcaseBusiness,
                    },
                    {
                        label: "Total projects",
                        value: projects.length,
                        Icon: FolderKanban,
                    },
                    {
                        label: "Active projects",
                        value: relatedProjects.length,
                        Icon: UsersRound,
                    },
                    {
                        label: "Invoices",
                        value: invoices.length,
                        Icon: FileText,
                    },
                    {
                        label: "Paid revenue",
                        value: money(totalRevenue),
                        Icon: CircleDollarSign,
                    },
                    {
                        label: "Outstanding",
                        value: money(outstanding),
                        Icon: CircleDollarSign,
                    },
                ].map(({ label, value, Icon }) => (
                    <article
                        key={label}
                        className="rounded-xl border border-white/10 bg-[#101010] p-3"
                    >
                        <Icon size={15} className="mb-2 text-[#00e5bf]" />
                        <p className="text-[10px] text-slate-500">{label}</p>
                        <b className="mt-1 block text-base text-white">
                            {value}
                        </b>
                    </article>
                ))}
            </section>
            <nav
                aria-label="Client profile sections"
                className="flex gap-1 overflow-x-auto border-b border-white/10"
            >
                {tabs.map((item) => (
                    <button
                        key={item}
                        onClick={() => {
                            setTab(item);
                            setNotice("");
                        }}
                        className={`shrink-0 border-b-2 px-3 py-2.5 text-xs transition-colors ${tab === item ? "border-[#00e5bf] text-white" : "border-transparent text-slate-500 hover:text-slate-200"}`}
                    >
                        {item}
                    </button>
                ))}
            </nav>
            {notice && (
                <p
                    role="status"
                    className="rounded-lg border border-[#00e5bf]/20 bg-[#00e5bf]/[.06] p-3 text-xs text-[#9af5e6]"
                >
                    {notice}
                </p>
            )}

            {tab === "Overview" && (
                <div className="grid gap-3 lg:grid-cols-2">
                    <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                        <h2 className="text-sm font-semibold text-white">
                            Organization & business
                        </h2>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            {[
                                ["Client type", client.type],
                                ["Industry", client.industry],
                                ["Website", client.website],
                                ["Organization size", client.organizationSize],
                                [
                                    "Business address",
                                    [
                                        client.businessAddress,
                                        client.city,
                                        client.country,
                                    ]
                                        .filter(Boolean)
                                        .join(", "),
                                ],
                                [
                                    "Business description",
                                    client.businessDescription,
                                ],
                                ["Products / services", client.offerings],
                                ["Requirements", client.requirements],
                                ["Business goals", client.goals],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-[10px] uppercase tracking-wide text-slate-500">
                                        {label}
                                    </p>
                                    <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-200">
                                        {value || "Not provided"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>
                    <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                        <h2 className="text-sm font-semibold text-white">
                            Contact & internal information
                        </h2>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            {[
                                [
                                    "Primary contact",
                                    client.contactPerson || client.name,
                                ],
                                ["Designation", client.designation],
                                ["Email", client.email],
                                ["Phone", client.phone],
                                ["WhatsApp", client.whatsapp],
                                ["Alternative email", client.alternativeEmail],
                                ["Source", client.source],
                                [
                                    "Assigned team member",
                                    client.assignedTeamMember,
                                ],
                                ["Client since", client.clientSince],
                                ["Internal notes", client.internalNotes],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-[10px] uppercase tracking-wide text-slate-500">
                                        {label}
                                    </p>
                                    <p className="mt-1 whitespace-pre-wrap text-xs text-slate-200">
                                        {value || "Not provided"}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <details className="mt-5 rounded-lg border border-white/10 bg-white/[.02] p-3">
                            <summary className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-200">
                                <Shield size={14} className="text-amber-300" />
                                Confidential billing & financial details
                            </summary>
                            <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                {[
                                    ["Billing address", client.billingAddress],
                                    [
                                        "Tax / registration number",
                                        client.taxNumber,
                                    ],
                                    [
                                        "Payment preferences",
                                        client.paymentPreferences,
                                    ],
                                    ["Default currency", client.currency],
                                    ["Bank name", client.bankName],
                                    ["Account title", client.bankAccountTitle],
                                    [
                                        "Bank account / IBAN",
                                        client.bankAccount
                                            ? `•••• ${client.bankAccount.slice(-4)}`
                                            : "Not provided",
                                    ],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <p className="text-[10px] uppercase tracking-wide text-slate-500">
                                            {label}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-200">
                                            {value || "Not provided"}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </details>
                    </section>
                </div>
            )}

            {tab === "Client Accounts" && (
                <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-slate-400">
                            Each account represents a distinct contracted
                            service relationship.
                        </p>
                        <Link
                            href={`/dashboard/clients/${client.id}/accounts/create`}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-white hover:bg-white/5"
                        >
                            <Plus size={14} />
                            Create account
                        </Link>
                    </div>
                    {accounts.map((account) => (
                        <Link
                            key={account.id}
                            href={`/dashboard/clients/${client.id}/accounts/${account.id}`}
                            className="rounded-xl border border-white/10 bg-[#101010] p-4 transition-colors hover:border-white/20"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <p className="text-[10px] uppercase tracking-wide text-[#00e5bf]">
                                        {account.reference} · {account.type}
                                    </p>
                                    <h2 className="mt-1 font-semibold text-white">
                                        {account.name}
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-400">
                                        {account.services.join(" · ")}
                                    </p>
                                </div>
                                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-slate-300">
                                    {account.status}
                                </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-500">
                                <span>
                                    Manager:{" "}
                                    {account.accountManager || "Unassigned"}
                                </span>
                                <span>
                                    {
                                        projects.filter(
                                            (project) =>
                                                project.accountId ===
                                                account.id,
                                        ).length
                                    }{" "}
                                    projects
                                </span>
                                <span>
                                    Renews: {account.renewalDate || "—"}
                                </span>
                            </div>
                        </Link>
                    ))}
                    {accounts.length === 0 && (
                        <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-slate-500">
                            No client accounts yet. Create one when a service
                            relationship is agreed.
                        </p>
                    )}
                </div>
            )}

            {tab === "Projects" && (
                <div className="grid gap-3">
                    {projects.map((project) => (
                        <Link
                            key={project.id}
                            href={`/dashboard/clients/${client.id}/accounts/${project.accountId}#project-${project.id}`}
                            className="rounded-xl border border-white/10 bg-[#101010] p-4 hover:border-white/20"
                        >
                            <div className="flex justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-semibold text-white">
                                        {project.name}
                                    </h2>
                                    <p className="mt-1 text-xs text-slate-400">
                                        {data.accounts.find(
                                            (account) =>
                                                account.id ===
                                                project.accountId,
                                        )?.name || "Account"}{" "}
                                        · {project.type}
                                    </p>
                                </div>
                                <span className="text-xs text-slate-300">
                                    {project.status}
                                </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                                {project.services.map((service) => (
                                    <span
                                        key={service}
                                        className="rounded-full bg-white/[.05] px-2 py-1 text-[10px] text-slate-400"
                                    >
                                        {service}
                                    </span>
                                ))}
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {tab === "Invoices" && (
                <div className="rounded-xl border border-white/10 bg-[#101010] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-semibold text-white">
                                Invoice history
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Mock financial records and invoices linked from
                                the existing Invoice module.
                            </p>
                        </div>
                        <button
                            onClick={() => void openLinker("invoice")}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-white"
                        >
                            <ExternalLink size={13} />
                            Link saved invoice
                        </button>
                    </div>
                    {linkType === "invoice" && (
                        <div className="mt-4 grid gap-2 rounded-lg border border-white/10 bg-white/[.02] p-3 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
                            <label>
                                <span className="mb-1 block text-[10px] text-slate-500">
                                    Saved invoice
                                </span>
                                <select
                                    className={inputClass}
                                    value={externalId}
                                    onChange={(event) =>
                                        setExternalId(event.target.value)
                                    }
                                >
                                    <option value="">Select invoice…</option>
                                    {savedInvoices.map((item, index) => (
                                        <option
                                            key={`${item.details.invoiceNumber}-${index}`}
                                            value={index}
                                        >
                                            {item.details.invoiceNumber} ·{" "}
                                            {item.receiver.name} ·{" "}
                                            {money(
                                                item.details.totalAmount,
                                                item.details.currency,
                                            )}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                <span className="mb-1 block text-[10px] text-slate-500">
                                    Client account
                                </span>
                                <select
                                    className={inputClass}
                                    value={accountId}
                                    onChange={(event) => {
                                        setAccountId(event.target.value);
                                        setProjectId("");
                                    }}
                                >
                                    <option value="">No account</option>
                                    {accounts.map((account) => (
                                        <option
                                            key={account.id}
                                            value={account.id}
                                        >
                                            {account.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                <span className="mb-1 block text-[10px] text-slate-500">
                                    Project
                                </span>
                                <select
                                    className={inputClass}
                                    value={projectId}
                                    onChange={(event) =>
                                        setProjectId(event.target.value)
                                    }
                                >
                                    <option value="">No project</option>
                                    {projects
                                        .filter(
                                            (project) =>
                                                !accountId ||
                                                project.accountId === accountId,
                                        )
                                        .map((project) => (
                                            <option
                                                key={project.id}
                                                value={project.id}
                                            >
                                                {project.name}
                                            </option>
                                        ))}
                                </select>
                            </label>
                            <div className="flex items-end gap-2">
                                <button
                                    disabled={!externalId}
                                    onClick={() => void linkExternalDocument()}
                                    className="rounded-lg bg-[#00e5bf] px-3 py-2 text-xs font-semibold text-[#05120f] disabled:opacity-50"
                                >
                                    Link
                                </button>
                                <button
                                    onClick={() => setLinkType("")}
                                    className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"
                                >
                                    Cancel
                                </button>
                            </div>
                            {savedInvoices.length === 0 && (
                                <p className="text-xs text-amber-200 sm:col-span-4">
                                    No saved invoices were found. Create and
                                    save an invoice first, then link it here.
                                </p>
                            )}
                        </div>
                    )}
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left text-xs">
                            <thead className="text-[10px] uppercase text-slate-500">
                                <tr>
                                    <th className="py-2">Invoice</th>
                                    <th>Date</th>
                                    <th>Due</th>
                                    <th>Account / Project</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoices.map((invoice) => (
                                    <tr
                                        key={invoice.id}
                                        className="border-t border-white/[.06]"
                                    >
                                        <td className="py-3 text-slate-200">
                                            {invoice.number}
                                        </td>
                                        <td className="text-slate-400">
                                            {invoice.date}
                                        </td>
                                        <td className="text-slate-400">
                                            {invoice.dueDate}
                                        </td>
                                        <td className="text-slate-400">
                                            {data.accounts.find(
                                                (item) =>
                                                    item.id ===
                                                    invoice.accountId,
                                            )?.name || "—"}
                                            <span className="block text-[10px]">
                                                {projects.find(
                                                    (item) =>
                                                        item.id ===
                                                        invoice.projectId,
                                                )?.name || "—"}
                                            </span>
                                        </td>
                                        <td className="text-slate-200">
                                            {money(
                                                invoice.amount,
                                                invoice.currency,
                                            )}
                                        </td>
                                        <td className="text-slate-300">
                                            {invoice.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {invoices.length === 0 && (
                            <p className="py-6 text-center text-xs text-slate-500">
                                No invoices are linked to this client.
                            </p>
                        )}
                    </div>
                </div>
            )}

            {tab === "Quotations" && (
                <div className="rounded-xl border border-white/10 bg-[#101010] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-sm font-semibold text-white">
                                Quotation history
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Mock records and saved quotations linked from
                                the existing Quotation module.
                            </p>
                        </div>
                        <button
                            onClick={() => void openLinker("quotation")}
                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-white"
                        >
                            <ExternalLink size={13} />
                            Link saved quotation
                        </button>
                    </div>
                    {linkType === "quotation" && (
                        <div className="mt-4 grid gap-2 rounded-lg border border-white/10 bg-white/[.02] p-3 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
                            <label>
                                <span className="mb-1 block text-[10px] text-slate-500">
                                    Saved quotation
                                </span>
                                <select
                                    className={inputClass}
                                    value={externalId}
                                    onChange={(event) =>
                                        setExternalId(event.target.value)
                                    }
                                >
                                    <option value="">Select quotation…</option>
                                    {savedQuotations.map((item, index) => (
                                        <option
                                            key={`${item.quotationNumber}-${index}`}
                                            value={index}
                                        >
                                            {item.quotationNumber} ·{" "}
                                            {item.client.name} ·{" "}
                                            {money(
                                                calculateQuotation(item).total,
                                                item.pricing.currency,
                                            )}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                <span className="mb-1 block text-[10px] text-slate-500">
                                    Client account
                                </span>
                                <select
                                    className={inputClass}
                                    value={accountId}
                                    onChange={(event) => {
                                        setAccountId(event.target.value);
                                        setProjectId("");
                                    }}
                                >
                                    <option value="">No account</option>
                                    {accounts.map((account) => (
                                        <option
                                            key={account.id}
                                            value={account.id}
                                        >
                                            {account.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                <span className="mb-1 block text-[10px] text-slate-500">
                                    Project
                                </span>
                                <select
                                    className={inputClass}
                                    value={projectId}
                                    onChange={(event) =>
                                        setProjectId(event.target.value)
                                    }
                                >
                                    <option value="">No project</option>
                                    {projects
                                        .filter(
                                            (project) =>
                                                !accountId ||
                                                project.accountId === accountId,
                                        )
                                        .map((project) => (
                                            <option
                                                key={project.id}
                                                value={project.id}
                                            >
                                                {project.name}
                                            </option>
                                        ))}
                                </select>
                            </label>
                            <div className="flex items-end gap-2">
                                <button
                                    disabled={!externalId}
                                    onClick={() => void linkExternalDocument()}
                                    className="rounded-lg bg-[#00e5bf] px-3 py-2 text-xs font-semibold text-[#05120f] disabled:opacity-50"
                                >
                                    Link
                                </button>
                                <button
                                    onClick={() => setLinkType("")}
                                    className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"
                                >
                                    Cancel
                                </button>
                            </div>
                            {savedQuotations.length === 0 && (
                                <p className="text-xs text-amber-200 sm:col-span-4">
                                    No saved quotations were found. Save a
                                    quotation first, then link it here.
                                </p>
                            )}
                        </div>
                    )}
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[620px] text-left text-xs">
                            <thead className="text-[10px] uppercase text-slate-500">
                                <tr>
                                    <th className="py-2">Quotation</th>
                                    <th>Issued</th>
                                    <th>Expires</th>
                                    <th>Account / Project</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quotations.map((quotation) => (
                                    <tr
                                        key={quotation.id}
                                        className="border-t border-white/[.06]"
                                    >
                                        <td className="py-3 text-slate-200">
                                            {quotation.number}
                                        </td>
                                        <td className="text-slate-400">
                                            {quotation.issueDate}
                                        </td>
                                        <td className="text-slate-400">
                                            {quotation.expiryDate}
                                        </td>
                                        <td className="text-slate-400">
                                            {data.accounts.find(
                                                (item) =>
                                                    item.id ===
                                                    quotation.accountId,
                                            )?.name || "—"}
                                            <span className="block text-[10px]">
                                                {projects.find(
                                                    (item) =>
                                                        item.id ===
                                                        quotation.projectId,
                                                )?.name || "—"}
                                            </span>
                                        </td>
                                        <td className="text-slate-200">
                                            {money(
                                                quotation.amount,
                                                quotation.currency,
                                            )}
                                        </td>
                                        <td className="text-slate-300">
                                            {quotation.status}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {quotations.length === 0 && (
                            <p className="py-6 text-center text-xs text-slate-500">
                                No quotations are linked to this client.
                            </p>
                        )}
                    </div>
                </div>
            )}

            {tab === "Contracts & Documents" && (
                <div className="grid gap-3 lg:grid-cols-2">
                    <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                        <h2 className="text-sm font-semibold text-white">
                            Contracts
                        </h2>
                        <div className="mt-3 flex flex-col gap-2">
                            {contracts.map((contract) => (
                                <article
                                    key={contract.id}
                                    className="rounded-lg border border-white/[.07] p-3"
                                >
                                    <div className="flex justify-between gap-2">
                                        <div>
                                            <b className="text-xs text-slate-200">
                                                {contract.title}
                                            </b>
                                            <p className="mt-1 text-[10px] text-slate-500">
                                                {contract.number} ·{" "}
                                                {contract.status}
                                            </p>
                                        </div>
                                        <span className="text-xs text-slate-200">
                                            {money(
                                                contract.value,
                                                contract.currency,
                                            )}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-[10px] text-slate-500">
                                        {contract.startDate} –{" "}
                                        {contract.endDate} ·{" "}
                                        {contract.paymentTerms}
                                    </p>
                                    <p className="mt-1 text-[10px] text-[#00e5bf]">
                                        {contract.documentReference}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </section>
                    <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                        <h2 className="text-sm font-semibold text-white">
                            Client document references
                        </h2>
                        <div className="mt-3 flex flex-col gap-2">
                            {client.documents.map((document) => (
                                <article
                                    key={document.id}
                                    className="rounded-lg border border-white/[.07] p-3"
                                >
                                    <p className="text-xs font-medium text-slate-200">
                                        {document.name}
                                    </p>
                                    <p className="mt-1 text-[10px] text-slate-500">
                                        {document.type} · {document.reference} ·{" "}
                                        {document.addedAt}
                                    </p>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>
            )}

            {tab === "Activity History" && (
                <div className="rounded-xl border border-white/10 bg-[#101010] p-4">
                    <h2 className="text-sm font-semibold text-white">
                        Activity history
                    </h2>
                    <div className="mt-4 flex flex-col">
                        {activities.map((activity) => (
                            <article
                                key={activity.id}
                                className="relative border-l border-white/10 pb-5 pl-5 last:pb-0"
                            >
                                <span className="absolute -left-[5px] top-1 size-2 rounded-full bg-[#00e5bf]" />
                                <p className="text-xs font-medium text-slate-200">
                                    {activity.title}
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    {activity.detail}
                                </p>
                                <time className="mt-1 block text-[10px] text-slate-600">
                                    {activity.date}
                                </time>
                            </article>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
