"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ClientRecord } from "./client-model";
import { CLIENT_INDUSTRIES, CLIENT_STATUSES } from "./client-model";
import { useClientManagement } from "./ClientManagementProvider";

const inputClass =
    "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2.5 text-sm text-white outline-none focus:border-[#00e5bf]";
const labelClass = "mb-1.5 block text-xs font-medium text-slate-400";
type ClientTextKey = {
    [Key in keyof ClientRecord]: ClientRecord[Key] extends string ? Key : never;
}[keyof ClientRecord];
type Field = {
    key: ClientTextKey;
    label: string;
    kind?:
        | "text"
        | "email"
        | "tel"
        | "url"
        | "date"
        | "textarea"
        | "industry"
        | "status"
        | "source";
};

const sections: { title: string; description?: string; fields: Field[] }[] = [
    {
        title: "Basic information",
        fields: [
            { key: "type", label: "Client type" },
            { key: "name", label: "Client / contact name" },
            { key: "organizationName", label: "Organization name" },
            { key: "website", label: "Organization website", kind: "url" },
            { key: "industry", label: "Industry", kind: "industry" },
            { key: "organizationSize", label: "Organization size" },
            {
                key: "businessAddress",
                label: "Business address",
                kind: "textarea",
            },
            { key: "city", label: "City" },
            { key: "country", label: "Country" },
            {
                key: "businessDescription",
                label: "Business description",
                kind: "textarea",
            },
        ],
    },
    {
        title: "Contact information",
        fields: [
            { key: "contactPerson", label: "Primary contact person" },
            { key: "designation", label: "Designation / job title" },
            { key: "email", label: "Email address", kind: "email" },
            { key: "phone", label: "Primary phone number", kind: "tel" },
            { key: "whatsapp", label: "WhatsApp number", kind: "tel" },
            {
                key: "secondaryPhone",
                label: "Secondary phone number",
                kind: "tel",
            },
            {
                key: "alternativeEmail",
                label: "Alternative email",
                kind: "email",
            },
        ],
    },
    {
        title: "Business information",
        fields: [
            {
                key: "offerings",
                label: "Products or services offered",
                kind: "textarea",
            },
            {
                key: "requirements",
                label: "Business requirements",
                kind: "textarea",
            },
            { key: "goals", label: "Client business goals", kind: "textarea" },
            {
                key: "businessNotes",
                label: "Additional business notes",
                kind: "textarea",
            },
        ],
    },
    {
        title: "Financial information",
        description:
            "Visible only inside this local client-management workspace. Bank details are stored in the browser's encrypted secure store.",
        fields: [
            {
                key: "billingAddress",
                label: "Billing address",
                kind: "textarea",
            },
            { key: "taxNumber", label: "Tax / registration number" },
            { key: "bankName", label: "Bank name" },
            { key: "bankAccountTitle", label: "Bank account title" },
            { key: "bankAccount", label: "Bank account number / IBAN" },
            { key: "paymentPreferences", label: "Payment preferences" },
            { key: "currency", label: "Default currency" },
        ],
    },
    {
        title: "Internal information",
        fields: [
            { key: "source", label: "Client source", kind: "source" },
            { key: "assignedTeamMember", label: "Assigned team member" },
            { key: "status", label: "Relationship status", kind: "status" },
            { key: "clientSince", label: "Client since", kind: "date" },
            { key: "internalNotes", label: "Internal notes", kind: "textarea" },
        ],
    },
];

function blankClient(): ClientRecord {
    return {
        id: "",
        type: "Organization",
        name: "",
        organizationName: "",
        website: "",
        industry: "Technology",
        businessDescription: "",
        organizationSize: "",
        businessAddress: "",
        city: "",
        country: "Pakistan",
        contactPerson: "",
        email: "",
        phone: "",
        whatsapp: "",
        secondaryPhone: "",
        alternativeEmail: "",
        designation: "",
        offerings: "",
        requirements: "",
        goals: "",
        businessNotes: "",
        billingAddress: "",
        taxNumber: "",
        bankName: "",
        bankAccountTitle: "",
        bankAccount: "",
        paymentPreferences: "Bank transfer",
        currency: "PKR",
        source: "Referral",
        assignedTeamMember: "",
        internalNotes: "",
        status: "Prospect",
        clientSince: new Date().toISOString().slice(0, 10),
        registeredAt: new Date().toISOString().slice(0, 10),
        documents: [],
    };
}

export default function ClientForm({ initial }: { initial?: ClientRecord }) {
    const router = useRouter();
    const { updateData } = useClientManagement();
    const [form, setForm] = useState<ClientRecord>(
        () => initial ?? blankClient(),
    );
    const [documentLines, setDocumentLines] = useState(() =>
        (initial?.documents ?? [])
            .map(
                (document) =>
                    `${document.type} | ${document.name} | ${document.reference}`,
            )
            .join("\n"),
    );
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const field = (item: Field) => {
        const value = String(form[item.key] ?? "");
        const setValue = (next: string) =>
            setForm((current) => ({ ...current, [item.key]: next }));
        return (
            <label
                key={item.key}
                className={item.kind === "textarea" ? "sm:col-span-2" : ""}
            >
                <span className={labelClass}>
                    {item.label}
                    {["name", "email", "phone", "city", "country"].includes(
                        item.key,
                    ) && <i className="ml-1 text-red-300">*</i>}
                </span>
                {item.kind === "textarea" ? (
                    <textarea
                        className={inputClass}
                        rows={3}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    />
                ) : item.key === "type" ? (
                    <select
                        className={inputClass}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    >
                        <option>Organization</option>
                        <option>Individual</option>
                    </select>
                ) : item.kind === "industry" ? (
                    <select
                        className={inputClass}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    >
                        {CLIENT_INDUSTRIES.map((industry) => (
                            <option key={industry}>{industry}</option>
                        ))}
                    </select>
                ) : item.kind === "status" ? (
                    <select
                        className={inputClass}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    >
                        {CLIENT_STATUSES.map((status) => (
                            <option key={status}>{status}</option>
                        ))}
                    </select>
                ) : item.kind === "source" ? (
                    <select
                        className={inputClass}
                        value={value}
                        onChange={(event) => setValue(event.target.value)}
                    >
                        {[
                            "Referral",
                            "Website",
                            "Social Media",
                            "Direct Contact",
                            "Partner",
                            "Other",
                        ].map((source) => (
                            <option key={source}>{source}</option>
                        ))}
                    </select>
                ) : (
                    <input
                        className={inputClass}
                        type={item.kind ?? "text"}
                        value={value}
                        required={[
                            "name",
                            "email",
                            "phone",
                            "city",
                            "country",
                        ].includes(item.key)}
                        onChange={(event) => setValue(event.target.value)}
                    />
                )}
            </label>
        );
    };

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (form.type === "Organization" && !form.organizationName.trim()) {
            setError("Enter the organization name.");
            return;
        }
        setBusy(true);
        setError("");
        try {
            const now = new Date().toISOString();
            const documents = documentLines
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean)
                .map((line, index) => {
                    const [type = "Document", name = line, reference = ""] =
                        line.split("|").map((part) => part.trim());
                    return {
                        id: form.documents[index]?.id ?? crypto.randomUUID(),
                        type,
                        name,
                        reference,
                        addedAt:
                            form.documents[index]?.addedAt ?? now.slice(0, 10),
                    };
                });
            const record: ClientRecord = {
                ...form,
                id: initial?.id ?? crypto.randomUUID(),
                name: form.name.trim(),
                organizationName: form.organizationName.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                registeredAt: initial?.registeredAt ?? now.slice(0, 10),
                documents,
            };
            await updateData((current) => ({
                ...current,
                clients: initial
                    ? current.clients.map((client) =>
                          client.id === initial.id ? record : client,
                      )
                    : [record, ...current.clients],
                activities: [
                    {
                        id: crypto.randomUUID(),
                        clientId: record.id,
                        date: now.slice(0, 10),
                        title: initial
                            ? "Client profile updated"
                            : "Client registered",
                        detail: `${record.organizationName || record.name} ${initial ? "profile updated" : "added to the client directory"}.`,
                    },
                    ...current.activities,
                ],
            }));
            router.push(`/dashboard/clients/${record.id}`);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Could not save client.",
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <form
            onSubmit={submit}
            className="mx-auto flex w-full max-w-[1120px] flex-col gap-4 px-3 py-5 @3xl:px-6"
        >
            <header>
                <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#00e5bf]">
                    Client Directory
                </p>
                <h1 className="mt-1 text-2xl font-semibold text-white">
                    {initial ? "Edit client" : "Create client"}
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                    Store the client relationship and organization details.
                    Client accounts are created separately.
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
            {sections.map((section) => (
                <section
                    key={section.title}
                    className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5"
                >
                    <h2 className="text-sm font-semibold text-white">
                        {section.title}
                    </h2>
                    {section.description && (
                        <p className="mt-1 text-xs text-slate-400">
                            {section.description}
                        </p>
                    )}
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {section.fields.map(field)}
                    </div>
                </section>
            ))}
            <section className="rounded-xl border border-white/10 bg-[#101010] p-4 @3xl:p-5">
                <h2 className="text-sm font-semibold text-white">
                    Documents & references
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                    Enter one reference per line using: Document type | name |
                    reference
                </p>
                <textarea
                    className={`${inputClass} mt-3`}
                    rows={4}
                    value={documentLines}
                    onChange={(event) => setDocumentLines(event.target.value)}
                    placeholder="Business document | Company registration | REG-2026-01"
                />
            </section>
            <div className="flex justify-end gap-2">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                    Cancel
                </button>
                <button
                    disabled={busy}
                    className="rounded-lg bg-[#00e5bf] px-4 py-2 text-sm font-semibold text-[#06120f] disabled:opacity-50"
                >
                    {busy
                        ? "Saving…"
                        : initial
                          ? "Save changes"
                          : "Create client"}
                </button>
            </div>
        </form>
    );
}
