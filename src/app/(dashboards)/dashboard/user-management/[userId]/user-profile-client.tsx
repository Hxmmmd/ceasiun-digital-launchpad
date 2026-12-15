"use client";
import { PremiumSelect } from "@/components/ui/premium-select";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
    ArrowLeft,
    Building2,
    CalendarDays,
    Check,
    CircleUserRound,
    Clock3,
    FileText,
    LockKeyhole,
    Pencil,
    Save,
    ShieldCheck,
    UserRoundX,
    X,
} from "lucide-react";
import {
    ACCOUNT_TYPES,
    BUSINESS_ROLE_OPTIONS,
} from "@/lib/team-user-management-constants";

type FileInfo = {
    id: string;
    kind: string;
    fileName: string;
    contentType: string;
    sizeBytes: number;
    createdAt: string;
};
type Profile = Record<string, string | null> & {
    firstName: string | null;
    lastName: string | null;
};
type Account = {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string | null;
    isActive: boolean;
    image: string | null;
    createdAt: string;
    updatedAt: string;
    protected: boolean;
    profile: Profile | null;
    clientMembership: {
        portalRole: string;
        jobTitle: string | null;
        department: string | null;
        notes: string | null;
        organization: { id: string; name: string };
    } | null;
    privateFiles: FileInfo[];
    auditTargets: {
        id: string;
        action: string;
        summary: string;
        createdAt: string;
        actor: { name: string };
    }[];
};
type Organization = { id: string; name: string };

const editableFields: [keyof Profile, string][] = [
    ["firstName", "First name"],
    ["lastName", "Last name"],
    ["dateOfBirth", "Date of birth"],
    ["addressLine", "Address"],
    ["postalCode", "Postal code"],
    ["city", "City"],
    ["stateProvince", "State / province"],
    ["country", "Country"],
    ["identityDocumentType", "Identity document type"],
    ["identityDocumentNumber", "Identity document number"],
    ["identityDocumentIssueDate", "Issue date"],
    ["adminSpecialization", "Administrative specialization"],
    ["customAdminSpecialization", "Custom specialization"],
    ["adminDesignation", "Designation"],
    ["managerDepartment", "Department"],
    ["managementArea", "Management area"],
    ["managerDesignation", "Designation"],
    ["reportingManagerId", "Reporting manager ID"],
    ["employeeCategory", "Employee category"],
    ["customEmployeeCategory", "Custom category"],
    ["employeeDesignation", "Designation"],
    ["joiningDate", "Joining date"],
    ["resumeLink", "Resume link"],
    ["portfolioLink", "Portfolio link"],
    ["notes", "Additional notes"],
];

function dateValue(value: string | null | undefined) {
    return value ? new Date(value).toISOString().slice(0, 10) : "";
}

export default function UserProfileClient({ userId }: { userId: string }) {
    const [account, setAccount] = useState<Account | null>(null);
    const [form, setForm] = useState<Record<string, string>>({});
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [fileKind, setFileKind] = useState("identityFront");

    const load = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await fetch(
                `/api/team/user-management/${userId}`,
                { cache: "no-store" },
            );
            const result = await response.json();
            if (!response.ok)
                throw new Error(result.error || "Unable to load this account.");
            setAccount(result);
            const profile = result.profile || {};
            const fields = Object.fromEntries(
                editableFields.map(([key]) => [
                    key,
                    key.toLowerCase().includes("date")
                        ? dateValue(profile[key] as string | null)
                        : (profile[key] as string | null) || "",
                ]),
            );
            setForm({
                ...fields,
                email: result.email,
                phone: result.phone || "",
                accountType:
                    result.role === "admin"
                        ? "Admin"
                        : result.role === "client"
                          ? "Client"
                          : "Regular User",
                businessRole: result.clientMembership ? "Client" : "",
                isActive: String(result.isActive),
                organizationId: result.clientMembership?.organization.id || "",
                clientPortalRole:
                    result.clientMembership?.portalRole || "Client Member",
                clientJobTitle: result.clientMembership?.jobTitle || "",
                clientDepartment: result.clientMembership?.department || "",
                clientNotes: result.clientMembership?.notes || "",
            });
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Unable to load this account.",
            );
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        void load();
    }, [load]);
    useEffect(() => {
        fetch("/api/team/user-management?organizations=1", {
            cache: "no-store",
        })
            .then((response) =>
                response.ok ? response.json() : { organizations: [] },
            )
            .then((result) => setOrganizations(result.organizations));
    }, []);

    async function save() {
        setSaving(true);
        setError("");
        try {
            const response = await fetch(
                `/api/team/user-management/${userId}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        accountType: form.accountType,
                        isActive: form.isActive === "true",
                        firstName: form.firstName,
                        lastName: form.lastName,
                        email: form.email,
                        phone: form.phone,
                        addressLine: form.addressLine,
                        postalCode: form.postalCode,
                        city: form.city,
                        stateProvince: form.stateProvince,
                        country: form.country,
                        dateOfBirth: form.dateOfBirth,
                        identityDocumentType: form.identityDocumentType,
                        identityDocumentNumber: form.identityDocumentNumber,
                        identityDocumentIssueDate:
                            form.identityDocumentIssueDate,
                        notes: form.notes,
                    }),
                },
            );
            const result = await response.json();
            if (!response.ok)
                throw new Error(
                    result.error || "Unable to save profile changes.",
                );
            setEditing(false);
            await load();
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Unable to save profile changes.",
            );
        } finally {
            setSaving(false);
        }
    }

    async function setStatus(isActive: boolean) {
        setSaving(true);
        setError("");
        try {
            const response = await fetch(
                `/api/team/user-management/${userId}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ isActive }),
                },
            );
            const result = await response.json();
            if (!response.ok)
                throw new Error(
                    result.error || "Unable to update account status.",
                );
            await load();
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Unable to update account status.",
            );
        } finally {
            setSaving(false);
        }
    }

    async function uploadFile(file?: File) {
        if (!file) return;
        setSaving(true);
        setError("");
        const body = new FormData();
        body.set("kind", fileKind);
        body.set("file", file);
        try {
            const response = await fetch(
                `/api/team/user-management/${userId}/files`,
                { method: "POST", body },
            );
            const result = await response.json();
            if (!response.ok)
                throw new Error(
                    result.error || "Unable to upload this private file.",
                );
            await load();
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Unable to upload this private file.",
            );
        } finally {
            setSaving(false);
        }
    }

    async function removeFile(fileId: string) {
        setSaving(true);
        setError("");
        try {
            const response = await fetch(
                `/api/team/user-management/${userId}/files/${fileId}`,
                { method: "DELETE" },
            );
            const result = await response.json();
            if (!response.ok)
                throw new Error(result.error || "Unable to remove this file.");
            await load();
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Unable to remove this file.",
            );
        } finally {
            setSaving(false);
        }
    }

    function field(name: string, label: string, type = "text") {
        return (
            <label className="um-field" key={name}>
                <span>{label}</span>
                <input
                    type={type}
                    value={form[name] || ""}
                    onChange={(event) =>
                        setForm((current) => ({
                            ...current,
                            [name]: event.target.value,
                        }))
                    }
                />
            </label>
        );
    }

    if (loading)
        return (
            <main className="um-page">
                <div className="um-loading-lines" />
                <div className="um-loading-lines" />
            </main>
        );
    if (!account)
        return (
            <main className="um-page">
                <div className="um-error" role="alert">
                    {error || "Account not found."}
                </div>
                <Link
                    className="um-text-link"
                    href="/dashboard/user-management/search"
                >
                    <ArrowLeft size={15} /> Back to search
                </Link>
            </main>
        );
    const data = account.profile;
    const displayName =
        [data?.firstName, data?.lastName].filter(Boolean).join(" ") ||
        account.name;

    return (
        <main className="um-page">
            <Link
                className="um-text-link"
                href="/dashboard/user-management/search"
            >
                <ArrowLeft size={15} /> Back to directory
            </Link>
            <header className="um-profile-header">
                <div className="um-profile-person">
                    {account.privateFiles.find(
                        (file) => file.kind === "profilePhoto",
                    ) ? (
                        <img
                            className="um-profile-avatar-image"
                            src={`/api/team/user-management/${userId}/files/${account.privateFiles.find((file) => file.kind === "profilePhoto")!.id}`}
                            alt=""
                        />
                    ) : (
                        <div className="um-profile-avatar">
                            <CircleUserRound size={28} />
                        </div>
                    )}
                    <div>
                        <p className="um-eyebrow">ACCOUNT PROFILE</p>
                        <h1>{displayName}</h1>
                        <p>
                            {account.email} <span>·</span>{" "}
                            {account.role || "Unassigned"}
                        </p>
                        <div className="um-profile-meta">
                            <span
                                className={`um-status-badge ${account.isActive ? "is-active" : "is-disabled"}`}
                            >
                                <i />
                                {account.isActive ? "Active" : "Disabled"}
                            </span>
                            <span>
                                Created{" "}
                                {new Date(
                                    account.createdAt,
                                ).toLocaleDateString()}
                            </span>
                            {account.clientMembership && (
                                <span>
                                    <Building2 size={13} />
                                    {account.clientMembership.organization.name}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <div className="um-actions">
                    {!account.protected && (
                        <button
                            className="um-button um-button-quiet"
                            disabled={saving}
                            onClick={() => void setStatus(!account.isActive)}
                        >
                            {account.isActive ? (
                                <>
                                    <UserRoundX size={16} /> Disable
                                </>
                            ) : (
                                <>
                                    <Check size={16} /> Enable
                                </>
                            )}
                        </button>
                    )}
                    {!account.protected &&
                        (editing ? (
                            <>
                                <button
                                    className="um-button um-button-quiet"
                                    onClick={() => {
                                        setEditing(false);
                                        void load();
                                    }}
                                >
                                    <X size={16} /> Cancel
                                </button>
                                <button
                                    className="um-button um-button-primary"
                                    disabled={saving}
                                    onClick={() => void save()}
                                >
                                    <Save size={16} />
                                    {saving ? "Saving…" : "Save changes"}
                                </button>
                            </>
                        ) : (
                            <button
                                className="um-button um-button-primary"
                                onClick={() => setEditing(true)}
                            >
                                <Pencil size={16} /> Edit profile
                            </button>
                        ))}
                </div>
            </header>
            {account.protected && (
                <div className="um-protected-note">
                    <ShieldCheck size={17} /> This is the protected Super Admin
                    account. Role, profile and status changes are locked.
                </div>
            )}
            {error && (
                <div className="um-error" role="alert">
                    {error}
                </div>
            )}
            <div className="um-profile-grid">
                <section className="um-panel um-profile-card">
                    <div className="um-panel-title">
                        <div>
                            <h3>Account & access</h3>
                            <p>Authentication account and system role</p>
                        </div>
                        <ShieldCheck size={17} />
                    </div>
                    {editing && !account.protected ? (
                        <div className="um-profile-fields">
                            <label className="um-field">
                                <span>Account category</span>
                                <PremiumSelect
                                    value={form.accountType}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            accountType: event.target.value,
                                        }))
                                    }
                                >
                                    {ACCOUNT_TYPES.map((type) => (
                                        <option key={type}>{type}</option>
                                    ))}
                                </PremiumSelect>
                            </label>
                            <label className="um-field">
                                <span>Business role (UI only)</span>
                                <PremiumSelect
                                    value={form.businessRole}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            businessRole: event.target.value,
                                        }))
                                    }
                                >
                                    <option value="">Choose a role</option>
                                    {BUSINESS_ROLE_OPTIONS.map((role) => (
                                        <option key={role}>{role}</option>
                                    ))}
                                </PremiumSelect>
                            </label>
                            <p className="um-muted">
                                Business-role choices are shown for planning and
                                do not grant access or save as account roles.
                            </p>
                            {field("email", "Email address", "email")}
                            {field("phone", "Phone number", "tel")}
                            <label className="um-checkbox">
                                <input
                                    type="checkbox"
                                    checked={form.isActive === "true"}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            isActive: String(
                                                event.target.checked,
                                            ),
                                        }))
                                    }
                                />
                                <span>Account is enabled</span>
                            </label>
                        </div>
                    ) : (
                        <div className="um-detail-list">
                            <p>
                                <span>Account category</span>
                                <b>
                                    {account.role === "admin"
                                        ? "Admin"
                                        : account.role === "client"
                                          ? "Client"
                                          : "Regular User"}
                                </b>
                            </p>
                            <p>
                                <span>Email</span>
                                <b>{account.email}</b>
                            </p>
                            <p>
                                <span>Phone</span>
                                <b>{account.phone || "Not provided"}</b>
                            </p>
                            <p>
                                <span>Status</span>
                                <b>
                                    {account.isActive ? "Enabled" : "Disabled"}
                                </b>
                            </p>
                            <p>
                                <span>Account ID</span>
                                <code>{account.id}</code>
                            </p>
                            <p>
                                <span>Last updated</span>
                                <b>
                                    {new Date(
                                        account.updatedAt,
                                    ).toLocaleString()}
                                </b>
                            </p>
                        </div>
                    )}
                </section>
                <section className="um-panel um-profile-card">
                    <div className="um-panel-title">
                        <div>
                            <h3>Personal & contact</h3>
                            <p>Identity, contact and address information</p>
                        </div>
                        <CircleUserRound size={17} />
                    </div>
                    {editing && !account.protected ? (
                        <div className="um-profile-fields">
                            {field("firstName", "First name")}
                            {field("lastName", "Last name")}
                            {field("dateOfBirth", "Date of birth", "date")}
                            {field("addressLine", "Address")}
                            {field("city", "City")}
                            {field("stateProvince", "State / province")}
                            {field("postalCode", "Postal code")}
                            {field("country", "Country")}
                        </div>
                    ) : (
                        <div className="um-detail-list">
                            <p>
                                <span>Name</span>
                                <b>{displayName}</b>
                            </p>
                            <p>
                                <span>Date of birth</span>
                                <b>
                                    {data?.dateOfBirth
                                        ? new Date(
                                              data.dateOfBirth,
                                          ).toLocaleDateString()
                                        : "Not provided"}
                                </b>
                            </p>
                            <p>
                                <span>Address</span>
                                <b>{data?.addressLine || "Not provided"}</b>
                            </p>
                            <p>
                                <span>City / region</span>
                                <b>
                                    {[
                                        data?.city,
                                        data?.stateProvince,
                                        data?.postalCode,
                                    ]
                                        .filter(Boolean)
                                        .join(", ") || "Not provided"}
                                </b>
                            </p>
                            <p>
                                <span>Country</span>
                                <b>{data?.country || "Not provided"}</b>
                            </p>
                        </div>
                    )}
                </section>
                <section className="um-panel um-profile-card">
                    <div className="um-panel-title">
                        <div>
                            <h3>Professional details</h3>
                            <p>Department and role-specific profile</p>
                        </div>
                        <FileText size={17} />
                    </div>
                    {editing && !account.protected ? (
                        <div className="um-profile-fields">
                            {(form.businessRole === "Admin"
                                ? [
                                      [
                                          "adminSpecialization",
                                          "Administrative specialization",
                                      ],
                                      [
                                          "customAdminSpecialization",
                                          "Custom specialization",
                                      ],
                                      ["adminDesignation", "Designation"],
                                  ]
                                : form.businessRole === "Manager"
                                  ? [
                                        ["managerDepartment", "Department"],
                                        ["managementArea", "Management area"],
                                        ["managerDesignation", "Designation"],
                                        [
                                            "reportingManagerId",
                                            "Reporting manager ID",
                                        ],
                                    ]
                                  : form.businessRole === "Employee"
                                    ? [
                                          [
                                              "employeeCategory",
                                              "Employee category",
                                          ],
                                          [
                                              "customEmployeeCategory",
                                              "Custom category",
                                          ],
                                          [
                                              "employeeDesignation",
                                              "Designation",
                                          ],
                                          ["joiningDate", "Joining date"],
                                          ["resumeLink", "Resume link"],
                                          ["portfolioLink", "Portfolio link"],
                                      ]
                                    : []
                            ).map(([key, label]) =>
                                field(
                                    key,
                                    label,
                                    key.toLowerCase().includes("date")
                                        ? "date"
                                        : key.toLowerCase().includes("link")
                                          ? "url"
                                          : "text",
                                ),
                            )}
                            {field("notes", "Additional notes")}
                        </div>
                    ) : (
                        <div className="um-detail-list">
                            <p>
                                <span>Department / specialization</span>
                                <b>
                                    {data?.employeeCategory ||
                                        data?.customEmployeeCategory ||
                                        data?.managerDepartment ||
                                        data?.adminSpecialization ||
                                        "Not provided"}
                                </b>
                            </p>
                            <p>
                                <span>Designation</span>
                                <b>
                                    {data?.employeeDesignation ||
                                        data?.managerDesignation ||
                                        data?.adminDesignation ||
                                        "Not provided"}
                                </b>
                            </p>
                            <p>
                                <span>Management area</span>
                                <b>{data?.managementArea || "Not provided"}</b>
                            </p>
                            <p>
                                <span>Resume / portfolio</span>
                                <b>
                                    {data?.resumeLink || data?.portfolioLink ? (
                                        <>
                                            {data.resumeLink && (
                                                <a
                                                    href={data.resumeLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    Resume
                                                </a>
                                            )}
                                            {data.resumeLink &&
                                                data.portfolioLink &&
                                                " · "}
                                            {data.portfolioLink && (
                                                <a
                                                    href={data.portfolioLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    Portfolio
                                                </a>
                                            )}
                                        </>
                                    ) : (
                                        "Not provided"
                                    )}
                                </b>
                            </p>
                        </div>
                    )}
                </section>
                <section className="um-panel um-profile-card">
                    <div className="um-panel-title">
                        <div>
                            <h3>Identity documents</h3>
                            <p>
                                Restricted records, visible to authorized
                                administrators
                            </p>
                        </div>
                        <LockKeyhole size={17} />
                    </div>
                    {editing && !account.protected ? (
                        <div className="um-profile-fields">
                            {field("identityDocumentType", "Document type")}
                            {field("identityDocumentNumber", "Document number")}
                            {field(
                                "identityDocumentIssueDate",
                                "Issue date",
                                "date",
                            )}
                        </div>
                    ) : (
                        <div className="um-detail-list">
                            <p>
                                <span>Document type</span>
                                <b>
                                    {data?.identityDocumentType ||
                                        "Not provided"}
                                </b>
                            </p>
                            <p>
                                <span>Document number</span>
                                <b>
                                    {data?.identityDocumentNumber ||
                                        "Not provided"}
                                </b>
                            </p>
                            <p>
                                <span>Issue date</span>
                                <b>
                                    {data?.identityDocumentIssueDate
                                        ? new Date(
                                              data.identityDocumentIssueDate,
                                          ).toLocaleDateString()
                                        : "Not provided"}
                                </b>
                            </p>
                            {account.privateFiles
                                .filter((file) =>
                                    file.kind.startsWith("identity"),
                                )
                                .map((file) => (
                                    <p key={file.id}>
                                        <span>
                                            {file.kind === "identityFront"
                                                ? "Front document"
                                                : "Back document"}
                                        </span>
                                        <b>
                                            <a
                                                href={`/api/team/user-management/${userId}/files/${file.id}`}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {file.fileName}
                                            </a>
                                        </b>
                                    </p>
                                ))}
                        </div>
                    )}
                </section>
                <section className="um-panel um-profile-card">
                    <div className="um-panel-title">
                        <div>
                            <h3>Client portal membership</h3>
                            <p>
                                Organization-scoped access (separate from
                                Ceasiun roles)
                            </p>
                        </div>
                        <Building2 size={17} />
                    </div>
                    {editing &&
                    !account.protected &&
                    form.businessRole === "Client" ? (
                        <div className="um-profile-fields">
                            <label className="um-field">
                                <span>Organization</span>
                                <PremiumSelect
                                    value={form.organizationId}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            organizationId: event.target.value,
                                        }))
                                    }
                                >
                                    <option value="">
                                        Choose organization
                                    </option>
                                    {organizations.map((org) => (
                                        <option key={org.id} value={org.id}>
                                            {org.name}
                                        </option>
                                    ))}
                                </PremiumSelect>
                            </label>
                            <label className="um-field">
                                <span>Portal role</span>
                                <PremiumSelect
                                    value={form.clientPortalRole}
                                    onChange={(event) =>
                                        setForm((current) => ({
                                            ...current,
                                            clientPortalRole:
                                                event.target.value,
                                        }))
                                    }
                                >
                                    <option>Client Admin</option>
                                    <option>Client Member</option>
                                </PremiumSelect>
                            </label>
                            {field("clientJobTitle", "Job title")}
                            {field("clientDepartment", "Department / team")}
                        </div>
                    ) : account.clientMembership ? (
                        <div className="um-detail-list">
                            <p>
                                <span>Organization</span>
                                <b>
                                    {account.clientMembership.organization.name}
                                </b>
                            </p>
                            <p>
                                <span>Portal role</span>
                                <b>{account.clientMembership.portalRole}</b>
                            </p>
                            <p>
                                <span>Job title</span>
                                <b>
                                    {account.clientMembership.jobTitle ||
                                        "Not provided"}
                                </b>
                            </p>
                            <p>
                                <span>Department / team</span>
                                <b>
                                    {account.clientMembership.department ||
                                        "Not provided"}
                                </b>
                            </p>
                        </div>
                    ) : (
                        <p className="um-empty">
                            This account is not linked to a client organization.
                        </p>
                    )}
                </section>
                <section className="um-panel um-profile-card">
                    <div className="um-panel-title">
                        <div>
                            <h3>Private files</h3>
                            <p>
                                Encrypted in the database and available only
                                through authorized access
                            </p>
                        </div>
                        <LockKeyhole size={17} />
                    </div>
                    {!account.protected && (
                        <div className="um-file-upload-row">
                            <PremiumSelect
                                aria-label="File type"
                                value={fileKind}
                                onChange={(event) =>
                                    setFileKind(event.target.value)
                                }
                            >
                                <option value="profilePhoto">
                                    Profile photo
                                </option>
                                <option value="identityFront">
                                    Identity front
                                </option>
                                <option value="identityBack">
                                    Identity back
                                </option>
                                <option value="resumeFile">Resume PDF</option>
                            </PremiumSelect>
                            <label className="um-button um-button-quiet">
                                <FileText size={15} />
                                {saving ? "Saving…" : "Upload private file"}
                                <input
                                    type="file"
                                    disabled={saving}
                                    accept={
                                        fileKind === "resumeFile"
                                            ? "application/pdf"
                                            : "image/png,image/jpeg,image/webp,application/pdf"
                                    }
                                    onChange={(event) =>
                                        void uploadFile(event.target.files?.[0])
                                    }
                                />
                            </label>
                        </div>
                    )}
                    {account.privateFiles.length ? (
                        <div className="um-file-list">
                            {account.privateFiles.map((file) => (
                                <div className="um-file-entry" key={file.id}>
                                    <a
                                        href={`/api/team/user-management/${userId}/files/${file.id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <FileText size={16} />
                                        <span>
                                            <b>{file.fileName}</b>
                                            <small>
                                                {file.kind} ·{" "}
                                                {(
                                                    file.sizeBytes / 1024
                                                ).toFixed(0)}{" "}
                                                KB
                                            </small>
                                        </span>
                                    </a>
                                    {!account.protected && (
                                        <button
                                            className="um-file-remove"
                                            disabled={saving}
                                            onClick={() =>
                                                void removeFile(file.id)
                                            }
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="um-empty">
                            No profile or identity files are stored for this
                            account.
                        </p>
                    )}
                </section>
                <section className="um-panel um-profile-card">
                    <div className="um-panel-title">
                        <div>
                            <h3>Account activity</h3>
                            <p>Recorded profile and access changes</p>
                        </div>
                        <Clock3 size={17} />
                    </div>
                    {account.auditTargets.length ? (
                        <div className="um-activity-list">
                            {account.auditTargets.map((item) => (
                                <div className="um-activity-row" key={item.id}>
                                    <span className="um-activity-icon">
                                        <Clock3 size={14} />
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
                            No account activity has been recorded yet.
                        </p>
                    )}
                </section>
            </div>
        </main>
    );
}
