"use client";

import { useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useClientManagement } from "./ClientManagementProvider";
import { SERVICE_OPTIONS, type ClientAccountStatus } from "./client-model";

const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#00e5bf]";
const labelClass = "mb-1.5 block text-xs font-medium text-slate-400";
const dateToday = () => new Date().toISOString().slice(0, 10);

export default function ClientAccountForm() {
    const { clientId } = useParams<{ clientId: string }>();
    const router = useRouter();
    const { data, ready, updateData } = useClientManagement();
    const [selectedClientId, setSelectedClientId] = useState(clientId ?? "");
    const client = data.clients.find(
        (record) => record.id === selectedClientId,
    );
    const [name, setName] = useState("");
    const [reference, setReference] = useState(
        `CA-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    );
    const [type, setType] = useState("Service Engagement");
    const [status, setStatus] = useState<ClientAccountStatus>("Active");
    const [startDate, setStartDate] = useState(dateToday());
    const [endDate, setEndDate] = useState("");
    const [accountManager, setAccountManager] = useState("");
    const [teamMembers, setTeamMembers] = useState("");
    const [contractTitle, setContractTitle] = useState("");
    const [contractNumber, setContractNumber] = useState("");
    const [contractStartDate, setContractStartDate] = useState(dateToday());
    const [contractEndDate, setContractEndDate] = useState("");
    const [contractValue, setContractValue] = useState("");
    const [paymentTerms, setPaymentTerms] = useState(
        "Monthly invoicing, due within 14 days",
    );
    const [contractStatus, setContractStatus] = useState("Active");
    const [contractDocument, setContractDocument] = useState("");
    const [services, setServices] = useState<string[]>([]);
    const [progress, setProgress] = useState("0");
    const [notes, setNotes] = useState("");
    const [deliveryStatus, setDeliveryStatus] = useState("Not started");
    const [serverStatus, setServerStatus] = useState("Not applicable");
    const [hostingStatus, setHostingStatus] = useState("Not applicable");
    const [websiteStatus, setWebsiteStatus] = useState("Not applicable");
    const [domainStatus, setDomainStatus] = useState("Not applicable");
    const [domain, setDomain] = useState("");
    const [hostingProvider, setHostingProvider] = useState("");
    const [renewalDate, setRenewalDate] = useState("");
    const [error, setError] = useState("");

    if (!ready)
        return (
            <p className="p-6 text-sm text-slate-400">
                Loading client accounts…
            </p>
        );
    const toggleService = (service: string) =>
        setServices((current) =>
            current.includes(service)
                ? current.filter((item) => item !== service)
                : [...current, service],
        );
    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!client || !name.trim() || services.length === 0) {
            setError(
                "Choose a client, enter an account name, and select at least one service.",
            );
            return;
        }
        const accountId = crypto.randomUUID();
        const contractId = crypto.randomUUID();
        const contract = {
            id: contractId,
            clientId: client.id,
            accountId,
            title: contractTitle.trim() || `${name.trim()} Service Agreement`,
            number: contractNumber.trim() || reference,
            startDate: contractStartDate,
            endDate: contractEndDate || endDate,
            value: Number(contractValue) || 0,
            currency: client.currency || "PKR",
            paymentTerms,
            status: contractStatus,
            documentReference:
                contractDocument.trim() || "Document reference not provided",
        };
        const account = {
            id: accountId,
            clientId: client.id,
            name: name.trim(),
            reference: reference.trim(),
            type,
            status,
            startDate,
            endDate,
            accountManager,
            teamMembers: teamMembers
                .split(",")
                .map((person) => person.trim())
                .filter(Boolean),
            contractId,
            services,
            progress: Number(progress) || 0,
            notes,
            deliveryStatus,
            serverStatus,
            hostingStatus,
            websiteStatus,
            domainStatus,
            domain,
            hostingProvider,
            renewalDate,
        };
        try {
            const today = dateToday();
            await updateData((current) => ({
                ...current,
                accounts: [account, ...current.accounts],
                contracts: [contract, ...current.contracts],
                activities: [
                    {
                        id: crypto.randomUUID(),
                        clientId: client.id,
                        date: today,
                        title: "Client account created",
                        detail: `${account.name} created with ${services.join(", ")}.`,
                    },
                    ...current.activities,
                ],
            }));
            router.push(`/dashboard/clients/${client.id}/accounts/${account.id}`);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Could not save the client account.",
            );
        }
    };
    const textField = (
        label: string,
        value: string,
        set: (next: string) => void,
        kind = "text",
        required = false,
    ) => (
        <label>
            <span className={labelClass}>
                {label}
                {required && <i className="ml-1 text-red-300">*</i>}
            </span>
            <input
                className={inputClass}
                type={kind}
                value={value}
                required={required}
                onChange={(event) => set(event.target.value)}
            />
        </label>
    );
    const selectField = (
        label: string,
        value: string,
        set: (next: string) => void,
        options: string[],
    ) => (
        <label>
            <span className={labelClass}>{label}</span>
            <select
                className={inputClass}
                value={value}
                onChange={(event) => set(event.target.value)}
            >
                {options.map((option) => (
                    <option key={option}>{option}</option>
                ))}
            </select>
        </label>
    );

    return (
        <form
            onSubmit={submit}
            className="mx-auto flex w-full max-w-[1120px] flex-col gap-4 px-3 py-5 @3xl:px-6"
        >
            <header>
                <Link
                    href={
                        client ? `/dashboard/clients/${client.id}` : "/dashboard/clients"
                    }
                    className="text-xs text-slate-500 hover:text-white"
                >
                    ← Back to client
                </Link>
                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                    Client relationships
                </p>
                <h1 className="mt-1 text-2xl font-semibold text-white">
                    Create Client Account
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                    A client account tracks a contracted service relationship,
                    separate from the client identity record.
                </p>
            </header>
            {error && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-400/20 bg-red-400/[.07] p-3 text-sm text-red-200"
                >
                    {error}
                </p>
            )}
            <section className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5">
                <h2 className="text-sm font-semibold text-white">
                    Client association
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label>
                        <span className={labelClass}>
                            Select existing client *
                        </span>
                        <select
                            required
                            className={inputClass}
                            value={selectedClientId}
                            onChange={(event) =>
                                setSelectedClientId(event.target.value)
                            }
                        >
                            <option value="">Choose a client…</option>
                            {data.clients.map((record) => (
                                <option key={record.id} value={record.id}>
                                    {record.organizationName || record.name} ·{" "}
                                    {record.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="rounded-lg border border-white/[.07] bg-white/[.02] p-3 text-xs text-slate-400">
                        <b className="text-slate-200">
                            {client?.organizationName ||
                                client?.name ||
                                "Client details will appear here"}
                        </b>
                        <span className="mt-1 block">
                            {client
                                ? `${client.contactPerson || client.name} · ${client.email} · ${client.phone}`
                                : "Select a client to autofill the account association."}
                        </span>
                    </div>
                </div>
            </section>
            <section className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5">
                <h2 className="text-sm font-semibold text-white">
                    Account information
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {textField("Account name", name, setName, "text", true)}
                    {textField(
                        "Account reference / ID",
                        reference,
                        setReference,
                        "text",
                        true,
                    )}
                    {selectField("Account type", type, setType, [
                        "Service Engagement",
                        "Managed Services",
                        "Implementation",
                        "Monthly Retainer",
                        "Fixed Scope",
                        "Other",
                    ])}
                    {selectField(
                        "Account status",
                        status,
                        (value) => setStatus(value as ClientAccountStatus),
                        ["Active", "Completed", "On Hold"],
                    )}
                    {textField(
                        "Account start date",
                        startDate,
                        setStartDate,
                        "date",
                        true,
                    )}
                    {textField("Account end date", endDate, setEndDate, "date")}
                    {textField(
                        "Account manager",
                        accountManager,
                        setAccountManager,
                    )}
                    {textField(
                        "Assigned team members (comma separated)",
                        teamMembers,
                        setTeamMembers,
                    )}
                    <label className="sm:col-span-2">
                        <span className={labelClass}>
                            Select account services *
                        </span>
                        <div className="flex flex-wrap gap-2">
                            {SERVICE_OPTIONS.map((service) => (
                                <label
                                    key={service}
                                    className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#121212] px-3 py-2 text-xs text-slate-200"
                                >
                                    <input
                                        type="checkbox"
                                        checked={services.includes(service)}
                                        onChange={() => toggleService(service)}
                                    />
                                    {service}
                                </label>
                            ))}
                        </div>
                    </label>
                </div>
            </section>
            <section className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5">
                <h2 className="text-sm font-semibold text-white">
                    Contract information
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {textField(
                        "Contract title",
                        contractTitle,
                        setContractTitle,
                    )}
                    {textField(
                        "Contract number",
                        contractNumber,
                        setContractNumber,
                    )}
                    {textField(
                        "Contract start date",
                        contractStartDate,
                        setContractStartDate,
                        "date",
                    )}
                    {textField(
                        "Contract end date",
                        contractEndDate,
                        setContractEndDate,
                        "date",
                    )}
                    {textField(
                        "Contract value",
                        contractValue,
                        setContractValue,
                        "number",
                    )}
                    {selectField(
                        "Contract status",
                        contractStatus,
                        setContractStatus,
                        ["Active", "Draft", "Completed", "Expired"],
                    )}
                    <label className="sm:col-span-2">
                        <span className={labelClass}>Payment terms</span>
                        <textarea
                            className={inputClass}
                            rows={2}
                            value={paymentTerms}
                            onChange={(event) =>
                                setPaymentTerms(event.target.value)
                            }
                        />
                    </label>
                    {textField(
                        "Contract PDF / document reference",
                        contractDocument,
                        setContractDocument,
                    )}
                </div>
            </section>
            <section className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5">
                <h2 className="text-sm font-semibold text-white">
                    Operational information
                </h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {textField(
                        "Current progress (%)",
                        progress,
                        setProgress,
                        "number",
                    )}
                    {textField(
                        "Renewal date",
                        renewalDate,
                        setRenewalDate,
                        "date",
                    )}
                    {textField(
                        "Service delivery status",
                        deliveryStatus,
                        setDeliveryStatus,
                    )}
                    {textField("Server status", serverStatus, setServerStatus)}
                    {textField(
                        "Hosting status",
                        hostingStatus,
                        setHostingStatus,
                    )}
                    {textField(
                        "Website live status",
                        websiteStatus,
                        setWebsiteStatus,
                    )}
                    {textField("Domain status", domainStatus, setDomainStatus)}
                    {textField("Domain information", domain, setDomain)}
                    {textField(
                        "Hosting provider",
                        hostingProvider,
                        setHostingProvider,
                    )}
                    <label className="sm:col-span-2">
                        <span className={labelClass}>Account notes</span>
                        <textarea
                            className={inputClass}
                            rows={3}
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                        />
                    </label>
                </div>
            </section>
            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300"
                >
                    Cancel
                </button>
                <button className="rounded-lg bg-[#00e5bf] px-4 py-2 text-sm font-semibold text-[#05120f]">
                    Create client account
                </button>
            </div>
        </form>
    );
}
