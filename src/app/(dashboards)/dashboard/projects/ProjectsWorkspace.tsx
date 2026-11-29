"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Archive,
    ArrowRight,
    Clock3,
    FolderPlus,
    Activity,
    Save,
} from "lucide-react";
import { PremiumSelect } from "@/components/ui/premium-select";
import {
    PROJECT_SERVICES,
    quotationServiceForProject,
} from "./project-services";
import {
    PROJECT_STATUS_INFO,
    type ProjectFieldValue,
    type ProjectService,
    type ProjectStatus,
    type TeamProject,
} from "./project-model";

const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#00e5bf]";
const labelClass = "mb-1.5 block text-xs font-medium text-slate-400";
const statuses: ProjectStatus[] = ["In Progress", "Active", "Archived"];

type Section = "create" | "in-progress" | "active" | "archived";
type ClientAccountOption = { id: string; organization: { id: string; name: string } };

async function readProjectResponse(response: Response) {
    const body = await response.text();
    let result: { error?: string; [key: string]: unknown };
    try {
        result = body ? JSON.parse(body) : {};
    } catch {
        throw new Error(
            response.ok
                ? "The projects service returned an invalid response."
                : `Projects request failed (${response.status}).`,
        );
    }
    if (!response.ok)
        throw new Error(
            result.error || `Projects request failed (${response.status}).`,
        );
    return result;
}

function makeService(slug: string): ProjectService {
    const definition = PROJECT_SERVICES.find((item) => item.slug === slug)!;
    const quotationService = quotationServiceForProject(slug);
    return {
        slug,
        name: definition.name,
        details: "",
        quotationCatalogId: definition.quotationCatalogId,
        projectType: "",
        fields: Object.fromEntries(
            (quotationService?.fields ?? []).map((field) => [
                field.id,
                field.type === "checkbox"
                    ? false
                    : field.type === "multiselect"
                      ? []
                      : field.type === "number"
                        ? ""
                        : "",
            ]),
        ),
    };
}

function updateService(
    list: ProjectService[],
    slug: string,
    update: Partial<ProjectService>,
) {
    return list.map((item) =>
        item.slug === slug ? { ...item, ...update } : item,
    );
}

function toggleValue(values: string[], value: string) {
    return values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
}

export default function ProjectsWorkspace({ section }: { section: Section }) {
    const [projects, setProjects] = useState<TeamProject[]>([]);
    const [clientAccounts, setClientAccounts] = useState<ClientAccountOption[]>([]);
    const [ready, setReady] = useState(false);
    const [name, setName] = useState("");
    const [organization, setOrganization] = useState("");
    const [selectedClientAccountId, setSelectedClientAccountId] = useState("");
    const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
    const [selectedServices, setSelectedServices] = useState<ProjectService[]>(
        [],
    );
    const [notice, setNotice] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let live = true;
        fetch("/api/team/projects", { cache: "no-store" })
            .then(readProjectResponse)
            .then((result) => {
                if (!live) return;
                setProjects(
                    Array.isArray(result.projects) ? result.projects : [],
                );
                setClientAccounts(Array.isArray(result.clientAccounts) ? result.clientAccounts : []);
                setReady(true);
            })
            .catch((reason: Error) => {
                if (live) {
                    setError(reason.message || "Projects could not be loaded.");
                    setReady(true);
                }
            });
        return () => {
            live = false;
        };
    }, []);

    const listingStatus: ProjectStatus | null =
        section === "in-progress"
            ? "In Progress"
            : section === "active"
              ? "Active"
              : section === "archived"
                ? "Archived"
                : null;
    const visibleProjects = useMemo(
        () =>
            projects
                .filter((project) => project.status === listingStatus)
                .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
        [projects, listingStatus],
    );

    const chooseService = (slug: string) => {
        const nextSlugs = toggleValue(selectedSlugs, slug);
        setSelectedSlugs(nextSlugs);
        setSelectedServices((current) =>
            current.some((item) => item.slug === slug)
                ? current.filter((item) => item.slug !== slug)
                : [...current, makeService(slug)],
        );
        setError("");
    };

    const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!name.trim() || (!organization.trim() && !selectedClientAccountId)) {
            setError("Enter a project name and company / organization.");
            return;
        }
        if (selectedServices.length === 0) {
            setError("Select at least one project service.");
            return;
        }
        try {
            const response = await fetch("/api/team/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    organization,
                    clientAccountId: selectedClientAccountId || null,
                    services: selectedServices,
                }),
            });
            const result = await readProjectResponse(response);
            setProjects((current) => [
                result.project as TeamProject,
                ...current,
            ]);
            setName("");
            setOrganization("");
            setSelectedClientAccountId("");
            setSelectedSlugs([]);
            setSelectedServices([]);
            setNotice("Project created in In Progress.");
            setError("");
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Project could not be created.",
            );
        }
    };

    const changeStatus = async (
        project: TeamProject,
        status: ProjectStatus,
    ) => {
        try {
            const response = await fetch("/api/team/projects", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: project.id, status }),
            });
            const result = await readProjectResponse(response);
            setProjects((current) =>
                current.map((item) =>
                    item.id === project.id
                        ? (result.project as TeamProject)
                        : item,
                ),
            );
            setNotice(`“${project.name}” moved to ${status}.`);
            setError("");
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Project status could not be updated.",
            );
        }
    };

    const renderField = (
        service: ProjectService,
        field: NonNullable<
            ReturnType<typeof quotationServiceForProject>
        >["fields"][number],
    ) => {
        const value = service.fields[field.id];
        const setValue = (next: ProjectFieldValue) =>
            setSelectedServices((current) =>
                updateService(current, service.slug, {
                    fields: { ...service.fields, [field.id]: next },
                }),
            );
        if (field.type === "checkbox")
            return (
                <label
                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#121923] px-3 py-2.5 text-sm text-slate-200"
                    key={field.id}
                >
                    <input
                        type="checkbox"
                        checked={Boolean(value)}
                        onChange={(event) => setValue(event.target.checked)}
                    />
                    {field.label}
                </label>
            );
        if (field.type === "multiselect")
            return (
                <fieldset className="sm:col-span-2" key={field.id}>
                    <legend className={labelClass}>{field.label}</legend>
                    <div className="flex flex-wrap gap-2">
                        {(field.options ?? []).map((option) => (
                            <label
                                key={option}
                                className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#121923] px-3 py-2 text-xs text-slate-200"
                            >
                                <input
                                    type="checkbox"
                                    checked={
                                        Array.isArray(value) &&
                                        value.includes(option)
                                    }
                                    onChange={() =>
                                        setValue(
                                            toggleValue(
                                                Array.isArray(value)
                                                    ? value
                                                    : [],
                                                option,
                                            ),
                                        )
                                    }
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                </fieldset>
            );
        if (field.type === "textarea")
            return (
                <label className="sm:col-span-2" key={field.id}>
                    <span className={labelClass}>{field.label}</span>
                    <textarea
                        className={inputClass}
                        rows={3}
                        value={typeof value === "string" ? value : ""}
                        onChange={(event) => setValue(event.target.value)}
                    />
                </label>
            );
        return (
            <label key={field.id}>
                <span className={labelClass}>{field.label}</span>
                {field.type === "select" ? (
                    <PremiumSelect
                        className={inputClass}
                        value={typeof value === "string" ? value : ""}
                        onChange={(event) => setValue(event.target.value)}
                    >
                        <option value="">Select…</option>
                        {(field.options ?? []).map((option) => (
                            <option key={option}>{option}</option>
                        ))}
                    </PremiumSelect>
                ) : (
                    <input
                        className={inputClass}
                        type={
                            field.type === "number"
                                ? "number"
                                : field.type === "date"
                                  ? "date"
                                  : "text"
                        }
                        min={field.type === "number" ? 0 : undefined}
                        value={
                            typeof value === "number" ||
                            typeof value === "string"
                                ? value
                                : ""
                        }
                        onChange={(event) =>
                            setValue(
                                field.type === "number"
                                    ? event.target.value
                                        ? Number(event.target.value)
                                        : ""
                                    : event.target.value,
                            )
                        }
                    />
                )}
            </label>
        );
    };

    const heading = section === "create" ? "Create Project" : listingStatus;
    const icons = {
        "In Progress": Clock3,
        Active: Activity,
        Archived: Archive,
    };
    const StatusIcon = listingStatus ? icons[listingStatus] : FolderPlus;

    return (
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-5 px-3 py-4 @3xl:px-6 @3xl:py-6">
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                        Project Workspace
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                        {heading}
                    </h1>
                    <p className="mt-1 max-w-3xl text-sm text-slate-400">
                        {listingStatus
                            ? PROJECT_STATUS_INFO[listingStatus]
                            : "Record the client engagement and the Ceasiun services included. New projects start In Progress."}
                    </p>
                </div>
                {listingStatus && (
                    <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[.03] px-3 py-2 text-xs text-slate-300">
                        <StatusIcon size={15} />
                        {visibleProjects.length}{" "}
                        {visibleProjects.length === 1 ? "project" : "projects"}
                    </div>
                )}
            </header>

            {notice && (
                <p
                    role="status"
                    className="rounded-lg border border-[#00e5bf]/20 bg-[#00e5bf]/[.07] px-3 py-2 text-sm text-[#9af5e6]"
                >
                    {notice}
                </p>
            )}
            {error && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-400/20 bg-red-400/[.07] px-3 py-2 text-sm text-red-200"
                >
                    {error}
                </p>
            )}

            {section === "create" ? (
                <form onSubmit={handleCreate} className="flex flex-col gap-4">
                    <section className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5">
                        <h2 className="mb-4 text-sm font-semibold text-white">
                            Project information
                        </h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label>
                                <span className={labelClass}>
                                    Project name{" "}
                                    <i className="text-red-300">*</i>
                                </span>
                                <input
                                    className={inputClass}
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    required
                                    maxLength={200}
                                    placeholder="e.g. Northstar corporate website"
                                />
                            </label>
                            <label>
                                <span className={labelClass}>Link a CRM client account</span>
                                <select
                                    className={inputClass}
                                    value={selectedClientAccountId}
                                    onChange={(event) => setSelectedClientAccountId(event.target.value)}
                                >
                                    <option value="">No linked account (legacy/manual project)</option>
                                    {clientAccounts.map((account) => (
                                        <option key={account.id} value={account.id}>{account.organization.name}</option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                <span className={labelClass}>
                                    Company / organization{" "}
                                    {!selectedClientAccountId && <i className="text-red-300">*</i>}
                                </span>
                                <input
                                    className={inputClass}
                                    value={organization}
                                    onChange={(event) =>
                                        setOrganization(event.target.value)
                                    }
                                    required={!selectedClientAccountId}
                                    disabled={Boolean(selectedClientAccountId)}
                                    maxLength={200}
                                    placeholder="Company or organization name"
                                />
                            </label>
                        </div>
                    </section>
                    <section className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5">
                        <div className="mb-3">
                            <h2 className="text-sm font-semibold text-white">
                                Project services{" "}
                                <i className="text-red-300">*</i>
                            </h2>
                            <p className="mt-1 text-xs text-slate-400">
                                Choose every Ceasiun service included in this
                                engagement.
                            </p>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                            {PROJECT_SERVICES.map((service) => (
                                <label
                                    key={service.slug}
                                    className={`flex cursor-pointer gap-3 rounded-lg border p-3 transition-colors ${selectedSlugs.includes(service.slug) ? "border-[#00e5bf]/50 bg-[#00e5bf]/[.06]" : "border-white/10 bg-[#121212] hover:border-white/20"}`}
                                >
                                    <input
                                        className="mt-0.5 accent-[#00e5bf]"
                                        type="checkbox"
                                        checked={selectedSlugs.includes(
                                            service.slug,
                                        )}
                                        onChange={() =>
                                            chooseService(service.slug)
                                        }
                                    />
                                    <span>
                                        <b className="block text-sm font-medium text-slate-100">
                                            {service.name}
                                        </b>
                                        <span className="mt-1 block text-xs leading-relaxed text-slate-400">
                                            {service.description}
                                        </span>
                                    </span>
                                </label>
                            ))}
                        </div>
                    </section>
                    {selectedServices.map((service) => {
                        const definition = quotationServiceForProject(
                            service.slug,
                        );
                        const projectTypeOptions =
                            definition?.projectTypes ?? [];
                        return (
                            <section
                                key={service.slug}
                                className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5"
                            >
                                <h2 className="mb-3 text-sm font-semibold text-white">
                                    {service.name} details
                                </h2>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {projectTypeOptions.length > 0 && (
                                        <label>
                                            <span className={labelClass}>
                                                Service / project type
                                            </span>
                                            <PremiumSelect
                                                className={inputClass}
                                                value={service.projectType}
                                                onChange={(event) =>
                                                    setSelectedServices(
                                                        (current) =>
                                                            updateService(
                                                                current,
                                                                service.slug,
                                                                {
                                                                    projectType:
                                                                        event
                                                                            .target
                                                                            .value,
                                                                },
                                                            ),
                                                    )
                                                }
                                            >
                                                <option value="">
                                                    Select a type…
                                                </option>
                                                {projectTypeOptions.map(
                                                    (option) => (
                                                        <option key={option}>
                                                            {option}
                                                        </option>
                                                    ),
                                                )}
                                            </PremiumSelect>
                                        </label>
                                    )}
                                    {(definition?.fields ?? []).map((field) =>
                                        renderField(service, field),
                                    )}
                                    <label className="sm:col-span-2">
                                        <span className={labelClass}>
                                            {definition?.fields.length
                                                ? "Project details / scope (optional)"
                                                : "Service details / scope"}
                                        </span>
                                        <textarea
                                            className={inputClass}
                                            rows={3}
                                            value={service.details}
                                            onChange={(event) =>
                                                setSelectedServices((current) =>
                                                    updateService(
                                                        current,
                                                        service.slug,
                                                        {
                                                            details:
                                                                event.target
                                                                    .value,
                                                        },
                                                    ),
                                                )
                                            }
                                            placeholder={`Add the ${service.name.toLowerCase()} scope or notes`}
                                        />
                                    </label>
                                </div>
                            </section>
                        );
                    })}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#101010] p-4">
                        <p className="text-xs text-slate-400">
                            New projects are created with status{" "}
                            <b className="text-slate-200">In Progress</b>.
                        </p>
                        <button
                            type="submit"
                            disabled={!ready}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#00e5bf] px-4 py-2.5 text-sm font-semibold text-[#05120f] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save size={16} />
                            Create project
                        </button>
                    </div>
                </form>
            ) : !ready ? (
                <div className="rounded-xl border border-white/10 bg-[#101010] p-8 text-center text-sm text-slate-400">
                    Loading projects…
                </div>
            ) : visibleProjects.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#101010] px-5 py-12 text-center">
                    <div className="mx-auto mb-3 grid size-10 place-items-center rounded-xl bg-white/[.05] text-slate-300">
                        <StatusIcon size={18} />
                    </div>
                    <h2 className="text-sm font-semibold text-white">
                        No {listingStatus?.toLowerCase()} projects
                    </h2>
                    <p className="mt-1 text-xs text-slate-400">
                        {listingStatus === "In Progress"
                            ? "New projects will appear here while their deliverables are being completed."
                            : listingStatus === "Active"
                              ? "Move completed projects here when ongoing client services continue."
                              : "Move projects here only after the entire client engagement has ended."}
                    </p>
                    <a
                        className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#00e5bf]"
                        href="/dashboard/projects/create"
                    >
                        Create a project <ArrowRight size={14} />
                    </a>
                </div>
            ) : (
                <div className="grid gap-3">
                    {visibleProjects.map((project) => (
                        <article
                            key={project.id}
                            className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h2 className="text-base font-semibold text-white">
                                        {project.name}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-400">
                                        {project.organization}
                                    </p>
                                </div>
                                <label className="flex items-center gap-2 text-xs text-slate-400">
                                    <span>Move status</span>
                                    <PremiumSelect
                                        aria-label={`Status for ${project.name}`}
                                        className={`${inputClass} min-w-40`}
                                        value={project.status}
                                        onChange={(event) =>
                                            void changeStatus(
                                                project,
                                                event.target
                                                    .value as ProjectStatus,
                                            )
                                        }
                                    >
                                        {statuses.map((status) => (
                                            <option key={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </PremiumSelect>
                                </label>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {project.services.map((service) => (
                                    <span
                                        key={service.slug}
                                        className="rounded-full border border-white/10 bg-white/[.04] px-2.5 py-1 text-[11px] text-slate-300"
                                    >
                                        {service.name}
                                    </span>
                                ))}
                            </div>
                            {project.services.some(
                                (service) =>
                                    service.details ||
                                    service.projectType ||
                                    Object.values(service.fields ?? {}).some(
                                        (value) =>
                                            value !== "" &&
                                            value !== false &&
                                            (!Array.isArray(value) ||
                                                value.length > 0),
                                    ),
                            ) && (
                                <div className="mt-4 grid gap-3 border-t border-white/10 pt-3 sm:grid-cols-2">
                                    {project.services.map((service) => (
                                        <div key={service.slug}>
                                            <h3 className="text-xs font-semibold text-slate-200">
                                                {service.name}
                                            </h3>
                                            {service.projectType && (
                                                <p className="mt-1 text-xs text-slate-400">
                                                    {service.projectType}
                                                </p>
                                            )}
                                            {service.details && (
                                                <p className="mt-1 whitespace-pre-wrap text-xs text-slate-400">
                                                    {service.details}
                                                </p>
                                            )}
                                            {Object.entries(
                                                service.fields ?? {},
                                            )
                                                .filter(
                                                    ([, value]) =>
                                                        value !== "" &&
                                                        value !== false &&
                                                        (!Array.isArray(
                                                            value,
                                                        ) ||
                                                            value.length > 0),
                                                )
                                                .map(([key, value]) => (
                                                    <p
                                                        key={key}
                                                        className="mt-1 text-xs text-slate-400"
                                                    >
                                                        <b className="text-slate-300">
                                                            {quotationServiceForProject(
                                                                service.slug,
                                                            )?.fields.find(
                                                                (field) =>
                                                                    field.id ===
                                                                    key,
                                                            )?.label ?? key}
                                                            :{" "}
                                                        </b>
                                                        {Array.isArray(value)
                                                            ? value.join(", ")
                                                            : String(value)}
                                                    </p>
                                                ))}
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-500">
                                <span>
                                    Created{" "}
                                    {new Date(
                                        project.createdAt,
                                    ).toLocaleDateString()}
                                </span>
                                <span>
                                    {PROJECT_STATUS_INFO[project.status]}
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
