"use client";

import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    MessageCircle,
    Target,
    Lightbulb,
} from "lucide-react";
import { Layout } from "@/components/site";

type State = "idle" | "sending" | "sent" | "error";

const TIMEFRAMES = [
    "ASAP",
    "Within 2 weeks",
    "Within a month",
    "Just exploring",
];

const WHAT_YOU_GET = [
    {
        icon: Clock,
        title: "30-minute focused session",
        desc: "A structured conversation covering your situation, goals, and options.",
    },
    {
        icon: Target,
        title: "Clear direction",
        desc: "Walk away knowing exactly what you need and what your next step should be.",
    },
    {
        icon: MessageCircle,
        title: "Honest recommendations",
        desc: "We only suggest what genuinely fits your business — no package pushing.",
    },
    {
        icon: Lightbulb,
        title: "No commitment required",
        desc: "This is a conversation, not a sales call. You decide what happens next.",
    },
];

export default function BookConsultationPage() {
    const submissionKey = useRef<string | null>(null);
    const [state, setState] = useState<State>("idle");
    const [errorMsg, setErrorMsg] = useState("");

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [company, setCompany] = useState("");
    const [topic, setTopic] = useState("");
    const [timeframe, setTimeframe] = useState(TIMEFRAMES[0]);
    const [referral, setReferral] = useState("");

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!name.trim() || !email.trim() || !topic.trim()) return;
        setState("sending");
        setErrorMsg("");
        try {
            submissionKey.current ??= crypto.randomUUID();
            const res = await fetch("/api/inquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    submissionKey: submissionKey.current,
                    name: name.trim(),
                    email: email.trim(),
                    phone: phone.trim(),
                    company: company.trim(),
                    services: ["Consultation"],
                    goals: [],
                    situation: [],
                    projectType: "consultation",
                    timeline: timeframe,
                    budget: "",
                    platforms: [],
                    files: [],
                    contactMethod: "Email",
                    notes: `Topic: ${topic.trim()}${referral ? `\n\nHow they heard about us: ${referral.trim()}` : ""}`,
                }),
            });
            const data = (await res.json()) as { error?: string };
            if (!res.ok) throw new Error(data.error ?? "Submission failed");
            setState("sent");
        } catch (err) {
            setErrorMsg(
                err instanceof Error ? err.message : "Something went wrong. Please try again.",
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
                <div className="shell" style={{ maxWidth: "1100px" }}>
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

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 1fr",
                            gap: "clamp(2rem, 6vw, 5rem)",
                            alignItems: "start",
                        }}
                        className="consult-grid"
                    >
                        {/* Left: description */}
                        <div>
                            <p
                                className="eyebrow"
                                style={{ marginBottom: "1rem" }}
                            >
                                Free consultation
                            </p>
                            <h1
                                style={{
                                    fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
                                    fontWeight: 700,
                                    lineHeight: 1.1,
                                    marginBottom: "1rem",
                                }}
                            >
                                Let&rsquo;s talk through{" "}
                                <em>your situation.</em>
                            </h1>
                            <p
                                style={{
                                    color: "var(--muted-foreground)",
                                    lineHeight: 1.75,
                                    marginBottom: "2.5rem",
                                    maxWidth: "400px",
                                }}
                            >
                                Not sure where to start? A focused 30-minute
                                session gives you a clear picture of what you
                                need and how to get there — with no pressure to
                                commit.
                            </p>
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "1.25rem",
                                }}
                            >
                                {WHAT_YOU_GET.map(
                                    ({ icon: Icon, title, desc }) => (
                                        <div
                                            key={title}
                                            style={{
                                                display: "flex",
                                                gap: "0.9rem",
                                                alignItems: "flex-start",
                                            }}
                                        >
                                            <span
                                                style={{
                                                    width: "32px",
                                                    height: "32px",
                                                    borderRadius: "8px",
                                                    background:
                                                        "color-mix(in srgb, var(--primary) 12%, transparent)",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    flexShrink: 0,
                                                    color: "var(--primary)",
                                                }}
                                            >
                                                <Icon size={15} strokeWidth={1.8} />
                                            </span>
                                            <div>
                                                <strong
                                                    style={{
                                                        display: "block",
                                                        fontSize: "0.875rem",
                                                        fontWeight: 600,
                                                        color: "var(--foreground)",
                                                        marginBottom: "0.2rem",
                                                    }}
                                                >
                                                    {title}
                                                </strong>
                                                <p
                                                    style={{
                                                        fontSize: "0.8rem",
                                                        color: "var(--muted-foreground)",
                                                        margin: 0,
                                                        lineHeight: 1.6,
                                                    }}
                                                >
                                                    {desc}
                                                </p>
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>

                        {/* Right: form */}
                        <div
                            style={{
                                background: "var(--card)",
                                border: "1px solid var(--border)",
                                borderRadius: "16px",
                                padding: "clamp(1.5rem, 4vw, 2.5rem)",
                            }}
                        >
                            {state === "sent" ? (
                                <div
                                    style={{
                                        textAlign: "center",
                                        padding: "2rem 0",
                                    }}
                                >
                                    <CheckCircle2
                                        size={48}
                                        style={{
                                            color: "var(--primary)",
                                            marginBottom: "1rem",
                                        }}
                                    />
                                    <h2
                                        style={{
                                            fontSize: "1.4rem",
                                            fontWeight: 700,
                                            marginBottom: "0.75rem",
                                        }}
                                    >
                                        Request received.
                                    </h2>
                                    <p
                                        style={{
                                            color: "var(--muted-foreground)",
                                            lineHeight: 1.7,
                                            maxWidth: "340px",
                                            margin: "0 auto 2rem",
                                        }}
                                    >
                                        We&apos;ll be in touch within 24 hours to
                                        confirm your consultation session.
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
                                <form
                                    onSubmit={handleSubmit}
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "1.25rem",
                                    }}
                                >
                                    <h2
                                        style={{
                                            fontSize: "1.1rem",
                                            fontWeight: 600,
                                            marginBottom: "0.25rem",
                                        }}
                                    >
                                        Request a consultation
                                    </h2>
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
                                    <FieldGroup label="What would you like to discuss? *">
                                        <textarea
                                            required
                                            value={topic}
                                            onChange={(e) =>
                                                setTopic(e.target.value)
                                            }
                                            placeholder="e.g. I need a new website for my business, I want to discuss my app idea, I need help with digital marketing..."
                                            rows={4}
                                            style={{ ...inputStyle, resize: "vertical" }}
                                        />
                                    </FieldGroup>
                                    <FieldGroup label="Preferred timeframe">
                                        <select
                                            value={timeframe}
                                            onChange={(e) =>
                                                setTimeframe(e.target.value)
                                            }
                                            style={inputStyle}
                                        >
                                            {TIMEFRAMES.map((t) => (
                                                <option key={t} value={t}>
                                                    {t}
                                                </option>
                                            ))}
                                        </select>
                                    </FieldGroup>
                                    <FieldGroup label="How did you hear about us? (optional)">
                                        <input
                                            type="text"
                                            value={referral}
                                            onChange={(e) =>
                                                setReferral(e.target.value)
                                            }
                                            placeholder="Google, referral, social media..."
                                            style={inputStyle}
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
                                            background: "var(--primary)",
                                            color: "#0a0e14",
                                            border: "none",
                                            borderRadius: "8px",
                                            padding: "0.85rem 1.5rem",
                                            fontWeight: 700,
                                            fontSize: "0.9rem",
                                            cursor:
                                                state === "sending"
                                                    ? "wait"
                                                    : "pointer",
                                            opacity:
                                                state === "sending" ? 0.7 : 1,
                                            transition: "opacity 0.15s",
                                        }}
                                    >
                                        {state === "sending"
                                            ? "Sending..."
                                            : "Request Consultation"}
                                    </button>
                                    <p
                                        style={{
                                            fontSize: "0.75rem",
                                            color: "var(--muted-foreground)",
                                            margin: 0,
                                        }}
                                    >
                                        No spam, no commitment. We&apos;ll
                                        confirm your session within 24 hours.
                                    </p>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                @media (max-width: 700px) {
                    .consult-grid { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </Layout>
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
        <label style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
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
