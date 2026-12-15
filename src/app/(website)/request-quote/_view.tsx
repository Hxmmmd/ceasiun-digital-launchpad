"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Check } from "lucide-react";
import { Layout } from "@/components/site";

type State = "idle" | "sending" | "sent" | "error";

const SERVICE_CATEGORIES = [
    "Website Development",
    "App Development",
    "Custom Software",
    "Digital Marketing",
    "Branding",
    "AI & Automation",
    "Managed Services",
    "Not Sure Yet",
];
const TIMELINES = [
    "1–2 months",
    "3–4 months",
    "5–6 months",
    "6+ months",
    "Not sure",
];
const BUDGETS = [
    "Under $1,000",
    "$1,000–$5,000",
    "$5,000–$15,000",
    "$15,000+",
    "Prefer not to say",
];

export default function RequestQuotePage() {
    const submissionKey = useRef<string | null>(null);
    const [step, setStep] = useState<1 | 2>(1);
    const [state, setState] = useState<State>("idle");
    const [errorMsg, setErrorMsg] = useState("");

    // Step 1
    const [category, setCategory] = useState(SERVICE_CATEGORIES[0]);
    const [description, setDescription] = useState("");
    const [features, setFeatures] = useState("");
    const [timeline, setTimeline] = useState(TIMELINES[0]);
    const [budget, setBudget] = useState(BUDGETS[4]);

    // Step 2
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [company, setCompany] = useState("");
    const [extra, setExtra] = useState("");

    function handleStep1(e: FormEvent) {
        e.preventDefault();
        if (!description.trim()) return;
        setStep(2);
    }

    async function handleStep2(e: FormEvent) {
        e.preventDefault();
        if (!name.trim() || !email.trim()) return;
        setState("sending");
        setErrorMsg("");
        try {
            submissionKey.current ??= crypto.randomUUID();
            const notes = [
                `Project description: ${description.trim()}`,
                features.trim() ? `Key features: ${features.trim()}` : "",
                extra.trim() ? `Additional details: ${extra.trim()}` : "",
            ]
                .filter(Boolean)
                .join("\n\n");

            const res = await fetch("/api/inquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    submissionKey: submissionKey.current,
                    name: name.trim(),
                    email: email.trim(),
                    phone: phone.trim(),
                    company: company.trim(),
                    services: [category],
                    goals: [],
                    situation: [],
                    projectType: "quote",
                    timeline,
                    budget,
                    platforms: [],
                    files: [],
                    contactMethod: "Email",
                    notes,
                }),
            });
            const data = (await res.json()) as { error?: string };
            if (!res.ok) throw new Error(data.error ?? "Submission failed");
            setState("sent");
        } catch (err) {
            setErrorMsg(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again.",
            );
            setState("error");
        }
    }

    return (
        <Layout>
            <div
                style={{
                    minHeight: "100vh",
                    background: "var(--background)",
                    paddingTop: "5rem",
                    paddingBottom: "5rem",
                }}
            >
                <div className="shell" style={{ maxWidth: "740px" }}>
                    <Link
                        href="/"
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.4rem",
                            fontSize: "0.8rem",
                            color: "var(--muted-foreground)",
                            textDecoration: "none",
                            marginBottom: "2.5rem",
                        }}
                    >
                        <ArrowLeft size={14} /> Back to home
                    </Link>

                    {state === "sent" ? (
                        <div style={{ textAlign: "center", padding: "4rem 0" }}>
                            <CheckCircle2
                                size={56}
                                style={{
                                    color: "var(--primary)",
                                    marginBottom: "1.25rem",
                                }}
                            />
                            <h1
                                style={{
                                    fontSize: "1.8rem",
                                    fontWeight: 700,
                                    marginBottom: "0.75rem",
                                }}
                            >
                                Quote request received.
                            </h1>
                            <p
                                style={{
                                    color: "var(--muted-foreground)",
                                    lineHeight: 1.75,
                                    maxWidth: "400px",
                                    margin: "0 auto 2rem",
                                }}
                            >
                                You&apos;ll get a detailed written estimate
                                within 48 hours. We may follow up with a few
                                clarifying questions.
                            </p>
                            <Link
                                href="/"
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "0.4rem",
                                    fontSize: "0.85rem",
                                    color: "var(--primary)",
                                    textDecoration: "none",
                                }}
                            >
                                <ArrowLeft size={14} /> Back to home
                            </Link>
                        </div>
                    ) : (
                        <>
                            {/* Header */}
                            <div style={{ marginBottom: "2.5rem" }}>
                                <p
                                    className="eyebrow"
                                    style={{ marginBottom: "0.75rem" }}
                                >
                                    Written estimate
                                </p>
                                <h1
                                    style={{
                                        fontSize: "clamp(1.8rem, 4vw, 2.5rem)",
                                        fontWeight: 700,
                                        lineHeight: 1.1,
                                        marginBottom: "0.75rem",
                                    }}
                                >
                                    Request a <em>quote.</em>
                                </h1>
                                <p
                                    style={{
                                        color: "var(--muted-foreground)",
                                        lineHeight: 1.7,
                                    }}
                                >
                                    Tell us about your project and we&apos;ll
                                    prepare a detailed written quotation within
                                    48 hours.
                                </p>
                            </div>

                            {/* Progress indicator */}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.75rem",
                                    marginBottom: "2rem",
                                }}
                            >
                                <StepDot
                                    num={1}
                                    label="Your project"
                                    active={step === 1}
                                    done={step === 2}
                                />
                                <div
                                    style={{
                                        flex: 1,
                                        height: "1px",
                                        background:
                                            step === 2
                                                ? "var(--primary)"
                                                : "var(--border)",
                                        transition: "background 0.3s",
                                    }}
                                />
                                <StepDot
                                    num={2}
                                    label="Your details"
                                    active={step === 2}
                                    done={false}
                                />
                            </div>

                            {/* Form card */}
                            <div
                                style={{
                                    background: "var(--card)",
                                    border: "1px solid var(--border)",
                                    borderRadius: "16px",
                                    padding: "clamp(1.5rem, 4vw, 2.5rem)",
                                }}
                            >
                                {step === 1 ? (
                                    <form
                                        onSubmit={handleStep1}
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "1.25rem",
                                        }}
                                    >
                                        <h2
                                            style={{
                                                fontSize: "1rem",
                                                fontWeight: 600,
                                                marginBottom: "0.25rem",
                                            }}
                                        >
                                            Step 1 — About your project
                                        </h2>
                                        <FieldGroup label="Service category">
                                            <select
                                                value={category}
                                                onChange={(e) =>
                                                    setCategory(e.target.value)
                                                }
                                                style={inputStyle}
                                            >
                                                {SERVICE_CATEGORIES.map(
                                                    (s) => (
                                                        <option key={s} value={s}>
                                                            {s}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </FieldGroup>
                                        <FieldGroup label="Brief project description *">
                                            <textarea
                                                required
                                                value={description}
                                                onChange={(e) =>
                                                    setDescription(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Describe what you need built or achieved. The more detail, the more accurate the quote."
                                                rows={4}
                                                style={{
                                                    ...inputStyle,
                                                    resize: "vertical",
                                                }}
                                            />
                                        </FieldGroup>
                                        <FieldGroup label="Key features or requirements (optional)">
                                            <textarea
                                                value={features}
                                                onChange={(e) =>
                                                    setFeatures(e.target.value)
                                                }
                                                placeholder="e.g. payment integration, user accounts, dashboard, mobile app..."
                                                rows={3}
                                                style={{
                                                    ...inputStyle,
                                                    resize: "vertical",
                                                }}
                                            />
                                        </FieldGroup>
                                        <div
                                            style={{
                                                display: "grid",
                                                gridTemplateColumns: "1fr 1fr",
                                                gap: "1rem",
                                            }}
                                            className="quote-two-col"
                                        >
                                            <FieldGroup label="Expected timeline">
                                                <select
                                                    value={timeline}
                                                    onChange={(e) =>
                                                        setTimeline(
                                                            e.target.value,
                                                        )
                                                    }
                                                    style={inputStyle}
                                                >
                                                    {TIMELINES.map((t) => (
                                                        <option key={t} value={t}>
                                                            {t}
                                                        </option>
                                                    ))}
                                                </select>
                                            </FieldGroup>
                                            <FieldGroup label="Budget range">
                                                <select
                                                    value={budget}
                                                    onChange={(e) =>
                                                        setBudget(e.target.value)
                                                    }
                                                    style={inputStyle}
                                                >
                                                    {BUDGETS.map((b) => (
                                                        <option key={b} value={b}>
                                                            {b}
                                                        </option>
                                                    ))}
                                                </select>
                                            </FieldGroup>
                                        </div>
                                        <button
                                            type="submit"
                                            style={{
                                                ...btnStyle,
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "0.5rem",
                                                justifyContent: "center",
                                            }}
                                        >
                                            Continue{" "}
                                            <ArrowRight size={15} />
                                        </button>
                                    </form>
                                ) : (
                                    <form
                                        onSubmit={handleStep2}
                                        style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "1.25rem",
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                            }}
                                        >
                                            <h2
                                                style={{
                                                    fontSize: "1rem",
                                                    fontWeight: 600,
                                                }}
                                            >
                                                Step 2 — Your contact details
                                            </h2>
                                            <button
                                                type="button"
                                                onClick={() => setStep(1)}
                                                style={{
                                                    background: "none",
                                                    border: "none",
                                                    color: "var(--muted-foreground)",
                                                    cursor: "pointer",
                                                    fontSize: "0.8rem",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "0.3rem",
                                                    padding: 0,
                                                }}
                                            >
                                                <ArrowLeft size={12} /> Back
                                            </button>
                                        </div>
                                        <FieldGroup label="Full name *">
                                            <input
                                                type="text"
                                                required
                                                value={name}
                                                onChange={(e) =>
                                                    setName(e.target.value)
                                                }
                                                placeholder="Your full name"
                                                style={inputStyle}
                                            />
                                        </FieldGroup>
                                        <FieldGroup label="Email address *">
                                            <input
                                                type="email"
                                                required
                                                value={email}
                                                onChange={(e) =>
                                                    setEmail(e.target.value)
                                                }
                                                placeholder="you@company.com"
                                                style={inputStyle}
                                            />
                                        </FieldGroup>
                                        <div
                                            style={{
                                                display: "grid",
                                                gridTemplateColumns: "1fr 1fr",
                                                gap: "1rem",
                                            }}
                                            className="quote-two-col"
                                        >
                                            <FieldGroup label="Phone (optional)">
                                                <input
                                                    type="tel"
                                                    value={phone}
                                                    onChange={(e) =>
                                                        setPhone(e.target.value)
                                                    }
                                                    placeholder="+1 000 000 0000"
                                                    style={inputStyle}
                                                />
                                            </FieldGroup>
                                            <FieldGroup label="Company (optional)">
                                                <input
                                                    type="text"
                                                    value={company}
                                                    onChange={(e) =>
                                                        setCompany(e.target.value)
                                                    }
                                                    placeholder="Business name"
                                                    style={inputStyle}
                                                />
                                            </FieldGroup>
                                        </div>
                                        <FieldGroup label="Anything else to add? (optional)">
                                            <textarea
                                                value={extra}
                                                onChange={(e) =>
                                                    setExtra(e.target.value)
                                                }
                                                placeholder="Any other relevant details or questions..."
                                                rows={3}
                                                style={{
                                                    ...inputStyle,
                                                    resize: "vertical",
                                                }}
                                            />
                                        </FieldGroup>
                                        {state === "error" && errorMsg && (
                                            <p
                                                style={{
                                                    color: "#f87171",
                                                    fontSize: "0.82rem",
                                                    margin: 0,
                                                }}
                                            >
                                                {errorMsg}
                                            </p>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={state === "sending"}
                                            style={{
                                                ...btnStyle,
                                                opacity:
                                                    state === "sending"
                                                        ? 0.7
                                                        : 1,
                                                cursor:
                                                    state === "sending"
                                                        ? "wait"
                                                        : "pointer",
                                            }}
                                        >
                                            {state === "sending"
                                                ? "Submitting..."
                                                : "Submit Quote Request"}
                                        </button>
                                        <p
                                            style={{
                                                fontSize: "0.75rem",
                                                color: "var(--muted-foreground)",
                                                margin: 0,
                                            }}
                                        >
                                            You&apos;ll receive a written
                                            estimate within 48 hours.
                                        </p>
                                    </form>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
            <style>{`
                @media (max-width: 540px) {
                    .quote-two-col { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </Layout>
    );
}

function StepDot({
    num,
    label,
    active,
    done,
}: {
    num: number;
    label: string;
    active: boolean;
    done: boolean;
}) {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.3rem",
            }}
        >
            <div
                style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    background: done
                        ? "var(--primary)"
                        : active
                          ? "var(--primary)"
                          : "var(--card)",
                    border: `2px solid ${active || done ? "var(--primary)" : "var(--border)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: done || active ? "#0a0e14" : "var(--muted-foreground)",
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    transition: "all 0.3s",
                }}
            >
                {done ? <Check size={14} strokeWidth={2.5} /> : num}
            </div>
            <span
                style={{
                    fontSize: "0.7rem",
                    color: active
                        ? "var(--foreground)"
                        : "var(--muted-foreground)",
                    fontWeight: active ? 600 : 400,
                    whiteSpace: "nowrap",
                }}
            >
                {label}
            </span>
        </div>
    );
}

function FieldGroup({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <label
            style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}
        >
            <span
                style={{
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: "var(--muted-foreground)",
                    letterSpacing: "0.03em",
                    textTransform: "uppercase",
                }}
            >
                {label}
            </span>
            {children}
        </label>
    );
}

const inputStyle: React.CSSProperties = {
    background: "var(--background)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    padding: "0.7rem 0.9rem",
    fontSize: "0.875rem",
    color: "var(--foreground)",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border-color 0.15s",
};

const btnStyle: React.CSSProperties = {
    background: "var(--primary)",
    color: "#0a0e14",
    border: "none",
    borderRadius: "8px",
    padding: "0.85rem 1.5rem",
    fontWeight: 700,
    fontSize: "0.9rem",
    cursor: "pointer",
    transition: "opacity 0.15s",
};
