"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    BriefcaseBusiness,
    ChevronLeft,
    ChevronRight,
    Clipboard,
    Download,
    ExternalLink,
    Mail,
    MessageSquareText,
    Search,
    UserRoundCheck,
    X,
} from "lucide-react";
import {
    JOB_APPLICATION_UPDATE_EVENT,
    loadClientInquiries,
    loadJobApplications,
    saveJobApplications,
    type InquiryRecord,
    type InquiryStatus,
    type JobApplication,
    type JobApplicationStatus,
} from "@/lib/team-inquiries";
import CrmLegacyImportPanel from "../crm/CrmLegacyImportPanel";

const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#00e5bf]";
const inquiryStatuses: InquiryStatus[] = [
    "New",
    "Under Review",
    "Contacted",
    "Quotation Sent",
    "Converted",
    "Rejected",
];
const applicationStatuses: JobApplicationStatus[] = [
    "New",
    "Reviewing",
    "Shortlisted",
    "Interview",
    "Hired",
    "Rejected",
];
const tabs = ["Client Inquiries", "Job Applications"] as const;
type WorkspaceTab = (typeof tabs)[number];

function normalizeText(value: string) {
    return value.trim().toLowerCase();
}

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleDateString(undefined, {
              day: "2-digit",
              month: "short",
              year: "numeric",
          });
}

function dateTime(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
          });
}

function useLocalInquiryData() {
    const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
    const [applications, setApplications] = useState<JobApplication[]>([]);
    const [ready, setReady] = useState(false);

    const [loadError, setLoadError] = useState("");
    const refreshInquiries = useCallback(async () => {
        try {
            const response = await fetch("/api/team/crm/inquiries", { cache: "no-store" });
            const result = await response.json().catch(() => null);
            if (!response.ok) throw new Error(result?.error || "Inquiries could not be loaded.");
            setInquiries(Array.isArray(result.inquiries) ? result.inquiries : []);
            setLoadError("");
        } catch (error) {
            setLoadError(error instanceof Error ? error.message : "Inquiries could not be loaded.");
        }
    }, []);
    const refreshApplications = useCallback(
        () => setApplications(loadJobApplications()),
        [],
    );

    useEffect(() => {
        void refreshInquiries().finally(() => setReady(true));
        refreshApplications();
        const onApplications = () => refreshApplications();
        window.addEventListener(JOB_APPLICATION_UPDATE_EVENT, onApplications);
        window.addEventListener("storage", onApplications);
        return () => {
            window.removeEventListener(
                JOB_APPLICATION_UPDATE_EVENT,
                onApplications,
            );
            window.removeEventListener("storage", onApplications);
        };
    }, [refreshApplications, refreshInquiries]);

    return { inquiries, setInquiries, applications, setApplications, ready, loadError, refreshInquiries };
}

export default function InquiriesWorkspace() {
    const { inquiries, setInquiries, applications, setApplications, ready, loadError, refreshInquiries } =
        useLocalInquiryData();
    const [tab, setTab] = useState<WorkspaceTab>("Client Inquiries");
    const [legacyInquiries, setLegacyInquiries] = useState<InquiryRecord[]>([]);
    const [assignees, setAssignees] = useState<Array<{ id: string; name: string }>>([]);
    const [inquiryQuery, setInquiryQuery] = useState("");
    const [inquiryStatus, setInquiryStatus] = useState("");
    const [inquiryService, setInquiryService] = useState("");
    const [inquirySort, setInquirySort] = useState("newest");
    const [inquiryPage, setInquiryPage] = useState(1);
    const [applicationQuery, setApplicationQuery] = useState("");
    const [applicationStatus, setApplicationStatus] = useState("");
    const [applicationPosition, setApplicationPosition] = useState("");
    const [applicationPage, setApplicationPage] = useState(1);

    useEffect(() => setLegacyInquiries(loadClientInquiries()), []);
    useEffect(() => {
        fetch("/api/team/crm/assignees", { cache: "no-store" })
            .then(async (response) => response.ok ? response.json() : null)
            .then((result) => setAssignees(Array.isArray(result?.users) ? result.users : []))
            .catch(() => setAssignees([]));
    }, []);
    const [selectedInquiry, setSelectedInquiry] = useState<string | null>(null);
    const [selectedApplication, setSelectedApplication] = useState<
        string | null
    >(null);
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");
    const pageSize = 7;

    const activeInquiry = inquiries.find((item) => item.id === selectedInquiry);
    const activeApplication = applications.find(
        (item) => item.id === selectedApplication,
    );
    const filteredInquiries = useMemo(() => {
        const query = normalizeText(inquiryQuery);
        return inquiries
            .filter((item) => {
                const fields = [
                    item.name,
                    item.company,
                    item.email,
                    item.phone,
                    ...item.services,
                    item.notes,
                ];
                return (
                    (!query ||
                        fields.some((field) =>
                            normalizeText(field).includes(query),
                        )) &&
                    (!inquiryStatus || item.status === inquiryStatus) &&
                    (!inquiryService || item.services.includes(inquiryService))
                );
            })
            .sort((a, b) =>
                inquirySort === "name"
                    ? a.name.localeCompare(b.name)
                    : inquirySort === "oldest"
                      ? a.created_at.localeCompare(b.created_at)
                      : b.created_at.localeCompare(a.created_at),
            );
    }, [inquiries, inquiryQuery, inquiryService, inquirySort, inquiryStatus]);

    const filteredApplications = useMemo(() => {
        const query = normalizeText(applicationQuery);
        return applications
            .filter((item) => {
                const fields = [
                    item.applicantName,
                    item.position,
                    item.email,
                    item.phone,
                ];
                return (
                    (!query ||
                        fields.some((field) =>
                            normalizeText(field).includes(query),
                        )) &&
                    (!applicationPosition ||
                        item.position === applicationPosition) &&
                    (!applicationStatus || item.status === applicationStatus)
                );
            })
            .sort((a, b) => b.applicationDate.localeCompare(a.applicationDate));
    }, [
        applications,
        applicationPosition,
        applicationQuery,
        applicationStatus,
    ]);

    const inquiryPages = Math.max(
        1,
        Math.ceil(filteredInquiries.length / pageSize),
    );
    const applicationPages = Math.max(
        1,
        Math.ceil(filteredApplications.length / pageSize),
    );
    const visibleInquiries = filteredInquiries.slice(
        (inquiryPage - 1) * pageSize,
        inquiryPage * pageSize,
    );
    const visibleApplications = filteredApplications.slice(
        (applicationPage - 1) * pageSize,
        applicationPage * pageSize,
    );
    const inquiryStats = [
        {
            label: "Total inquiries",
            value: inquiries.length,
            Icon: MessageSquareText,
        },
        {
            label: "New inquiries",
            value: inquiries.filter((item) => item.status === "New").length,
            Icon: Search,
        },
        {
            label: "Under review",
            value: inquiries.filter((item) => item.status === "Under Review")
                .length,
            Icon: Clipboard,
        },
        {
            label: "Quotations sent",
            value: inquiries.filter((item) => item.status === "Quotation Sent")
                .length,
            Icon: Mail,
        },
        {
            label: "Qualified leads",
            value: inquiries.filter((item) => item.status === "Converted")
                .length,
            Icon: UserRoundCheck,
        },
        {
            label: "Job applications",
            value: applications.length,
            Icon: BriefcaseBusiness,
        },
    ];

    const persistApplications = (next: JobApplication[]) => {
        setApplications(next);
        saveJobApplications(next);
    };
    const updateInquiry = async (id: string, patch: Partial<InquiryRecord>) => {
        setInquiries((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
        try {
            const response = await fetch(`/api/team/crm/inquiries/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(patch),
            });
            const result = await response.json().catch(() => null);
            if (!response.ok) throw new Error(result?.error || "Inquiry could not be updated.");
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Inquiry could not be updated.");
            void refreshInquiries();
        }
    };
    const updateApplication = (id: string, patch: Partial<JobApplication>) => {
        persistApplications(
            applications.map((item) =>
                item.id === id ? { ...item, ...patch } : item,
            ),
        );
    };
    const copyValue = async (value: string, label: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setNotice(`${label} copied.`);
            setError("");
        } catch {
            setError(`Could not copy ${label.toLowerCase()} in this browser.`);
        }
    };

    const qualifyInquiry = async (inquiry: InquiryRecord) => {
        try {
            const response = await fetch(`/api/team/crm/inquiries/${inquiry.id}/convert`, { method: "POST" });
            const result = await response.json().catch(() => null);
            if (!response.ok) throw new Error(result?.error || "Inquiry could not be qualified.");
            setInquiries((current) => current.map((item) => item.id === inquiry.id ? { ...item, status: "Converted" } : item));
            setNotice(`${inquiry.company || inquiry.name} qualified as a lead.`);
            setError("");
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Inquiry could not be qualified.");
        }
    };

    if (!ready)
        return (
            <div className="p-8 text-sm text-slate-400">Loading inquiries…</div>
        );

    return (
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-3 py-5 @3xl:px-6">
            <CrmLegacyImportPanel
                inquiries={legacyInquiries as unknown as Record<string, unknown>[]}
                clients={[]}
                snapshot={{ inquiries: legacyInquiries }}
            />
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                        Relationship workspace
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-white">
                        Inquiries
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Respond to new business leads and manage job
                        applications in one place.
                    </p>
                </div>
            </header>

            <section className="grid grid-cols-2 gap-2.5 @3xl:grid-cols-3 @5xl:grid-cols-6">
                {inquiryStats.map(({ label, value, Icon }) => (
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

            <nav
                aria-label="Inquiry workspace tabs"
                className="flex gap-1 border-b border-white/10"
            >
                {tabs.map((item) => (
                    <button
                        key={item}
                        onClick={() => {
                            setTab(item);
                            setNotice("");
                            setError("");
                        }}
                        className={`border-b-2 px-3 py-3 text-sm ${tab === item ? "border-[#00e5bf] text-white" : "border-transparent text-slate-500 hover:text-slate-200"}`}
                    >
                        {item}
                        {item === "Client Inquiries" && (
                            <span className="ml-2 rounded-full bg-white/[.06] px-2 py-0.5 text-[10px]">
                                {inquiries.length}
                            </span>
                        )}
                        {item === "Job Applications" && (
                            <span className="ml-2 rounded-full bg-white/[.06] px-2 py-0.5 text-[10px]">
                                {applications.length}
                            </span>
                        )}
                    </button>
                ))}
            </nav>

            {loadError && (
                <p role="alert" className="rounded-lg border border-red-400/20 bg-red-400/[.06] p-3 text-xs text-red-200">
                    {loadError}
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
            {error && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-400/20 bg-red-400/[.06] p-3 text-xs text-red-200"
                >
                    {error}
                </p>
            )}

            {tab === "Client Inquiries" ? (
                <section className="overflow-hidden rounded-xl border border-white/10 bg-[#101010]">
                    <div className="flex flex-wrap items-end gap-2 border-b border-white/10 p-3.5">
                        <label className="relative min-w-[220px] flex-1">
                            <span className="sr-only">Search inquiries</span>
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                            />
                            <input
                                className={`${inputClass} pl-9`}
                                placeholder="Search name, organization, email, service"
                                value={inquiryQuery}
                                onChange={(event) => {
                                    setInquiryQuery(event.target.value);
                                    setInquiryPage(1);
                                }}
                            />
                        </label>
                        <label>
                            <span className="sr-only">
                                Filter inquiry status
                            </span>
                            <select
                                className={inputClass}
                                value={inquiryStatus}
                                onChange={(event) => {
                                    setInquiryStatus(event.target.value);
                                    setInquiryPage(1);
                                }}
                            >
                                <option value="">All statuses</option>
                                {inquiryStatuses.map((status) => (
                                    <option key={status}>{status}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            <span className="sr-only">
                                Filter inquiries by service
                            </span>
                            <select
                                className={inputClass}
                                value={inquiryService}
                                onChange={(event) => {
                                    setInquiryService(event.target.value);
                                    setInquiryPage(1);
                                }}
                            >
                                <option value="">All services</option>
                                {Array.from(
                                    new Set(
                                        inquiries.flatMap(
                                            (item) => item.services,
                                        ),
                                    ),
                                )
                                    .sort()
                                    .map((service) => (
                                        <option key={service}>{service}</option>
                                    ))}
                            </select>
                        </label>
                        <label>
                            <span className="sr-only">Sort inquiries</span>
                            <select
                                className={inputClass}
                                value={inquirySort}
                                onChange={(event) =>
                                    setInquirySort(event.target.value)
                                }
                            >
                                <option value="newest">Newest first</option>
                                <option value="oldest">Oldest first</option>
                                <option value="name">Name A–Z</option>
                            </select>
                        </label>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1180px] border-collapse text-left">
                            <thead className="bg-white/[.025] text-[10px] uppercase tracking-wide text-slate-500">
                                <tr>
                                    {[
                                        "Name / Organization",
                                        "Email",
                                        "Phone / WhatsApp",
                                        "Required services",
                                        "Budget",
                                        "Submitted",
                                        "Status",
                                        "Actions",
                                    ].map((heading) => (
                                        <th
                                            key={heading}
                                            className="px-3 py-3 font-medium"
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {visibleInquiries.map((inquiry) => (
                                    <tr
                                        key={inquiry.id}
                                        className="border-t border-white/[.06] hover:bg-white/[.02]"
                                    >
                                        <td className="px-3 py-3">
                                            <button
                                                onClick={() =>
                                                    setSelectedInquiry(
                                                        inquiry.id,
                                                    )
                                                }
                                                className="text-left font-medium text-white hover:text-[#00e5bf]"
                                            >
                                                {inquiry.name}
                                            </button>
                                            <span className="mt-0.5 block text-xs text-slate-500">
                                                {inquiry.company ||
                                                    "Individual inquiry"}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3 text-xs text-slate-300">
                                            {inquiry.email}
                                        </td>
                                        <td className="px-3 py-3 text-xs text-slate-400">
                                            {inquiry.phone || "—"}
                                        </td>
                                        <td className="max-w-52 px-3 py-3 text-xs text-slate-300">
                                            {inquiry.services.join(", ") ||
                                                "Not specified"}
                                        </td>
                                        <td className="px-3 py-3 text-xs text-slate-300">
                                            {inquiry.budget || "—"}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-xs text-slate-400">
                                            {formatDate(inquiry.created_at)}
                                        </td>
                                        <td className="px-3 py-3">
                                            <select
                                                aria-label={`Status for ${inquiry.name}`}
                                                value={inquiry.status}
                                                onChange={(event) =>
                                                    void updateInquiry(inquiry.id, {
                                                        status: event.target
                                                            .value as InquiryStatus,
                                                    })
                                                }
                                                className="rounded-md border border-white/10 bg-[#121923] px-2 py-1.5 text-xs text-slate-200"
                                            >
                                                {inquiryStatuses.map(
                                                    (status) => (
                                                        <option key={status}>
                                                            {status}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </td>
                                        <td className="px-3 py-3">
                                            <button
                                                onClick={() =>
                                                    setSelectedInquiry(
                                                        inquiry.id,
                                                    )
                                                }
                                                className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                                            >
                                                View details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {visibleInquiries.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-12 text-center text-sm text-slate-500"
                                        >
                                            No inquiries match these filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination
                        count={filteredInquiries.length}
                        page={inquiryPage}
                        pages={inquiryPages}
                        onPage={setInquiryPage}
                    />
                </section>
            ) : (
                <section className="overflow-hidden rounded-xl border border-white/10 bg-[#101010]">
                    <div className="flex flex-wrap items-end gap-2 border-b border-white/10 p-3.5">
                        <label className="relative min-w-[220px] flex-1">
                            <span className="sr-only">Search applicants</span>
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                            />
                            <input
                                className={`${inputClass} pl-9`}
                                placeholder="Search applicant, email, phone"
                                value={applicationQuery}
                                onChange={(event) => {
                                    setApplicationQuery(event.target.value);
                                    setApplicationPage(1);
                                }}
                            />
                        </label>
                        <label>
                            <span className="sr-only">Filter positions</span>
                            <select
                                className={inputClass}
                                value={applicationPosition}
                                onChange={(event) => {
                                    setApplicationPosition(event.target.value);
                                    setApplicationPage(1);
                                }}
                            >
                                <option value="">All positions</option>
                                {Array.from(
                                    new Set(
                                        applications.map(
                                            (item) => item.position,
                                        ),
                                    ),
                                ).map((position) => (
                                    <option key={position}>{position}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            <span className="sr-only">
                                Filter application status
                            </span>
                            <select
                                className={inputClass}
                                value={applicationStatus}
                                onChange={(event) => {
                                    setApplicationStatus(event.target.value);
                                    setApplicationPage(1);
                                }}
                            >
                                <option value="">All statuses</option>
                                {applicationStatuses.map((status) => (
                                    <option key={status}>{status}</option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1040px] border-collapse text-left">
                            <thead className="bg-white/[.025] text-[10px] uppercase tracking-wide text-slate-500">
                                <tr>
                                    {[
                                        "Applicant",
                                        "Applied position",
                                        "Email",
                                        "Phone",
                                        "Experience",
                                        "Applied",
                                        "Status",
                                        "Resume / CV",
                                        "Actions",
                                    ].map((heading) => (
                                        <th
                                            key={heading}
                                            className="px-3 py-3 font-medium"
                                        >
                                            {heading}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {visibleApplications.map((application) => (
                                    <tr
                                        key={application.id}
                                        className="border-t border-white/[.06] hover:bg-white/[.02]"
                                    >
                                        <td className="px-3 py-3">
                                            <button
                                                onClick={() =>
                                                    setSelectedApplication(
                                                        application.id,
                                                    )
                                                }
                                                className="text-left font-medium text-white hover:text-[#00e5bf]"
                                            >
                                                {application.applicantName}
                                            </button>
                                        </td>
                                        <td className="px-3 py-3 text-xs text-slate-300">
                                            {application.position}
                                        </td>
                                        <td className="px-3 py-3 text-xs text-slate-300">
                                            {application.email}
                                        </td>
                                        <td className="px-3 py-3 text-xs text-slate-400">
                                            {application.phone}
                                        </td>
                                        <td className="px-3 py-3 text-xs text-slate-300">
                                            {application.experience}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-3 text-xs text-slate-400">
                                            {formatDate(
                                                application.applicationDate,
                                            )}
                                        </td>
                                        <td className="px-3 py-3">
                                            <select
                                                aria-label={`Application status for ${application.applicantName}`}
                                                value={application.status}
                                                onChange={(event) =>
                                                    updateApplication(
                                                        application.id,
                                                        {
                                                            status: event.target
                                                                .value as JobApplicationStatus,
                                                        },
                                                    )
                                                }
                                                className="rounded-md border border-white/10 bg-[#121923] px-2 py-1.5 text-xs text-slate-200"
                                            >
                                                {applicationStatuses.map(
                                                    (status) => (
                                                        <option key={status}>
                                                            {status}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </td>
                                        <td className="px-3 py-3">
                                            {application.resumeDataUrl ? (
                                                <a
                                                    href={
                                                        application.resumeDataUrl
                                                    }
                                                    download={
                                                        application.resumeName ||
                                                        "resume"
                                                    }
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 text-xs text-[#00e5bf]"
                                                >
                                                    <Download size={13} />
                                                    {application.resumeName ||
                                                        "Download"}
                                                </a>
                                            ) : (
                                                <span className="text-xs text-slate-500">
                                                    Not attached
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3 py-3">
                                            <button
                                                onClick={() =>
                                                    setSelectedApplication(
                                                        application.id,
                                                    )
                                                }
                                                className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                                            >
                                                View profile
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {visibleApplications.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="px-4 py-12 text-center text-sm text-slate-500"
                                        >
                                            No applications match these filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    <Pagination
                        count={filteredApplications.length}
                        page={applicationPage}
                        pages={applicationPages}
                        onPage={setApplicationPage}
                    />
                </section>
            )}

            {activeInquiry && (
                <div
                    className="fixed inset-0 z-[120] flex justify-end bg-black/70"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget)
                            setSelectedInquiry(null);
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="inquiry-title"
                        className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-white/10 bg-[#0e1115] p-5 shadow-2xl sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                                    Client inquiry ·{" "}
                                    {formatDate(activeInquiry.created_at)}
                                </p>
                                <h2
                                    id="inquiry-title"
                                    className="mt-1 text-xl font-semibold text-white"
                                >
                                    {activeInquiry.company ||
                                        activeInquiry.name}
                                </h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    {activeInquiry.name} · {activeInquiry.email}
                                </p>
                            </div>
                            <button
                                aria-label="Close inquiry details"
                                onClick={() => setSelectedInquiry(null)}
                                className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-white"
                            >
                                <X size={17} />
                            </button>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <button
                                onClick={() =>
                                    void copyValue(activeInquiry.email, "Email")
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"
                            >
                                <Clipboard size={14} />
                                Copy email
                            </button>
                            {activeInquiry.phone && (
                                <button
                                    onClick={() =>
                                        void copyValue(
                                            activeInquiry.phone,
                                            "Phone",
                                        )
                                    }
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"
                                >
                                    <Clipboard size={14} />
                                    Copy phone
                                </button>
                            )}
                            <a
                                href={`mailto:${activeInquiry.email}?subject=${encodeURIComponent(`Re: ${activeInquiry.projectType || "Your Ceasiun inquiry"}`)}`}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00e5bf] px-3 py-2 text-xs font-semibold text-[#06130f]"
                            >
                                <Mail size={14} />
                                Reply by email
                            </a>
                            {activeInquiry.convertedClientId && (
                                <Link
                                    href={`/dashboard/clients/${activeInquiry.convertedClientId}`}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"
                                >
                                    <ExternalLink size={14} />
                                    Open client
                                </Link>
                            )}
                        </div>
                        <label className="mt-5 block text-xs text-slate-400">
                            Inquiry status
                            <select
                                className={`${inputClass} mt-1`}
                                value={activeInquiry.status}
                                onChange={(event) =>
                                    void updateInquiry(activeInquiry.id, {
                                        status: event.target
                                            .value as InquiryStatus,
                                    })
                                }
                            >
                                {inquiryStatuses.map((status) => (
                                    <option key={status}>{status}</option>
                                ))}
                            </select>
                        </label>
                        {assignees.length > 0 && <label className="mt-4 block text-xs text-slate-400">
                            Assigned representative
                            <select className={`${inputClass} mt-1`} value={(activeInquiry as InquiryRecord & { assignedToId?: string | null }).assignedToId || ""} onChange={(event) => void updateInquiry(activeInquiry.id, { assignedToId: event.target.value || null } as Partial<InquiryRecord>)}>
                                <option value="">Unassigned</option>
                                {assignees.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}
                            </select>
                        </label>}
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            {[
                                ["Contact name", activeInquiry.name],
                                [
                                    "Organization",
                                    activeInquiry.company || "Not provided",
                                ],
                                ["Email", activeInquiry.email],
                                [
                                    "Phone / WhatsApp",
                                    activeInquiry.phone || "Not provided",
                                ],
                                [
                                    "Preferred contact",
                                    activeInquiry.contactMethod,
                                ],
                                [
                                    "Required services",
                                    activeInquiry.services.join(", ") ||
                                        "Not specified",
                                ],
                                [
                                    "Budget",
                                    activeInquiry.budget || "Not provided",
                                ],
                                [
                                    "Preferred timeline",
                                    activeInquiry.timeline || "Not provided",
                                ],
                                [
                                    "Project type",
                                    activeInquiry.projectType ||
                                        "Not specified",
                                ],
                                [
                                    "Platforms",
                                    activeInquiry.platforms.join(", ") ||
                                        "Not provided",
                                ],
                                [
                                    "Current situation",
                                    activeInquiry.situation.join(", ") ||
                                        "Not provided",
                                ],
                                [
                                    "Goals",
                                    activeInquiry.goals.join(", ") ||
                                        "Not provided",
                                ],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-[10px] uppercase tracking-wide text-slate-500">
                                        {label}
                                    </p>
                                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-200">
                                        {value}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <section className="mt-5 rounded-xl border border-white/[.08] bg-white/[.02] p-4">
                            <h3 className="text-sm font-semibold text-white">
                                Service requirements
                            </h3>
                            <div className="mt-3 flex flex-col gap-3">
                                {activeInquiry.services.map((service) => {
                                    const selection = activeInquiry
                                        .serviceSelections[service] as
                                        | {
                                              subservices?: string[];
                                              discovery?: string;
                                              goals?: Record<string, string[]>;
                                              context?: Record<
                                                  string,
                                                  string[]
                                              >;
                                              scope?: Record<string, string[]>;
                                          }
                                        | undefined;
                                    return (
                                        <article key={service}>
                                            <h4 className="text-xs font-medium text-[#9af5e6]">
                                                {service}
                                            </h4>
                                            <p className="mt-1 text-xs text-slate-300">
                                                Areas:{" "}
                                                {selection?.subservices?.join(
                                                    ", ",
                                                ) || "Not specified"}
                                            </p>
                                            {selection?.discovery && (
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Details:{" "}
                                                    {selection.discovery}
                                                </p>
                                            )}
                                            {selection?.goals && (
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Goals:{" "}
                                                    {Object.entries(
                                                        selection.goals,
                                                    )
                                                        .flatMap(
                                                            ([area, goals]) =>
                                                                goals.map(
                                                                    (goal) =>
                                                                        `${area}: ${goal}`,
                                                                ),
                                                        )
                                                        .join(" · ") ||
                                                        "Not specified"}
                                                </p>
                                            )}
                                            {selection?.context && (
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Context:{" "}
                                                    {Object.entries(
                                                        selection.context,
                                                    )
                                                        .flatMap(
                                                            ([area, items]) =>
                                                                items.map(
                                                                    (item) =>
                                                                        `${area}: ${item}`,
                                                                ),
                                                        )
                                                        .join(" · ") ||
                                                        "Not specified"}
                                                </p>
                                            )}
                                            {selection?.scope && (
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Scope:{" "}
                                                    {Object.entries(
                                                        selection.scope,
                                                    )
                                                        .flatMap(
                                                            ([area, items]) =>
                                                                items.map(
                                                                    (item) =>
                                                                        `${area}: ${item}`,
                                                                ),
                                                        )
                                                        .join(" · ") ||
                                                        "Not specified"}
                                                </p>
                                            )}
                                        </article>
                                    );
                                })}
                            </div>
                            <h3 className="mt-4 text-xs font-semibold text-white">
                                Business description / project requirements
                            </h3>
                            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                                {activeInquiry.notes ||
                                    "No additional message was included."}
                            </p>
                            {activeInquiry.files.length > 0 && (
                                <p className="mt-3 text-xs text-slate-400">
                                    Reference files:{" "}
                                    {activeInquiry.files.join(", ")}
                                </p>
                            )}
                        </section>
                        <label className="mt-5 block text-xs text-slate-400">
                            Internal notes
                            <textarea
                                className={`${inputClass} mt-1 min-h-24 resize-y`}
                                value={activeInquiry.internalNotes}
                                onChange={(event) => setInquiries((current) => current.map((item) => item.id === activeInquiry.id ? { ...item, internalNotes: event.target.value } : item))}
                                onBlur={(event) => void updateInquiry(activeInquiry.id, { internalNotes: event.target.value })}
                                placeholder="Add private follow-up notes…"
                            />
                        </label>
                        <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-4">
                            <button
                                onClick={() =>
                                    void qualifyInquiry(activeInquiry)
                                }
                                disabled={activeInquiry.status === "Converted"}
                                className="inline-flex items-center gap-2 rounded-lg bg-[#00e5bf] px-4 py-2.5 text-xs font-semibold text-[#06130f] disabled:opacity-50"
                            >
                                <UserRoundCheck size={15} />
                                {activeInquiry.status === "Converted"
                                    ? "Lead created"
                                    : "Qualify as lead"}
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedInquiry(null);
                                    setNotice("");
                                }}
                                className="rounded-lg border border-white/10 px-4 py-2.5 text-xs text-slate-300"
                            >
                                Done
                            </button>
                        </div>
                    </section>
                </div>
            )}

            {activeApplication && (
                <div
                    className="fixed inset-0 z-[120] flex justify-end bg-black/70"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget)
                            setSelectedApplication(null);
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="application-title"
                        className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-white/10 bg-[#0e1115] p-5 shadow-2xl sm:p-7"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                                    Job applicant ·{" "}
                                    {formatDate(
                                        activeApplication.applicationDate,
                                    )}
                                </p>
                                <h2
                                    id="application-title"
                                    className="mt-1 text-xl font-semibold text-white"
                                >
                                    {activeApplication.applicantName}
                                </h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    {activeApplication.position}
                                </p>
                            </div>
                            <button
                                aria-label="Close applicant details"
                                onClick={() => setSelectedApplication(null)}
                                className="rounded-lg border border-white/10 p-2 text-slate-400 hover:text-white"
                            >
                                <X size={17} />
                            </button>
                        </div>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            {[
                                ["Email", activeApplication.email],
                                ["Phone", activeApplication.phone],
                                ["Experience", activeApplication.experience],
                                [
                                    "Application date",
                                    dateTime(activeApplication.applicationDate),
                                ],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <p className="text-[10px] uppercase tracking-wide text-slate-500">
                                        {label}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-200">
                                        {value}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <label className="mt-5 block text-xs text-slate-400">
                            Application status
                            <select
                                className={`${inputClass} mt-1`}
                                value={activeApplication.status}
                                onChange={(event) =>
                                    updateApplication(activeApplication.id, {
                                        status: event.target
                                            .value as JobApplicationStatus,
                                    })
                                }
                            >
                                {applicationStatuses.map((status) => (
                                    <option key={status}>{status}</option>
                                ))}
                            </select>
                        </label>
                        {activeApplication.resumeDataUrl ? (
                            <div className="mt-5 flex flex-wrap gap-2">
                                <a
                                    href={activeApplication.resumeDataUrl}
                                    download={
                                        activeApplication.resumeName || "resume"
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-200"
                                >
                                    <Download size={14} />
                                    Download{" "}
                                    {activeApplication.resumeName ||
                                        "resume / CV"}
                                </a>
                                {activeApplication.resumeDataUrl.startsWith(
                                    "data:application/pdf",
                                ) && (
                                    <a
                                        href={activeApplication.resumeDataUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-200"
                                    >
                                        <ExternalLink size={14} />
                                        View PDF
                                    </a>
                                )}
                            </div>
                        ) : (
                            <p className="mt-5 text-xs text-slate-500">
                                No resume or CV was attached.
                            </p>
                        )}
                        <section className="mt-5 rounded-xl border border-white/[.08] p-4">
                            <h3 className="text-sm font-semibold text-white">
                                Cover letter / introduction
                            </h3>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                                {activeApplication.coverLetter ||
                                    "No cover letter was provided."}
                            </p>
                        </section>
                        <label className="mt-5 block text-xs text-slate-400">
                            Internal notes
                            <textarea
                                className={`${inputClass} mt-1 min-h-24 resize-y`}
                                value={activeApplication.internalNotes}
                                onChange={(event) =>
                                    updateApplication(activeApplication.id, {
                                        internalNotes: event.target.value,
                                    })
                                }
                                placeholder="Add private review notes…"
                            />
                        </label>
                        <div className="mt-5 flex justify-end border-t border-white/10 pt-4">
                            <button
                                onClick={() => setSelectedApplication(null)}
                                className="rounded-lg border border-white/10 px-4 py-2.5 text-xs text-slate-300"
                            >
                                Done
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

function Pagination({
    count,
    page,
    pages,
    onPage,
}: {
    count: number;
    page: number;
    pages: number;
    onPage: (page: number) => void;
}) {
    return (
        <footer className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs text-slate-500">
            <span>
                {count} records · Page {page} of {pages}
            </span>
            <div className="flex gap-2">
                <button
                    aria-label="Previous page"
                    disabled={page <= 1}
                    onClick={() => onPage(page - 1)}
                    className="rounded-md border border-white/10 px-2.5 py-1.5 disabled:opacity-40"
                >
                    <ChevronLeft size={14} />
                </button>
                <button
                    aria-label="Next page"
                    disabled={page >= pages}
                    onClick={() => onPage(page + 1)}
                    className="rounded-md border border-white/10 px-2.5 py-1.5 disabled:opacity-40"
                >
                    <ChevronRight size={14} />
                </button>
            </div>
        </footer>
    );
}
