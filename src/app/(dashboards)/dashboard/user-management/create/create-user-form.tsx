"use client";
import { PremiumSelect } from "@/components/ui/premium-select";
import { DatePickerInput } from "@/components/ui/date-picker-input";

import {
    useEffect,
    useMemo,
    useState,
    type FormEvent,
    type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
    ArrowLeft,
    Check,
    ChevronLeft,
    ChevronRight,
    FileUp,
    LockKeyhole,
    Search,
    ShieldCheck,
} from "lucide-react";
import {
    ACCOUNT_ROLES,
    ADMIN_SPECIALIZATIONS,
    EMPLOYEE_CATEGORIES,
} from "@/lib/team-user-management-constants";

const steps = [
    "Personal",
    "Contact & address",
    "Identity",
    "Account type",
    "Professional",
    "Security",
    "Review",
];
const countries = [
    "Pakistan",
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "United Arab Emirates",
    "Saudi Arabia",
    "India",
    "Germany",
    "France",
    "Other",
];
type Values = Record<string, string>;
type Uploads = {
    profilePhoto?: File;
    identityFront?: File;
    identityBack?: File;
    resumeFile?: File;
};

const initial: Values = {
    role: "Employee",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    addressLine: "",
    postalCode: "",
    city: "",
    stateProvince: "",
    country: "Pakistan",
    identityDocumentType: "CNIC",
    identityDocumentNumber: "",
    identityDocumentIssueDate: "",
    adminSpecialization: "",
    customAdminSpecialization: "",
    adminDesignation: "",
    managerDepartment: "",
    managementArea: "",
    managerDesignation: "",
    reportingManagerId: "",
    employeeCategory: "",
    customEmployeeCategory: "",
    employeeDesignation: "",
    joiningDate: "",
    resumeLink: "",
    portfolioLink: "",
    notes: "",
    organizationId: "",
    newOrganizationName: "",
    organizationWebsite: "",
    clientPortalRole: "Client Member",
    clientJobTitle: "",
    clientDepartment: "",
    clientNotes: "",
    password: "",
    confirmPassword: "",
    isActive: "true",
};

function Field({
    label,
    children,
    required,
}: {
    label: string;
    children: ReactNode;
    required?: boolean;
}) {
    return (
        <label className="um-field">
            <span>
                {label}
                {required && <i> *</i>}
            </span>
            {children}
        </label>
    );
}

function TextField({
    label,
    value,
    onChange,
    required,
    type = "text",
    placeholder,
    autoComplete,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    required?: boolean;
    type?: string;
    placeholder?: string;
    autoComplete?: string;
}) {
    return (
        <Field label={label} required={required}>
            {type === "date" ? (
                <DatePickerInput
                    className="um-date-input"
                    required={required}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                />
            ) : (
                <input
                    type={type}
                    required={required}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                />
            )}
        </Field>
    );
}

function SelectField({
    label,
    value,
    onChange,
    options,
    required,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: readonly string[];
    required?: boolean;
}) {
    return (
        <Field label={label} required={required}>
            <PremiumSelect
                value={value}
                required={required}
                onChange={(event) => onChange(event.target.value)}
            >
                <option value="">Select {label.toLowerCase()}</option>
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </PremiumSelect>
        </Field>
    );
}

export default function CreateUserForm() {
    const router = useRouter();
    const [values, setValues] = useState(initial);
    const [uploads, setUploads] = useState<Uploads>({});
    const [step, setStep] = useState(0);
    const [furthest, setFurthest] = useState(0);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [orgQuery, setOrgQuery] = useState("");
    const [organizations, setOrganizations] = useState<
        { id: string; name: string }[]
    >([]);
    const [creatingOrganization, setCreatingOrganization] = useState(false);

    const set = (key: string, value: string) =>
        setValues((previous) => ({ ...previous, [key]: value }));
    useEffect(() => {
        if (values.role !== "Client") return;
        const timer = setTimeout(() => {
            fetch(
                `/api/team/user-management?organizations=1&q=${encodeURIComponent(orgQuery)}`,
                { cache: "no-store" },
            )
                .then((response) =>
                    response.ok ? response.json() : { organizations: [] },
                )
                .then((result) => setOrganizations(result.organizations));
        }, 250);
        return () => clearTimeout(timer);
    }, [values.role, orgQuery]);

    const stepsAllowed = useMemo(() => furthest, [furthest]);
    function validateCurrentStep() {
        const requiredByStep: Record<number, string[]> = {
            0: ["firstName"],
            1: ["email", "phone", "addressLine", "city", "country"],
            2: [],
            3: ["role"],
            4: values.role === "Employee" ? ["employeeCategory"] : [],
            5: ["password", "confirmPassword"],
            6: [],
        };
        const missing = (requiredByStep[step] || []).find(
            (key) => !values[key]?.trim(),
        );
        if (missing)
            return `Please complete ${missing.replace(/([A-Z])/g, " $1").toLowerCase()}.`;
        if (
            step === 1 &&
            (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) ||
                !/^\+[0-9().\-\s]{8,24}$/.test(values.phone) ||
                values.phone.replace(/\D/g, "").length < 8 ||
                values.phone.replace(/\D/g, "").length > 15)
        )
            return "Enter a valid email address and international phone number, including the country code.";
        if (
            step === 4 &&
            values.role === "Admin" &&
            values.adminSpecialization === "Custom" &&
            !values.customAdminSpecialization.trim()
        )
            return "Enter the custom administrative specialization.";
        if (
            step === 4 &&
            values.role === "Client" &&
            !values.organizationId &&
            !values.newOrganizationName.trim()
        )
            return "Choose an existing organization or add a new one.";
        if (
            step === 4 &&
            values.role === "Employee" &&
            values.employeeCategory === "Other / Custom" &&
            !values.customEmployeeCategory.trim()
        )
            return "Enter the custom employee category.";
        if (step === 5 && values.password !== values.confirmPassword)
            return "The passwords do not match.";
        if (step === 5 && values.password.length < 12)
            return "Use at least 12 characters for the initial password.";
        return "";
    }

    function goNext() {
        const message = validateCurrentStep();
        if (message) {
            setError(message);
            return;
        }
        setError("");
        const next = Math.min(6, step + 1);
        setStep(next);
        setFurthest((current) => Math.max(current, next));
    }

    async function submit(event: FormEvent) {
        event.preventDefault();
        const message = validateCurrentStep();
        if (message) {
            setError(message);
            return;
        }
        setSaving(true);
        setError("");
        const profile = Object.fromEntries(
            Object.entries(values).filter(([key]) => key !== "confirmPassword"),
        );
        if (profile.country === "Other" && profile.countryName)
            profile.country = profile.countryName;
        const body = new FormData();
        body.set("profile", JSON.stringify(profile));
        for (const [key, file] of Object.entries(uploads))
            if (file) body.set(key, file);
        try {
            const response = await fetch("/api/team/user-management", {
                method: "POST",
                body,
            });
            const result = await response.json();
            if (!response.ok)
                throw new Error(
                    result.error || "Could not create the account.",
                );
            router.push(`/dashboard/user-management/${result.id}`);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Could not create the account.",
            );
            setSaving(false);
        }
    }

    const setUpload = (key: keyof Uploads, file?: File) =>
        setUploads((previous) => ({ ...previous, [key]: file }));
    const uploadField = (
        label: string,
        key: keyof Uploads,
        accept: string,
        hint: string,
    ) => (
        <Field label={label}>
            <span className="um-upload">
                <FileUp size={17} />
                <span>{uploads[key]?.name || hint}</span>
                <input
                    type="file"
                    accept={accept}
                    onChange={(event) =>
                        setUpload(key, event.target.files?.[0])
                    }
                />
            </span>
        </Field>
    );

    return (
        <main className="um-page">
            <div className="um-page-head">
                <div>
                    <p className="um-eyebrow">ACCOUNT PROVISIONING</p>
                    <h1>Create a user</h1>
                    <p className="um-subtitle">
                        Set up an authenticated account and its related team or
                        client profile.
                    </p>
                </div>
                <button
                    className="um-button um-button-quiet"
                    type="button"
                    onClick={() => router.push("/dashboard/user-management")}
                >
                    <ArrowLeft size={16} /> Back to overview
                </button>
            </div>
            <div className="um-wizard">
                <nav className="um-step-nav" aria-label="Creation steps">
                    {steps.map((label, index) => (
                        <button
                            type="button"
                            key={label}
                            onClick={() =>
                                index <= stepsAllowed && setStep(index)
                            }
                            className={
                                index === step
                                    ? "active"
                                    : index < step
                                      ? "complete"
                                      : ""
                            }
                            disabled={index > stepsAllowed}
                        >
                            <span>
                                {index < step ? <Check size={14} /> : index + 1}
                            </span>
                            {label}
                        </button>
                    ))}
                </nav>
                <form className="um-form-panel" onSubmit={submit}>
                    <header className="um-form-heading">
                        <div>
                            <p className="um-eyebrow">
                                STEP {step + 1} OF {steps.length}
                            </p>
                            <h2>{steps[step]}</h2>
                            <p>
                                {step === 5
                                    ? "Set an initial password for this account. It is sent only to the authentication service and never returned by the API."
                                    : "Fields marked with an asterisk are required."}
                            </p>
                        </div>
                    </header>

                    {step === 0 && (
                        <div className="um-form-grid">
                            <TextField
                                label="First name"
                                value={values.firstName}
                                onChange={(v) => set("firstName", v)}
                                required
                                autoComplete="given-name"
                            />
                            <TextField
                                label="Last name"
                                value={values.lastName}
                                onChange={(v) => set("lastName", v)}
                                autoComplete="family-name"
                            />
                            <TextField
                                label="Date of birth"
                                type="date"
                                value={values.dateOfBirth}
                                onChange={(v) => set("dateOfBirth", v)}
                            />
                            {uploadField(
                                "Profile photo",
                                "profilePhoto",
                                "image/png,image/jpeg,image/webp",
                                "JPG, PNG or WebP · up to 5 MB",
                            )}
                        </div>
                    )}

                    {step === 1 && (
                        <div className="um-form-grid">
                            <TextField
                                label="Email address"
                                type="email"
                                value={values.email}
                                onChange={(v) => set("email", v)}
                                required
                                autoComplete="email"
                            />
                            <TextField
                                label="Phone number"
                                type="tel"
                                value={values.phone}
                                onChange={(v) => set("phone", v)}
                                required
                                placeholder="+92 300 1234567"
                                autoComplete="tel"
                            />
                            <div className="um-span-two">
                                <TextField
                                    label="Address line"
                                    value={values.addressLine}
                                    onChange={(v) => set("addressLine", v)}
                                    required
                                    autoComplete="street-address"
                                />
                            </div>
                            <TextField
                                label="City"
                                value={values.city}
                                onChange={(v) => set("city", v)}
                                required
                                autoComplete="address-level2"
                            />
                            <TextField
                                label="State / province"
                                value={values.stateProvince}
                                onChange={(v) => set("stateProvince", v)}
                                autoComplete="address-level1"
                            />
                            <TextField
                                label="Postal code"
                                value={values.postalCode}
                                onChange={(v) => set("postalCode", v)}
                                autoComplete="postal-code"
                            />
                            <SelectField
                                label="Country"
                                value={values.country}
                                onChange={(v) => set("country", v)}
                                options={countries}
                                required
                            />
                            {values.country === "Other" && (
                                <TextField
                                    label="Country name"
                                    value={values.countryName || ""}
                                    onChange={(v) => set("countryName", v)}
                                    required
                                />
                            )}
                        </div>
                    )}

                    {step === 2 && (
                        <div className="um-form-grid">
                            <SelectField
                                label="Identity document type"
                                value={values.identityDocumentType}
                                onChange={(v) => set("identityDocumentType", v)}
                                options={[
                                    "CNIC",
                                    "Passport",
                                    "National Identity Card",
                                    "Birth Certificate",
                                    "Other",
                                ]}
                            />
                            <TextField
                                label="Document number"
                                value={values.identityDocumentNumber}
                                onChange={(v) =>
                                    set("identityDocumentNumber", v)
                                }
                                placeholder="Stored securely · hidden from directory"
                            />
                            <TextField
                                label="Issue date"
                                type="date"
                                value={values.identityDocumentIssueDate}
                                onChange={(v) =>
                                    set("identityDocumentIssueDate", v)
                                }
                            />
                            {uploadField(
                                "Front image / file",
                                "identityFront",
                                "image/png,image/jpeg,image/webp,application/pdf",
                                "Private file · up to 5 MB",
                            )}
                            {uploadField(
                                "Back image / file",
                                "identityBack",
                                "image/png,image/jpeg,image/webp,application/pdf",
                                "Private file · up to 5 MB",
                            )}
                            <div className="um-security-note">
                                <LockKeyhole size={17} />
                                <p>
                                    Identity files are stored in the private
                                    database and served only through
                                    authenticated access. Document numbers are
                                    excluded from directory results and activity
                                    logs.
                                </p>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="um-form-grid">
                            <SelectField
                                label="Account type"
                                value={values.role}
                                onChange={(v) => {
                                    set("role", v);
                                    set("organizationId", "");
                                }}
                                options={ACCOUNT_ROLES}
                                required
                            />
                            <div className="um-info-card">
                                <ShieldCheck size={18} />
                                <div>
                                    <b>Global account type</b>
                                    <p>
                                        This controls Ceasiun account category.
                                        Client portal roles are assigned
                                        separately and only apply within a
                                        selected client organization.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="um-form-grid">
                            {values.role === "Admin" && (
                                <>
                                    <SelectField
                                        label="Administrative specialization (optional)"
                                        value={values.adminSpecialization}
                                        onChange={(v) =>
                                            set("adminSpecialization", v)
                                        }
                                        options={ADMIN_SPECIALIZATIONS}
                                    />
                                    {values.adminSpecialization ===
                                        "Custom" && (
                                        <TextField
                                            label="Custom specialization"
                                            value={
                                                values.customAdminSpecialization
                                            }
                                            onChange={(v) =>
                                                set(
                                                    "customAdminSpecialization",
                                                    v,
                                                )
                                            }
                                            required
                                        />
                                    )}
                                    <TextField
                                        label="Designation (optional)"
                                        value={values.adminDesignation}
                                        onChange={(v) =>
                                            set("adminDesignation", v)
                                        }
                                    />
                                </>
                            )}
                            {values.role === "Manager" && (
                                <>
                                    <TextField
                                        label="Department"
                                        value={values.managerDepartment}
                                        onChange={(v) =>
                                            set("managerDepartment", v)
                                        }
                                    />
                                    <TextField
                                        label="Management area"
                                        value={values.managementArea}
                                        onChange={(v) =>
                                            set("managementArea", v)
                                        }
                                    />
                                    <TextField
                                        label="Designation"
                                        value={values.managerDesignation}
                                        onChange={(v) =>
                                            set("managerDesignation", v)
                                        }
                                    />
                                    <TextField
                                        label="Reporting manager account ID"
                                        value={values.reportingManagerId}
                                        onChange={(v) =>
                                            set("reportingManagerId", v)
                                        }
                                    />
                                </>
                            )}
                            {values.role === "Employee" && (
                                <>
                                    <SelectField
                                        label="Employee category"
                                        value={values.employeeCategory}
                                        onChange={(v) =>
                                            set("employeeCategory", v)
                                        }
                                        options={EMPLOYEE_CATEGORIES}
                                        required
                                    />
                                    {values.employeeCategory ===
                                        "Other / Custom" && (
                                        <TextField
                                            label="Custom category"
                                            value={
                                                values.customEmployeeCategory
                                            }
                                            onChange={(v) =>
                                                set("customEmployeeCategory", v)
                                            }
                                            required
                                        />
                                    )}
                                    <TextField
                                        label="Professional designation"
                                        value={values.employeeDesignation}
                                        onChange={(v) =>
                                            set("employeeDesignation", v)
                                        }
                                    />
                                    <TextField
                                        label="Joining date"
                                        type="date"
                                        value={values.joiningDate}
                                        onChange={(v) => set("joiningDate", v)}
                                    />
                                    <TextField
                                        label="Resume / CV link"
                                        type="url"
                                        value={values.resumeLink}
                                        onChange={(v) => set("resumeLink", v)}
                                        placeholder="https://…"
                                    />
                                    <TextField
                                        label="Portfolio link"
                                        type="url"
                                        value={values.portfolioLink}
                                        onChange={(v) =>
                                            set("portfolioLink", v)
                                        }
                                        placeholder="https://…"
                                    />
                                    {uploadField(
                                        "Resume PDF",
                                        "resumeFile",
                                        "application/pdf",
                                        "Optional PDF · up to 5 MB",
                                    )}
                                </>
                            )}
                            {values.role === "Client" && (
                                <>
                                    <Field label="Search client organization">
                                        <div className="um-search-input">
                                            <Search size={16} />
                                            <input
                                                value={orgQuery}
                                                onChange={(event) =>
                                                    setOrgQuery(
                                                        event.target.value,
                                                    )
                                                }
                                                placeholder="Find an existing company"
                                            />
                                        </div>
                                    </Field>
                                    <Field label="Existing organization">
                                        <PremiumSelect
                                            value={values.organizationId}
                                            onChange={(event) =>
                                                set(
                                                    "organizationId",
                                                    event.target.value,
                                                )
                                            }
                                            disabled={creatingOrganization}
                                        >
                                            <option value="">
                                                Select an organization
                                            </option>
                                            {organizations.map((org) => (
                                                <option
                                                    value={org.id}
                                                    key={org.id}
                                                >
                                                    {org.name}
                                                </option>
                                            ))}
                                        </PremiumSelect>
                                    </Field>
                                    <label className="um-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={creatingOrganization}
                                            onChange={(event) => {
                                                setCreatingOrganization(
                                                    event.target.checked,
                                                );
                                                set("organizationId", "");
                                            }}
                                        />
                                        <span>
                                            Add a minimal organization reference
                                        </span>
                                    </label>
                                    {creatingOrganization && (
                                        <>
                                            <TextField
                                                label="Company / organization"
                                                value={
                                                    values.newOrganizationName
                                                }
                                                onChange={(v) =>
                                                    set(
                                                        "newOrganizationName",
                                                        v,
                                                    )
                                                }
                                                required
                                            />
                                            <TextField
                                                label="Organization website"
                                                type="url"
                                                value={
                                                    values.organizationWebsite
                                                }
                                                onChange={(v) =>
                                                    set(
                                                        "organizationWebsite",
                                                        v,
                                                    )
                                                }
                                                placeholder="https://…"
                                            />
                                        </>
                                    )}
                                    <SelectField
                                        label="Client portal role"
                                        value={values.clientPortalRole}
                                        onChange={(v) =>
                                            set("clientPortalRole", v)
                                        }
                                        options={[
                                            "Client Admin",
                                            "Client Member",
                                        ]}
                                        required
                                    />
                                    <TextField
                                        label="Job title"
                                        value={values.clientJobTitle}
                                        onChange={(v) =>
                                            set("clientJobTitle", v)
                                        }
                                    />
                                    <TextField
                                        label="Department / team"
                                        value={values.clientDepartment}
                                        onChange={(v) =>
                                            set("clientDepartment", v)
                                        }
                                    />
                                    <div className="um-span-two">
                                        <Field label="Client notes">
                                            <textarea
                                                value={values.clientNotes}
                                                onChange={(event) =>
                                                    set(
                                                        "clientNotes",
                                                        event.target.value,
                                                    )
                                                }
                                                rows={3}
                                            />
                                        </Field>
                                    </div>
                                </>
                            )}
                            {(values.role === "Admin" ||
                                values.role === "Manager" ||
                                values.role === "Employee" ||
                                values.role === "Affiliate Marketer") && (
                                <div className="um-span-two">
                                    <Field label="Additional notes">
                                        <textarea
                                            value={values.notes}
                                            onChange={(event) =>
                                                set("notes", event.target.value)
                                            }
                                            rows={3}
                                        />
                                    </Field>
                                </div>
                            )}
                        </div>
                    )}

                    {step === 5 && (
                        <div className="um-form-grid">
                            <TextField
                                label="Initial password"
                                type="password"
                                value={values.password}
                                onChange={(v) => set("password", v)}
                                required
                                autoComplete="new-password"
                            />
                            <TextField
                                label="Confirm password"
                                type="password"
                                value={values.confirmPassword}
                                onChange={(v) => set("confirmPassword", v)}
                                required
                                autoComplete="new-password"
                            />
                            <Field label="Initial account status" required>
                                <PremiumSelect
                                    value={values.isActive}
                                    onChange={(event) =>
                                        set("isActive", event.target.value)
                                    }
                                >
                                    <option value="true">Active</option>
                                    <option value="false">Disabled</option>
                                </PremiumSelect>
                            </Field>
                            <div className="um-security-note">
                                <LockKeyhole size={17} />
                                <p>
                                    Use at least 12 characters. Passwords are
                                    processed by Better Auth, stored as a secure
                                    hash, and never included in API responses.
                                </p>
                            </div>
                        </div>
                    )}

                    {step === 6 && (
                        <div className="um-review-grid">
                            {[
                                ["Account", values.role],
                                [
                                    "Name",
                                    [values.firstName, values.lastName]
                                        .filter(Boolean)
                                        .join(" "),
                                ],
                                ["Email", values.email],
                                ["Phone", values.phone],
                                [
                                    "Account status",
                                    values.isActive === "false"
                                        ? "Disabled"
                                        : "Active",
                                ],
                                [
                                    "Location",
                                    [values.city, values.country]
                                        .filter(Boolean)
                                        .join(", "),
                                ],
                                [
                                    "Department / designation",
                                    values.customEmployeeCategory ||
                                        values.employeeCategory ||
                                        values.adminSpecialization ||
                                        values.managerDepartment ||
                                        values.managementArea ||
                                        "—",
                                ],
                                [
                                    "Client organization",
                                    organizations.find(
                                        (item) =>
                                            item.id === values.organizationId,
                                    )?.name ||
                                        values.newOrganizationName ||
                                        "—",
                                ],
                                [
                                    "Client portal role",
                                    values.role === "Client"
                                        ? values.clientPortalRole
                                        : "—",
                                ],
                                [
                                    "Private uploads",
                                    Object.values(uploads)
                                        .filter(Boolean)
                                        .length.toString(),
                                ],
                            ].map(([label, value]) => (
                                <div className="um-review-item" key={label}>
                                    <span>{label}</span>
                                    <b>{value}</b>
                                </div>
                            ))}
                        </div>
                    )}

                    {error && (
                        <div className="um-error" role="alert">
                            {error}
                        </div>
                    )}
                    <footer className="um-form-footer">
                        <span>
                            Information is saved when you create the account.
                        </span>
                        <div>
                            {step > 0 && (
                                <button
                                    type="button"
                                    className="um-button um-button-quiet"
                                    onClick={() => {
                                        setError("");
                                        setStep((current) => current - 1);
                                    }}
                                >
                                    <ChevronLeft size={16} /> Previous
                                </button>
                            )}
                            {step < 6 ? (
                                <button
                                    type="button"
                                    className="um-button um-button-primary"
                                    onClick={goNext}
                                >
                                    Continue <ChevronRight size={16} />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="um-button um-button-primary"
                                >
                                    {saving ? "Creating…" : "Create account"}{" "}
                                    <Check size={16} />
                                </button>
                            )}
                        </div>
                    </footer>
                </form>
            </div>
        </main>
    );
}
