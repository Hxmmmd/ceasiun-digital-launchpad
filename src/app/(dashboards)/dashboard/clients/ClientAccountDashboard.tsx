"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { useClientManagement } from "./ClientManagementProvider";
import {
    accountProjectCounts,
    projectProgress,
    type ClientProject,
    type MilestoneStatus,
} from "./client-model";
import {
    ArrowLeft,
    BriefcaseBusiness,
    CircleDollarSign,
    FileText,
    FolderKanban,
    Globe2,
    Plus,
    Server,
    ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2 text-sm text-white outline-none focus:border-[#00e5bf]";
const labelClass = "mb-1 block text-[10px] font-medium text-slate-500";
const today = () => new Date().toISOString().slice(0, 10);
const money = (amount: number, currency = "PKR") =>
    `${currency} ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(amount)}`;

function milestoneTemplate(
    names: string[],
    startDate: string,
    deadline: string,
) {
    return names.map((name) => ({
        id: crypto.randomUUID(),
        name,
        description: "",
        startDate,
        dueDate: deadline,
        status: "Not Started" as MilestoneStatus,
        completion: 0,
        assignedTo: "",
        completedAt: "",
    }));
}

export default function ClientAccountDashboard() {
    const { clientId, accountId } = useParams<{
        clientId: string;
        accountId: string;
    }>();
    const { data, ready, updateData } = useClientManagement();
    const client = data.clients.find((record) => record.id === clientId);
    const account = data.accounts.find(
        (record) => record.id === accountId && record.clientId === clientId,
    );
    const [showProjectForm, setShowProjectForm] = useState(false);
    const [error, setError] = useState("");
    const [projectName, setProjectName] = useState("");
    const [description, setDescription] = useState("");
    const [type, setType] = useState("");
    const [status, setStatus] =
        useState<ClientProject["status"]>("In Progress");
    const [startDate, setStartDate] = useState(today());
    const [deadline, setDeadline] = useState("");
    const [budget, setBudget] = useState("");
    const [assignedMembers, setAssignedMembers] = useState("");
    const [services, setServices] = useState<string[]>([]);
    const projects = useMemo(
        () =>
            data.projects.filter(
                (project) =>
                    project.accountId === accountId &&
                    project.clientId === clientId,
            ),
        [data.projects, accountId, clientId],
    );
    const counts = accountProjectCounts(projects);
    const invoices = data.invoices.filter(
        (invoice) => invoice.accountId === accountId,
    );
    const quotations = data.quotations.filter(
        (quotation) => quotation.accountId === accountId,
    );
    const contracts = data.contracts.filter(
        (contract) => contract.accountId === accountId,
    );
    const totalInvoiced = invoices.reduce(
        (sum, invoice) => sum + invoice.amount,
        0,
    );
    const totalPaid = invoices
        .filter((invoice) => invoice.status === "Paid")
        .reduce((sum, invoice) => sum + invoice.amount, 0);
    const pendingInvoices = invoices.filter((invoice) =>
        ["Pending", "Overdue", "Partially Paid"].includes(invoice.status),
    ).length;

    if (!ready)
        return (
            <p className="p-6 text-sm text-slate-400">
                Loading client account…
            </p>
        );
    if (!client || !account)
        return (
            <div className="p-6">
                <h1 className="text-lg font-semibold text-white">
                    Client account not found
                </h1>
                <Link
                    className="mt-2 inline-block text-sm text-[#00e5bf]"
                    href={`/dashboard/clients/${clientId}`}
                >
                    Back to client
                </Link>
            </div>
        );
    const toggleService = (service: string) =>
        setServices((current) =>
            current.includes(service)
                ? current.filter((item) => item !== service)
                : [...current, service],
        );
    const createProject = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!projectName.trim() || !services.length) {
            setError(
                "Enter a project name and select at least one associated service.",
            );
            return;
        }
        const id = crypto.randomUUID();
        const newProject: ClientProject = {
            id,
            clientId,
            accountId,
            name: projectName.trim(),
            description,
            type: type || services[0],
            status,
            startDate,
            deadline,
            budget: Number(budget) || 0,
            assignedMembers: assignedMembers
                .split(",")
                .map((name) => name.trim())
                .filter(Boolean),
            services,
            milestones: milestoneTemplate(
                [
                    "Requirements & discovery",
                    "Design and approval",
                    "Implementation",
                    "Testing",
                    "Deployment & handover",
                ],
                startDate,
                deadline,
            ),
        };
        await updateData((current) => ({
            ...current,
            projects: [newProject, ...current.projects],
            activities: [
                {
                    id: crypto.randomUUID(),
                    clientId,
                    date: today(),
                    title: "Project created",
                    detail: `${newProject.name} added under ${account.name}.`,
                },
                ...current.activities,
            ],
        }));
        setProjectName("");
        setDescription("");
        setType("");
        setDeadline("");
        setBudget("");
        setAssignedMembers("");
        setServices([]);
        setShowProjectForm(false);
        setError("");
    };
    const updateMilestone = async (
        project: ClientProject,
        milestoneId: string,
        key: "status" | "completion",
        value: string | number,
    ) => {
        const completionValue =
            key === "completion"
                ? Math.max(0, Math.min(100, Number(value) || 0))
                : undefined;
        await updateData((current) => ({
            ...current,
            projects: current.projects.map((record) =>
                record.id !== project.id
                    ? record
                    : {
                          ...record,
                          milestones: record.milestones.map((milestone) => {
                              if (milestone.id !== milestoneId)
                                  return milestone;
                              const nextStatus =
                                  key === "status"
                                      ? (value as MilestoneStatus)
                                      : milestone.status;
                              const nextCompletion =
                                  nextStatus === "Completed"
                                      ? 100
                                      : nextStatus === "Not Started"
                                        ? 0
                                        : (completionValue ??
                                          milestone.completion);
                              return {
                                  ...milestone,
                                  status: nextStatus,
                                  completion: nextCompletion,
                                  completedAt:
                                      nextStatus === "Completed"
                                          ? milestone.completedAt || today()
                                          : "",
                              };
                          }),
                      },
            ),
        }));
    };
    const updateProjectStatus = (
        projectId: string,
        nextStatus: ClientProject["status"],
    ) =>
        updateData((current) => ({
            ...current,
            projects: current.projects.map((project) =>
                project.id === projectId
                    ? { ...project, status: nextStatus }
                    : project,
            ),
        }));

    return (
        <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-4 px-3 py-5 @3xl:px-6">
            <Link
                href={`/dashboard/clients/${client.id}?tab=Client%20Accounts`}
                className="inline-flex w-fit items-center gap-2 text-xs text-slate-400 hover:text-white"
            >
                <ArrowLeft size={14} />
                Back to {client.organizationName || client.name}
            </Link>
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                        Client account · {account.reference}
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-white">
                        {account.name}
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        {client.organizationName || client.name} ·{" "}
                        {client.contactPerson || client.name} · {client.email}
                    </p>
                </div>
                <span className="rounded-full border border-[#00e5bf]/20 bg-[#00e5bf]/10 px-3 py-1.5 text-xs text-[#9af5e6]">
                    {account.status}
                </span>
            </header>
            <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                {(
                    [
                        {
                            label: "Projects",
                            value: counts.total,
                            Icon: FolderKanban,
                        },
                        {
                            label: "Active",
                            value: counts.active,
                            Icon: ShieldCheck,
                        },
                        {
                            label: "In progress",
                            value: counts.inProgress,
                            Icon: FolderKanban,
                        },
                        {
                            label: "Completed",
                            value: counts.completed,
                            Icon: ShieldCheck,
                        },
                        {
                            label: "Pending / on hold",
                            value: counts.pending,
                            Icon: FileText,
                        },
                    ] satisfies {
                        label: string;
                        value: number;
                        Icon: LucideIcon;
                    }[]
                ).map(({ label, value, Icon }) => (
                    <article
                        key={label}
                        className="rounded-xl border border-white/10 bg-[#101010] p-3"
                    >
                        <Icon size={15} className="mb-2 text-[#00e5bf]" />
                        <p className="text-[10px] text-slate-500">{label}</p>
                        <b className="mt-1 block text-xl text-white">{value}</b>
                    </article>
                ))}
            </section>
            <div className="grid gap-3 xl:grid-cols-3">
                <section className="rounded-xl border border-white/10 bg-[#101010] p-4 xl:col-span-2">
                    <div className="flex items-center gap-2">
                        <BriefcaseBusiness
                            size={15}
                            className="text-[#00e5bf]"
                        />
                        <h2 className="text-sm font-semibold text-white">
                            Account overview
                        </h2>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            ["Client", client.organizationName || client.name],
                            [
                                "Contact",
                                `${client.contactPerson || client.name} · ${client.phone}`,
                            ],
                            ["Account type", account.type],
                            [
                                "Account manager",
                                account.accountManager || "Unassigned",
                            ],
                            [
                                "Assigned team",
                                account.teamMembers.join(", ") || "Unassigned",
                            ],
                            [
                                "Start / end",
                                `${account.startDate || "—"} – ${account.endDate || "Ongoing"}`,
                            ],
                            ["Services", account.services.join(", ")],
                            [
                                "Contract",
                                contracts[0]
                                    ? `${contracts[0].number} · ${money(contracts[0].value, contracts[0].currency)}`
                                    : "No contract record",
                            ],
                            [
                                "Contract duration",
                                contracts[0]
                                    ? `${contracts[0].startDate} – ${contracts[0].endDate}`
                                    : "—",
                            ],
                        ].map(([label, value]) => (
                            <div key={label}>
                                <p className="text-[10px] uppercase text-slate-500">
                                    {label}
                                </p>
                                <p className="mt-1 text-xs text-slate-200">
                                    {value}
                                </p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        <div className="rounded-lg border border-white/[.07] p-3">
                            <p className="text-[10px] uppercase text-slate-500">
                                Service delivery
                            </p>
                            <p className="mt-1 text-xs text-slate-200">
                                {account.deliveryStatus} · {account.progress}%
                                progress
                            </p>
                        </div>
                        <div className="rounded-lg border border-white/[.07] p-3">
                            <p className="text-[10px] uppercase text-slate-500">
                                Account notes
                            </p>
                            <p className="mt-1 text-xs text-slate-300">
                                {account.notes || "No notes"}
                            </p>
                        </div>
                    </div>
                </section>
                <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                    <div className="flex items-center gap-2">
                        <CircleDollarSign
                            size={15}
                            className="text-[#00e5bf]"
                        />
                        <h2 className="text-sm font-semibold text-white">
                            Financial overview
                        </h2>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                        {[
                            ["Total invoiced", money(totalInvoiced)],
                            ["Total paid", money(totalPaid)],
                            [
                                "Outstanding",
                                money(Math.max(0, totalInvoiced - totalPaid)),
                            ],
                            ["Pending invoices", pendingInvoices],
                            ["Quotations", quotations.length],
                        ].map(([label, value]) => (
                            <div
                                key={label}
                                className="rounded-lg border border-white/[.07] p-3"
                            >
                                <p className="text-[10px] text-slate-500">
                                    {label}
                                </p>
                                <b className="mt-1 block text-sm text-white">
                                    {value}
                                </b>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
            <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                {[
                    {
                        label: "Website",
                        value: account.websiteStatus,
                        Icon: Globe2,
                    },
                    {
                        label: "Server",
                        value: account.serverStatus,
                        Icon: Server,
                    },
                    {
                        label: "Hosting",
                        value: account.hostingStatus,
                        Icon: Server,
                    },
                    {
                        label: "Domain",
                        value: account.domainStatus,
                        Icon: Globe2,
                    },
                    {
                        label: "Service management",
                        value: account.deliveryStatus,
                        Icon: ShieldCheck,
                    },
                ].map(({ label, value, Icon }) => (
                    <article
                        key={label}
                        className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#101010] p-3"
                    >
                        <Icon size={15} className="mt-0.5 text-slate-400" />
                        <div>
                            <p className="text-[10px] text-slate-500">
                                {label}
                            </p>
                            <b className="mt-1 block text-xs font-medium text-slate-200">
                                {value}
                            </b>
                            {label === "Domain" && account.domain && (
                                <span className="mt-0.5 block text-[10px] text-slate-500">
                                    {account.domain}
                                </span>
                            )}
                            {label === "Hosting" && account.hostingProvider && (
                                <span className="mt-0.5 block text-[10px] text-slate-500">
                                    {account.hostingProvider}
                                </span>
                            )}
                        </div>
                    </article>
                ))}
            </section>

            <section className="rounded-xl border border-white/10 bg-[#101010] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-sm font-semibold text-white">
                            Account projects
                        </h2>
                        <p className="mt-1 text-xs text-slate-400">
                            Project progress is calculated from milestone
                            completion.
                        </p>
                    </div>
                    <button
                        onClick={() =>
                            setShowProjectForm((visible) => !visible)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#00e5bf] px-3 py-2 text-xs font-semibold text-[#05120f]"
                    >
                        <Plus size={14} />
                        {showProjectForm ? "Close form" : "Create project"}
                    </button>
                </div>
                {showProjectForm && (
                    <form
                        onSubmit={(event) => void createProject(event)}
                        className="mt-4 grid gap-3 rounded-lg border border-white/10 bg-white/[.02] p-3 sm:grid-cols-2"
                    >
                        <div className="sm:col-span-2 grid gap-2 sm:grid-cols-2">
                            <div>
                                <p className={labelClass}>Client</p>
                                <div className={`${inputClass} text-slate-300`}>
                                    {client.organizationName || client.name}
                                </div>
                            </div>
                            <div>
                                <p className={labelClass}>Client account</p>
                                <div className={`${inputClass} text-slate-300`}>
                                    {account.name}
                                </div>
                            </div>
                        </div>
                        <label>
                            <span className={labelClass}>Project name *</span>
                            <input
                                required
                                className={inputClass}
                                value={projectName}
                                onChange={(event) =>
                                    setProjectName(event.target.value)
                                }
                            />
                        </label>
                        <label>
                            <span className={labelClass}>Project type</span>
                            <input
                                className={inputClass}
                                value={type}
                                onChange={(event) =>
                                    setType(event.target.value)
                                }
                                placeholder="e.g. Website development"
                            />
                        </label>
                        <label className="sm:col-span-2">
                            <span className={labelClass}>
                                Project description
                            </span>
                            <textarea
                                className={inputClass}
                                rows={2}
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                            />
                        </label>
                        <label>
                            <span className={labelClass}>Project status</span>
                            <select
                                className={inputClass}
                                value={status}
                                onChange={(event) =>
                                    setStatus(
                                        event.target
                                            .value as ClientProject["status"],
                                    )
                                }
                            >
                                {[
                                    "In Progress",
                                    "Active",
                                    "Completed",
                                    "Pending",
                                    "On Hold",
                                ].map((item) => (
                                    <option key={item}>{item}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            <span className={labelClass}>Start date</span>
                            <input
                                className={inputClass}
                                type="date"
                                value={startDate}
                                onChange={(event) =>
                                    setStartDate(event.target.value)
                                }
                            />
                        </label>
                        <label>
                            <span className={labelClass}>Deadline</span>
                            <input
                                className={inputClass}
                                type="date"
                                value={deadline}
                                onChange={(event) =>
                                    setDeadline(event.target.value)
                                }
                            />
                        </label>
                        <label>
                            <span className={labelClass}>
                                Budget ({client.currency})
                            </span>
                            <input
                                className={inputClass}
                                type="number"
                                min="0"
                                value={budget}
                                onChange={(event) =>
                                    setBudget(event.target.value)
                                }
                            />
                        </label>
                        <label>
                            <span className={labelClass}>
                                Assigned team members (comma separated)
                            </span>
                            <input
                                className={inputClass}
                                value={assignedMembers}
                                onChange={(event) =>
                                    setAssignedMembers(event.target.value)
                                }
                            />
                        </label>
                        <fieldset className="sm:col-span-2">
                            <legend className={labelClass}>
                                Associated services *
                            </legend>
                            <div className="flex flex-wrap gap-2">
                                {account.services.map((service) => (
                                    <label
                                        key={service}
                                        className="flex items-center gap-2 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-slate-200"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={services.includes(service)}
                                            onChange={() =>
                                                toggleService(service)
                                            }
                                        />
                                        {service}
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                        {error && (
                            <p
                                role="alert"
                                className="text-xs text-red-200 sm:col-span-2"
                            >
                                {error}
                            </p>
                        )}
                        <div className="flex justify-end gap-2 sm:col-span-2">
                            <button
                                type="button"
                                onClick={() => setShowProjectForm(false)}
                                className="rounded-md border border-white/10 px-3 py-2 text-xs text-slate-300"
                            >
                                Cancel
                            </button>
                            <button className="rounded-md bg-[#00e5bf] px-3 py-2 text-xs font-semibold text-[#05120f]">
                                Create project & milestones
                            </button>
                        </div>
                    </form>
                )}
                <div className="mt-4 flex flex-col gap-3">
                    {projects.map((project) => (
                        <article
                            id={`project-${project.id}`}
                            key={project.id}
                            className="rounded-xl border border-white/[.08] p-3.5"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                    <h3 className="text-sm font-semibold text-white">
                                        {project.name}
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {project.type} · {project.startDate} –{" "}
                                        {project.deadline || "No deadline"} ·
                                        Budget{" "}
                                        {money(project.budget, client.currency)}
                                    </p>
                                </div>
                                <select
                                    aria-label={`Project status for ${project.name}`}
                                    className="rounded-md border border-white/10 bg-[#121923] px-2 py-1.5 text-xs text-slate-200"
                                    value={project.status}
                                    onChange={(event) =>
                                        void updateProjectStatus(
                                            project.id,
                                            event.target
                                                .value as ClientProject["status"],
                                        )
                                    }
                                >
                                    {[
                                        "In Progress",
                                        "Active",
                                        "Completed",
                                        "Pending",
                                        "On Hold",
                                    ].map((item) => (
                                        <option key={item}>{item}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="mt-3 flex items-center gap-3">
                                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                                    <span
                                        className="block h-full rounded-full bg-[#00e5bf] transition-[width]"
                                        style={{
                                            width: `${projectProgress(project)}%`,
                                        }}
                                    />
                                </div>
                                <span className="w-9 text-right text-[10px] text-slate-400">
                                    {projectProgress(project)}%
                                </span>
                            </div>
                            <p className="mt-1 text-[10px] text-slate-500">
                                Team:{" "}
                                {project.assignedMembers.join(", ") ||
                                    "Unassigned"}{" "}
                                · {project.services.join(" · ")}
                            </p>
                            <details className="mt-3 border-t border-white/[.06] pt-3">
                                <summary className="cursor-pointer text-xs font-medium text-slate-300">
                                    Milestones ({project.milestones.length})
                                </summary>
                                <div className="mt-3 flex flex-col gap-2">
                                    {project.milestones.map((milestone) => (
                                        <div
                                            key={milestone.id}
                                            className="grid gap-2 rounded-lg bg-white/[.02] p-2.5 sm:grid-cols-[minmax(0,1fr)_150px_85px]"
                                        >
                                            <div>
                                                <b className="text-xs text-slate-200">
                                                    {milestone.name}
                                                </b>
                                                <p className="mt-0.5 text-[10px] text-slate-500">
                                                    {milestone.description ||
                                                        "No additional notes"}{" "}
                                                    · Due {milestone.dueDate}
                                                </p>
                                            </div>
                                            <select
                                                aria-label={`Milestone status for ${milestone.name}`}
                                                className="rounded-md border border-white/10 bg-[#121923] px-2 py-1.5 text-xs text-slate-200"
                                                value={milestone.status}
                                                onChange={(event) =>
                                                    void updateMilestone(
                                                        project,
                                                        milestone.id,
                                                        "status",
                                                        event.target.value,
                                                    )
                                                }
                                            >
                                                {[
                                                    "Not Started",
                                                    "In Progress",
                                                    "Completed",
                                                    "On Hold",
                                                ].map((item) => (
                                                    <option key={item}>
                                                        {item}
                                                    </option>
                                                ))}
                                            </select>
                                            <label className="flex items-center gap-1 text-[10px] text-slate-500">
                                                Done{" "}
                                                <input
                                                    aria-label={`Completion percentage for ${milestone.name}`}
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    className="w-14 rounded border border-white/10 bg-[#121923] px-1.5 py-1 text-xs text-white"
                                                    value={milestone.completion}
                                                    onChange={(event) =>
                                                        void updateMilestone(
                                                            project,
                                                            milestone.id,
                                                            "completion",
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                %
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </details>
                        </article>
                    ))}
                </div>
                {projects.length === 0 && (
                    <p className="mt-4 rounded-lg border border-dashed border-white/10 p-6 text-center text-xs text-slate-500">
                        No projects are associated with this account yet.
                    </p>
                )}
            </section>
        </div>
    );
}
