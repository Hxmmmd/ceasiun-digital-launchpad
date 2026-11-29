"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Lead = {
    id: string;
    ownerId: string | null;
    stage: string;
    temperature: string;
    estimatedBudget: string | null;
    expectedValue: string | null;
    currency: string | null;
    expectedCloseDate: string | null;
    notes: string | null;
    lostReason: string | null;
    owner: { id: string; name: string } | null;
    organization: { id: string; name: string } | null;
    clientAccount: { id: string } | null;
    inquiry: {
        id: string;
        name: string;
        email: string;
        companyName: string | null;
        services: string[];
        description: string;
    };
};
type FollowUp = {
    id: string;
    title: string;
    dueAt: string;
    status: string;
    leadId: string | null;
    inquiryId: string | null;
    lead?: { inquiry: { name: string; companyName: string | null } } | null;
    inquiry?: { name: string; companyName: string | null } | null;
};

const stages = [
    "New",
    "Contacted",
    "Qualified",
    "Discovery",
    "Proposal Sent",
    "Negotiation",
    "Won",
    "Lost",
    "On Hold",
];
const temperatures = ["Cold", "Warm", "Hot"];
const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2 text-sm text-white outline-none focus:border-[#00e5bf]";

async function parseResponse(response: Response) {
    const body = await response.json().catch(() => null);
    if (!response.ok)
        throw new Error(body?.error || `Request failed (${response.status}).`);
    return body;
}

export default function LeadsWorkspace() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [followUps, setFollowUps] = useState<FollowUp[]>([]);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [selectedLeadId, setSelectedLeadId] = useState("");
    const [followUpTitle, setFollowUpTitle] = useState("");
    const [followUpDate, setFollowUpDate] = useState("");
    const [search, setSearch] = useState("");
    const [assignees, setAssignees] = useState<
        Array<{ id: string; name: string }>
    >([]);

    const refresh = useCallback(async () => {
        try {
            const [leadResult, followUpResult] = await Promise.all([
                fetch("/api/team/crm/leads", { cache: "no-store" }).then(
                    parseResponse,
                ),
                fetch("/api/team/crm/follow-ups", { cache: "no-store" }).then(
                    parseResponse,
                ),
            ]);
            setLeads(Array.isArray(leadResult.leads) ? leadResult.leads : []);
            setFollowUps(
                Array.isArray(followUpResult.followUps)
                    ? followUpResult.followUps
                    : [],
            );
            setError("");
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "CRM data could not be loaded.",
            );
        } finally {
            setReady(true);
        }
    }, []);
    useEffect(() => {
        void refresh();
    }, [refresh]);
    useEffect(() => {
        fetch("/api/team/crm/assignees", { cache: "no-store" })
            .then(async (response) => (response.ok ? response.json() : null))
            .then((result) =>
                setAssignees(Array.isArray(result?.users) ? result.users : []),
            )
            .catch(() => setAssignees([]));
    }, []);

    const visibleLeads = useMemo(
        () =>
            leads.filter((lead) =>
                `${lead.inquiry.name} ${lead.inquiry.companyName || ""} ${lead.inquiry.email} ${lead.stage}`
                    .toLowerCase()
                    .includes(search.toLowerCase()),
            ),
        [leads, search],
    );
    const selectedLead = leads.find((lead) => lead.id === selectedLeadId);
    const openFollowUps = followUps.filter((item) => item.status === "Open");
    const overdueCount = openFollowUps.filter(
        (item) => new Date(item.dueAt).getTime() < Date.now(),
    ).length;

    const updateLead = async (lead: Lead, changes: Record<string, unknown>) => {
        setError("");
        try {
            const result = await fetch(`/api/team/crm/leads/${lead.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(changes),
            }).then(parseResponse);
            setLeads((current) =>
                current.map((item) =>
                    item.id === lead.id ? { ...item, ...result.lead } : item,
                ),
            );
            setNotice("Lead updated.");
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Lead could not be updated.",
            );
        }
    };
    const convertLead = async (lead: Lead) => {
        try {
            const result = await fetch(
                `/api/team/crm/leads/${lead.id}/convert`,
                { method: "POST" },
            ).then(parseResponse);
            setLeads((current) =>
                current.map((item) =>
                    item.id === lead.id
                        ? { ...item, clientAccount: result.clientAccount }
                        : item,
                ),
            );
            setNotice(
                `${lead.organization?.name || lead.inquiry.companyName || lead.inquiry.name} is now a client.`,
            );
            setError("");
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Lead could not be converted.",
            );
        }
    };
    const createFollowUp = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedLead || !followUpTitle.trim() || !followUpDate) return;
        try {
            await fetch("/api/team/crm/follow-ups", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    leadId: selectedLead.id,
                    title: followUpTitle,
                    dueAt: new Date(followUpDate).toISOString(),
                }),
            }).then(parseResponse);
            setFollowUpTitle("");
            setFollowUpDate("");
            setNotice("Follow-up added.");
            await refresh();
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Follow-up could not be added.",
            );
        }
    };
    const completeFollowUp = async (item: FollowUp) => {
        try {
            await fetch(`/api/team/crm/follow-ups/${item.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "Completed" }),
            }).then(parseResponse);
            await refresh();
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Follow-up could not be completed.",
            );
        }
    };

    if (!ready)
        return <div className="p-8 text-sm text-slate-400">Loading leads…</div>;
    return (
        <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-3 py-5 @3xl:px-6">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                        Relationship workspace
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-white">
                        Lead pipeline
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Manage sales stage, lead temperature, and the next
                        follow-up.
                    </p>
                </div>
                <input
                    aria-label="Search leads"
                    className={`${inputClass} max-w-xs`}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search leads"
                />
            </header>
            {error && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-400/20 bg-red-400/[.06] p-3 text-xs text-red-200"
                >
                    {error}
                </p>
            )}
            {notice && (
                <p
                    role="status"
                    className="rounded-lg border border-[#00e5bf]/20 bg-[#00e5bf]/[.06] p-3 text-xs text-[#9af5e6]"
                >
                    {notice}
                </p>
            )}
            <section className="grid gap-3 sm:grid-cols-3">
                {[
                    ["All leads", leads.length],
                    [
                        "Hot leads",
                        leads.filter((lead) => lead.temperature === "Hot")
                            .length,
                    ],
                    ["Overdue follow-ups", overdueCount],
                ].map(([label, value]) => (
                    <article
                        key={String(label)}
                        className="rounded-xl border border-white/10 bg-[#101010] p-4"
                    >
                        <p className="text-xs text-slate-400">{label}</p>
                        <strong className="mt-2 block text-2xl text-white">
                            {value}
                        </strong>
                    </article>
                ))}
            </section>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,.75fr)]">
                <section className="overflow-hidden rounded-xl border border-white/10 bg-[#101010]">
                    <div className="border-b border-white/10 p-4 text-sm font-medium text-white">
                        Pipeline
                    </div>
                    <div className="divide-y divide-white/[.06]">
                        {visibleLeads.map((lead) => (
                            <article
                                key={lead.id}
                                className={`p-4 ${selectedLeadId === lead.id ? "bg-white/[.035]" : ""}`}
                            >
                                <button
                                    className="block w-full text-left"
                                    onClick={() => setSelectedLeadId(lead.id)}
                                >
                                    <span className="font-medium text-white">
                                        {lead.organization?.name ||
                                            lead.inquiry.companyName ||
                                            lead.inquiry.name}
                                    </span>
                                    <span className="mt-1 block text-xs text-slate-400">
                                        {lead.inquiry.name} ·{" "}
                                        {lead.inquiry.email} ·{" "}
                                        {lead.inquiry.services.join(", ") ||
                                            "Service not specified"}
                                    </span>
                                </button>
                                <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_150px]">
                                    <label className="text-[10px] uppercase tracking-wide text-slate-500">
                                        Stage
                                        <select
                                            aria-label={`Stage for ${lead.inquiry.name}`}
                                            className={`${inputClass} mt-1 normal-case tracking-normal`}
                                            value={lead.stage}
                                            onChange={(event) =>
                                                void updateLead(lead, {
                                                    stage: event.target.value,
                                                })
                                            }
                                        >
                                            {stages.map((stage) => (
                                                <option key={stage}>
                                                    {stage}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <label className="text-[10px] uppercase tracking-wide text-slate-500">
                                        Temperature
                                        <select
                                            aria-label={`Temperature for ${lead.inquiry.name}`}
                                            className={`${inputClass} mt-1 normal-case tracking-normal`}
                                            value={lead.temperature}
                                            onChange={(event) =>
                                                void updateLead(lead, {
                                                    temperature:
                                                        event.target.value,
                                                })
                                            }
                                        >
                                            {temperatures.map((temperature) => (
                                                <option key={temperature}>
                                                    {temperature}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>
                                {lead.stage === "Lost" && (
                                    <label className="mt-3 block text-[10px] uppercase tracking-wide text-slate-500">
                                        Lost reason
                                        <textarea
                                            className={`${inputClass} mt-1 normal-case tracking-normal`}
                                            defaultValue={lead.lostReason || ""}
                                            onBlur={(event) =>
                                                void updateLead(lead, {
                                                    lostReason:
                                                        event.target.value,
                                                })
                                            }
                                            placeholder="Why was the opportunity lost?"
                                        />
                                    </label>
                                )}
                                {selectedLeadId === lead.id && (
                                    <div className="mt-3 grid gap-2 border-t border-white/[.06] pt-3 sm:grid-cols-2">
                                        {assignees.length > 0 && (
                                            <label className="text-[10px] uppercase tracking-wide text-slate-500">
                                                Owner
                                                <select
                                                    className={`${inputClass} mt-1 normal-case tracking-normal`}
                                                    value={lead.ownerId || ""}
                                                    onChange={(event) =>
                                                        void updateLead(lead, {
                                                            ownerId:
                                                                event.target
                                                                    .value ||
                                                                null,
                                                        })
                                                    }
                                                >
                                                    <option value="">
                                                        Unassigned
                                                    </option>
                                                    {assignees.map((user) => (
                                                        <option
                                                            key={user.id}
                                                            value={user.id}
                                                        >
                                                            {user.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </label>
                                        )}
                                        <label className="text-[10px] uppercase tracking-wide text-slate-500">
                                            Expected budget
                                            <input
                                                className={`${inputClass} mt-1 normal-case tracking-normal`}
                                                defaultValue={
                                                    lead.estimatedBudget || ""
                                                }
                                                onBlur={(event) =>
                                                    void updateLead(lead, {
                                                        estimatedBudget:
                                                            event.target
                                                                .value || null,
                                                    })
                                                }
                                                placeholder="Budget range"
                                            />
                                        </label>
                                        <label className="text-[10px] uppercase tracking-wide text-slate-500">
                                            Expected value
                                            <input
                                                className={`${inputClass} mt-1 normal-case tracking-normal`}
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                defaultValue={
                                                    lead.expectedValue || ""
                                                }
                                                onBlur={(event) =>
                                                    void updateLead(lead, {
                                                        expectedValue: event
                                                            .target.value
                                                            ? Number(
                                                                  event.target
                                                                      .value,
                                                              )
                                                            : null,
                                                    })
                                                }
                                                placeholder="0.00"
                                            />
                                        </label>
                                        <label className="text-[10px] uppercase tracking-wide text-slate-500">
                                            Currency
                                            <input
                                                className={`${inputClass} mt-1 normal-case tracking-normal uppercase`}
                                                maxLength={3}
                                                defaultValue={
                                                    lead.currency || ""
                                                }
                                                onBlur={(event) =>
                                                    void updateLead(lead, {
                                                        currency:
                                                            event.target.value.toUpperCase() ||
                                                            undefined,
                                                    })
                                                }
                                                placeholder="USD"
                                            />
                                        </label>
                                        <label className="text-[10px] uppercase tracking-wide text-slate-500">
                                            Expected close
                                            <input
                                                className={`${inputClass} mt-1 normal-case tracking-normal`}
                                                type="date"
                                                defaultValue={
                                                    lead.expectedCloseDate?.slice(
                                                        0,
                                                        10,
                                                    ) || ""
                                                }
                                                onBlur={(event) =>
                                                    void updateLead(lead, {
                                                        expectedCloseDate: event
                                                            .target.value
                                                            ? new Date(
                                                                  `${event.target.value}T12:00:00`,
                                                              ).toISOString()
                                                            : null,
                                                    })
                                                }
                                            />
                                        </label>
                                        <label className="text-[10px] uppercase tracking-wide text-slate-500 sm:col-span-2">
                                            Lead notes
                                            <textarea
                                                className={`${inputClass} mt-1 normal-case tracking-normal`}
                                                defaultValue={lead.notes || ""}
                                                onBlur={(event) =>
                                                    void updateLead(lead, {
                                                        notes:
                                                            event.target
                                                                .value || null,
                                                    })
                                                }
                                                placeholder="Sales context, meetings, next steps"
                                            />
                                        </label>
                                    </div>
                                )}
                            </article>
                        ))}
                        {visibleLeads.length === 0 && (
                            <p className="p-8 text-center text-sm text-slate-500">
                                No leads match your search.
                            </p>
                        )}
                    </div>
                </section>
                <aside className="flex flex-col gap-4">
                    <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                        <h2 className="text-sm font-medium text-white">
                            Follow-ups
                        </h2>
                        <p className="mt-1 text-xs text-slate-400">
                            Upcoming actions assigned to you and your team.
                        </p>
                        <div className="mt-3 space-y-2">
                            {openFollowUps.slice(0, 8).map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-2 rounded-lg bg-white/[.03] p-3"
                                >
                                    <div>
                                        <p className="text-xs text-white">
                                            {item.title}
                                        </p>
                                        <p className="mt-1 text-[10px] text-slate-500">
                                            {item.lead?.inquiry.companyName ||
                                                item.lead?.inquiry.name ||
                                                item.inquiry?.companyName ||
                                                item.inquiry?.name}{" "}
                                            ·{" "}
                                            {new Date(
                                                item.dueAt,
                                            ).toLocaleString()}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() =>
                                            void completeFollowUp(item)
                                        }
                                        className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-slate-300"
                                    >
                                        Done
                                    </button>
                                </div>
                            ))}
                            {openFollowUps.length === 0 && (
                                <p className="py-3 text-xs text-slate-500">
                                    No open follow-ups.
                                </p>
                            )}
                        </div>
                    </section>
                    <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                        <h2 className="text-sm font-medium text-white">
                            Next action
                        </h2>
                        <label className="mt-3 block text-xs text-slate-400">
                            Lead
                            <select
                                className={`${inputClass} mt-1`}
                                value={selectedLeadId}
                                onChange={(event) =>
                                    setSelectedLeadId(event.target.value)
                                }
                            >
                                <option value="">Choose a lead</option>
                                {leads.map((lead) => (
                                    <option key={lead.id} value={lead.id}>
                                        {lead.organization?.name ||
                                            lead.inquiry.companyName ||
                                            lead.inquiry.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <form
                            className="mt-3 grid gap-2"
                            onSubmit={createFollowUp}
                        >
                            <input
                                className={inputClass}
                                value={followUpTitle}
                                onChange={(event) =>
                                    setFollowUpTitle(event.target.value)
                                }
                                placeholder="Call, meeting, or reminder"
                                required
                            />
                            <input
                                className={inputClass}
                                type="datetime-local"
                                value={followUpDate}
                                onChange={(event) =>
                                    setFollowUpDate(event.target.value)
                                }
                                required
                            />
                            <button
                                disabled={!selectedLead}
                                className="rounded-lg bg-[#00e5bf] px-3 py-2 text-xs font-semibold text-[#06130f] disabled:opacity-40"
                            >
                                Add follow-up
                            </button>
                        </form>
                    </section>
                    {selectedLead && (
                        <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                            <h2 className="text-sm font-medium text-white">
                                Client conversion
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                A lead must be Won before creating its client
                                account.
                            </p>
                            <button
                                disabled={
                                    selectedLead.stage !== "Won" ||
                                    Boolean(selectedLead.clientAccount)
                                }
                                onClick={() => void convertLead(selectedLead)}
                                className="mt-3 w-full rounded-lg bg-white/[.08] px-3 py-2 text-xs font-medium text-white disabled:opacity-40"
                            >
                                {selectedLead.clientAccount
                                    ? "Client account created"
                                    : "Convert Won lead to client"}
                            </button>
                        </section>
                    )}
                </aside>
            </div>
        </main>
    );
}
