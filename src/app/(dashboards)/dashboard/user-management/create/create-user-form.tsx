"use client";
import { PremiumSelect } from "@/components/ui/premium-select";
import { DatePickerInput } from "@/components/ui/date-picker-input";

import {
    useEffect,
    useMemo,
    useRef,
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
    ACCOUNT_TYPES,
    BUSINESS_ROLE_OPTIONS,
    ADMIN_SPECIALIZATIONS,
    EMPLOYEE_CATEGORIES,
} from "@/lib/team-user-management-constants";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import {
    isPasswordPolicySatisfied,
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    PASSWORD_POLICY_ERROR,
} from "@/lib/password-policy";

const steps = [
    "Personal",
    "Contact & address",
    "Identity",
    "Account & role",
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
    accountType: "Regular User",
    primaryRole: "TEAM",
    teamDesignation: "",
    businessRole: "Employee",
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
    clientPortalRole: "CLIENT_MEMBER",
    clientProjectIds: "",
    clientJobTitle: "",
    clientDepartment: "",
    clientNotes: "",
    password: "",
    confirmPassword: "",
    isActive: "true",
    verifyEmailIndependently: "false",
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
    minLength,
    maxLength,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    required?: boolean;
    type?: string;
    placeholder?: string;
    autoComplete?: string;
    minLength?: number;
    maxLength?: number;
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
                    minLength={minLength}
                    maxLength={maxLength}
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
    const [organizationProjects, setOrganizationProjects] = useState<
        { id: string; name: string }[]
    >([]);
    const [creatingOrganization, setCreatingOrganization] = useState(false);
    const [pendingVerification, setPendingVerification] = useState<{
        id: string;
        email: string;
    } | null>(null);
    const [verificationCode, setVerificationCode] = useState("");
    const [verifyingEmail, setVerifyingEmail] = useState(false);
    const [verificationCooldown, setVerificationCooldown] = useState(0);
    const requestInFlight = useRef(false);

    const set = (key: string, value: string) =>
        setValues((previous) => ({ ...previous, [key]: value }));
    useEffect(() => {
        if (verificationCooldown <= 0) return;
        const timer = setTimeout(
            () => setVerificationCooldown((value) => value - 1),
            1000,
        );
        return () => clearTimeout(timer);
    }, [verificationCooldown]);

    useEffect(() => {
        if (
            values.primaryRole !== "CLIENT" ||
            !values.organizationId ||
            creatingOrganization
        ) {
            setOrganizationProjects([]);
            return;
        }
        let active = true;
        void fetch(
            `/api/team/user-management?projectsForOrg=${encodeURIComponent(values.organizationId)}`,
            { cache: "no-store" },
        )
            .then((response) => response.json())
            .then((data) => {
                if (active) setOrganizationProjects(data.projects || []);
            })
            .catch(() => {
                if (active) setOrganizationProjects([]);
            });
        return () => {
            active = false;
        };
    }, [values.primaryRole, values.organizationId, creatingOrganization]);

    const stepsAllowed = useMemo(() => furthest, [furthest]);
    function validateCurrentStep() {
        const requiredByStep: Record<number, string[]> = {
            0: ["firstName"],
            1: ["email", "phone", "addressLine", "city", "country"],
            2: [],
            3: ["primaryRole"],
            4: [],
            5: ["password", "confirmPassword"],
            6: [],
        };
        const missing = (requiredByStep[step] || []).find(
            (key) => !values[key]?.trim(),
        );
        if (missing)
            return `Please complete ${missing.replace(/([A-Z])/g, " $1").toLowerCase()}.`;
        if (
            step === 3 &&
            values.primaryRole === "TEAM" &&
            !values.teamDesignation
        )
            return "Select a team designation.";
        if (
            step === 3 &&
            values.primaryRole === "CLIENT" &&
            !creatingOrganization &&
            organizationProjects.length > 0 &&
            !values.clientProjectIds
        )
            return "Select at least one project for this client account.";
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
            values.accountType === "Client" &&
            (creatingOrganization
                ? !values.newOrganizationName.trim()
                : !values.organizationId)
        )
            return "Choose an existing client organization or enter a new organization name.";
        if (step === 5 && values.password !== values.confirmPassword)
            return "The passwords do not match.";
        if (step === 5 && !isPasswordPolicySatisfied(values.password))
            return PASSWORD_POLICY_ERROR;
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
        if (requestInFlight.current) return;
        const message = validateCurrentStep();
        if (message) {
            setError(message);
            return;
        }
        requestInFlight.current = true;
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
            if (result.emailVerificationRequired) {
                setPendingVerification({
                    id: result.id,
                    email: values.email.trim().toLowerCase(),
                });
                setVerificationCooldown(30);
                requestInFlight.current = false;
                setSaving(false);
                return;
            }
            router.push(`/dashboard/user-management/${result.id}`);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : "Could not create the account.",
            );
            requestInFlight.current = false;
            setSaving(false);
        }
    }

    async function verifyCreatedEmail(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!pendingVerification || requestInFlight.current) return;
        requestInFlight.current = true;
        setVerifyingEmail(true);
        setError("");
        try {
            const response = await fetch(
                "/api/team/user-management/verify-email",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: pendingVerification.email,
                        otp: verificationCode,
                    }),
                },
            );
            const result = await response.json();
            if (!response.ok)
                throw new Error(result.error || "Could not verify this email.");
            router.push(`/dashboard/user-management/${pendingVerification.id}`);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Could not verify this email.",
            );
        } finally {
            requestInFlight.current = false;
            setVerifyingEmail(false);
        }
    }

    async function resendCreatedEmailCode() {
        if (
            !pendingVerification ||
            verificationCooldown > 0 ||
            requestInFlight.current
        )
            return;
        requestInFlight.current = true;
        setError("");
        setVerifyingEmail(true);
        try {
            const response = await fetch(
                "/api/team/user-management/resend-verification",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ userId: pendingVerification.id }),
                },
            );
            const result = await response.json();
            if (!response.ok)
                throw new Error(result.error || "Could not resend the code.");
            setVerificationCooldown(30);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Could not resend the code.",
            );
        } finally {
            requestInFlight.current = false;
            setVerifyingEmail(false);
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

    if (pendingVerification)
        return (
            <main className="um-page">
                <div className="um-page-head">
                    <div>
                        <p className="um-eyebrow">EMAIL OWNERSHIP</p>
                        <h1>Verify this email address</h1>
                        <p className="um-subtitle">
                            A six-digit code was sent to{" "}
                            {pendingVerification.email}. Ask the client for the
                            code, then enter it here. The code expires in five
                            minutes.
                        </p>
                    </div>
                </div>
                <form className="um-form-panel" onSubmit={verifyCreatedEmail}>
                    <div className="um-form-grid">
                        <Field label="Verification code" required>
                            <input
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                pattern="[0-9]{6}"
                                value={verificationCode}
                                onChange={(event) =>
                                    setVerificationCode(
                                        event.target.value
                                            .replace(/\D/g, "")
                                            .slice(0, 6),
                                    )
                                }
                                required
                            />
                        </Field>
                    </div>
                    {error && (
                        <div className="um-error" role="alert">
                            {error}
                        </div>
                    )}
                    <footer className="um-form-footer">
                        <button
                            type="button"
                            className="um-button um-button-quiet"
                            onClick={resendCreatedEmailCode}
                            disabled={
                                verifyingEmail || verificationCooldown > 0
                            }
                        >
                            {verificationCooldown > 0
                                ? `Resend code in ${verificationCooldown}s`
                                : "Resend code"}
                        </button>
                        <span>
                            The account remains unverified until the code is
                            accepted.
                        </span>
                        <button
                            className="um-button um-button-primary"
                            disabled={
                                verifyingEmail || verificationCode.length !== 6
                            }
                        >
                            {verifyingEmail ? "Verifying…" : "Verify email"}
                            <Check size={16} />
                        </button>
                    </footer>
                </form>
            </main>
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
                                label="Primary application role"
                                value={values.primaryRole}
                                onChange={(value) => {
                                    set("primaryRole", value);
                                    set(
                                        "accountType",
                                        value === "CLIENT"
                                            ? "Client"
                                            : "Regular User",
                                    );
                                    if (value !== "TEAM")
                                        set("teamDesignation", "");
                                    if (value !== "CLIENT")
                                        set("organizationId", "");
                                }}
                                options={[
                                    "TEAM",
                                    "CLIENT",
                                    "AFFILIATE_MARKETER",
                                ]}
                                required
                            />
                            {values.primaryRole === "TEAM" && (
                                <SelectField
                                    label="Team designation"
                                    value={values.teamDesignation}
                                    onChange={(value) =>
                                        set("teamDesignation", value)
                                    }
                                    options={[
                                        "MANAGER",
                                        "GRAPHIC_DESIGNER",
                                        "WEB_DEVELOPER",
                                        "MARKETER",
                                        "SEO_SPECIALIST",
                                    ]}
                                    required
                                />
                            )}
                            {values.primaryRole === "CLIENT" && (
                                <SelectField
                                    label="Client project role"
                                    value={values.clientPortalRole}
                                    onChange={(value) =>
                                        set("clientPortalRole", value)
                                    }
                                    options={["CLIENT_ADMIN", "CLIENT_MEMBER"]}
                                    required
                                />
                            )}
                            <SelectField
                                label="Account type"
                                value={values.accountType}
                                onChange={(v) => {
                                    set("accountType", v);
                                    set(
                                        "businessRole",
                                        v === "Client"
                                            ? "Client"
                                            : values.businessRole === "Client"
                                              ? "Employee"
                                              : values.businessRole,
                                    );
                                    set("organizationId", "");
                                }}
                                options={ACCOUNT_TYPES.filter(
                                    (type) => type !== "Admin",
                                )}
                                required
                            />
                            {values.primaryRole === "CLIENT" ? (
                                <div className="um-info-card">
                                    <ShieldCheck size={18} />
                                    <div>
                                        <b>Client account access</b>
                                        <p>
                                            This account is limited to its
                                            linked client workspace. It has no
                                            team or admin permissions.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <SelectField
                                    label="Business role (UI only)"
                                    value={values.businessRole}
                                    onChange={(v) => {
                                        set("businessRole", v);
                                        set("organizationId", "");
                                    }}
                                    options={BUSINESS_ROLE_OPTIONS}
                                    required
                                />
                            )}
                            {/* Legacy account categorization remains visible for compatibility. */}
                            <div className="um-info-card">
                                <ShieldCheck size={18} />
                                <div>
                                    <b>Business roles are display-only</b>
                                    <p>
                                        Admin, Regular User, and Client are
                                        account categories. Other business-role
                                        choices remain labels and grant no
                                        access.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="um-form-grid">
                            {values.businessRole === "Admin" && (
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
                            {values.businessRole === "Manager" && (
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
                            {values.businessRole === "Employee" && (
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
                            {values.accountType === "Client" && (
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
                                    {values.organizationId &&
                                        organizationProjects.length > 0 && (
                                            <Field label="Assign client to projects">
                                                <div className="space-y-2 rounded-lg border border-white/10 p-3">
                                                    {organizationProjects.map(
                                                        (project) => {
                                                            const selected =
                                                                values.clientProjectIds
                                                                    .split(",")
                                                                    .filter(
                                                                        Boolean,
                                                                    );
                                                            return (
                                                                <label
                                                                    key={
                                                                        project.id
                                                                    }
                                                                    className="flex items-center gap-2 text-sm"
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={selected.includes(
                                                                            project.id,
                                                                        )}
                                                                        onChange={(
                                                                            event,
                                                                        ) => {
                                                                            const next =
                                                                                event
                                                                                    .target
                                                                                    .checked
                                                                                    ? [
                                                                                          ...selected,
                                                                                          project.id,
                                                                                      ]
                                                                                    : selected.filter(
                                                                                          (
                                                                                              id,
                                                                                          ) =>
                                                                                              id !==
                                                                                              project.id,
                                                                                      );
                                                                            set(
                                                                                "clientProjectIds",
                                                                                next.join(
                                                                                    ",",
                                                                                ),
                                                                            );
                                                                        }}
                                                                    />
                                                                    <span>
                                                                        {
                                                                            project.name
                                                                        }
                                                                    </span>
                                                                </label>
                                                            );
                                                        },
                                                    )}
                                                </div>
                                            </Field>
                                        )}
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
                                    <div className="um-info-card">
                                        <ShieldCheck size={18} />
                                        <div>
                                            <b>Client role</b>
                                            <p>
                                                Client accounts receive the same
                                                restricted portal access.
                                            </p>
                                        </div>
                                    </div>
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
                            {(values.businessRole === "Admin" ||
                                values.businessRole === "Manager" ||
                                values.businessRole === "Employee" ||
                                values.businessRole ===
                                    "Affiliate Marketer") && (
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
                                minLength={PASSWORD_MIN_LENGTH}
                                maxLength={PASSWORD_MAX_LENGTH}
                            />
                            <TextField
                                label="Confirm password"
                                type="password"
                                value={values.confirmPassword}
                                onChange={(v) => set("confirmPassword", v)}
                                required
                                autoComplete="new-password"
                                minLength={PASSWORD_MIN_LENGTH}
                                maxLength={PASSWORD_MAX_LENGTH}
                            />
                            <PasswordRequirements password={values.password} />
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
                                    Passwords are processed by Better Auth,
                                    stored as a secure hash, and never included
                                    in API responses.
                                </p>
                            </div>
                            <label
                                className="um-security-note"
                                style={{ cursor: "pointer" }}
                            >
                                <input
                                    type="checkbox"
                                    checked={
                                        values.verifyEmailIndependently ===
                                        "true"
                                    }
                                    onChange={(event) =>
                                        set(
                                            "verifyEmailIndependently",
                                            event.target.checked
                                                ? "true"
                                                : "false",
                                        )
                                    }
                                />
                                <span>
                                    <b>
                                        I have independently verified this email
                                        address.
                                    </b>
                                    <br />
                                    Otherwise, an expiring verification code
                                    will be sent and must be entered below.
                                </span>
                            </label>
                        </div>
                    )}

                    {step === 6 && (
                        <div className="um-review-grid">
                            {[
                                ["Account", values.businessRole],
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
                                    values.accountType === "Client"
                                        ? "Client"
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
