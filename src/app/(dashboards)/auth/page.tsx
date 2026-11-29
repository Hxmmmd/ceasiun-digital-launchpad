"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
    ArrowLeft,
    Eye,
    EyeOff,
    KeyRound,
    Lock,
    Mail,
    ShieldAlert,
    ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { demoAuthConfig } from "@/lib/demo-auth-config";

export default function AuthPage() {
    const router = useRouter();
    const [email, setEmail] = useState<string>(demoAuthConfig.email);
    const [password, setPassword] = useState<string>(demoAuthConfig.password);
    const [otp, setOtp] = useState<string>(demoAuthConfig.otp);
    const [phase, setPhase] = useState<"credentials" | "otp">("credentials");
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            let user: {
                id: string;
                name: string;
                email: string;
                role?: string | null;
            };
            if (demoAuthConfig.enabled) {
                const response = await fetch(
                    phase === "credentials"
                        ? "/api/demo-auth/login"
                        : "/api/demo-auth/verify",
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(
                            phase === "credentials"
                                ? { email, password }
                                : { otp },
                        ),
                    },
                );
                const result = await response.json().catch(() => ({}));
                if (!response.ok)
                    throw new Error(result.error || "Sign-in failed.");
                if (phase === "credentials") {
                    setPhase("otp");
                    setOtp(demoAuthConfig.otp);
                    return;
                }
                user = {
                    id: "demo-dashboard-user",
                    name: "Ceasiun Demo User",
                    email: demoAuthConfig.email,
                    role: "Admin",
                };
            } else {
                const result = await authClient.signIn.email({
                    email: email.trim().toLowerCase(),
                    password,
                    rememberMe: true,
                });
                if (result.error || !result.data?.user)
                    throw new Error(
                        "Email or password is incorrect, or this account is disabled.",
                    );
                user = result.data.user;
            }

            localStorage.setItem(
                "ceasiun_active_user",
                JSON.stringify({
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role || "Client",
                    status: "Active",
                }),
            );
            let destination = "/dashboard";
            if (!demoAuthConfig.enabled) {
                const requested = new URLSearchParams(window.location.search).get("next");
                if (requested?.startsWith("/") && !requested.startsWith("//")) {
                    const candidate = new URL(requested, window.location.origin);
                    if (candidate.origin === window.location.origin) {
                        destination = `${candidate.pathname}${candidate.search}${candidate.hash}`;
                    }
                }
            }
            router.replace(destination);
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "We could not sign you in. Please try again.",
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="auth-page premium-auth-page">
            <div className="auth-bg-ambient" aria-hidden="true" />
            <div className="auth-grid-overlay" aria-hidden="true" />
            <section className="auth-card-container">
                <div className="auth-card-laser" aria-hidden="true" />
                <div className="auth-step-wrapper">
                    <div className="auth-nav-row">
                        <Link href="/" className="auth-back-link">
                            <ArrowLeft size={15} /> Return to Ceasiun
                        </Link>
                        <span className="auth-security-badge">
                            <ShieldCheck size={13} /> RESTRICTED PORTAL
                        </span>
                    </div>

                    <div className="auth-brand-block">
                        <div className="auth-logo-squircle">
                            <img
                                src="/ceasiun-logo.svg"
                                alt="Ceasiun Logo"
                                width={34}
                                height={34}
                            />
                        </div>
                        <div className="auth-brand-copy">
                            <p className="auth-eyebrow">
                                IDENTITY & WORKSPACE GATEWAY
                            </p>
                            <h1>Authorized Sign In</h1>
                        </div>
                    </div>

                    <p className="auth-subtitle">
                        {phase === "otp"
                            ? `Enter the demo verification code for ${demoAuthConfig.phone}.`
                            : demoAuthConfig.enabled
                              ? "Use the temporary demo account to enter the dashboard."
                              : "Sign in with your authorized account. New accounts are provisioned by an administrator."}
                    </p>

                    <form
                        onSubmit={handleSubmit}
                        className="auth-credentials-form"
                    >
                        {phase === "credentials" && (
                            <>
                                <div className="auth-input-group">
                                    <label htmlFor="auth-email">
                                        Account Email
                                    </label>
                                    <div className="input-icon-wrapper">
                                        <Mail
                                            size={16}
                                            className="input-field-icon"
                                            aria-hidden="true"
                                        />
                                        <Input
                                            id="auth-email"
                                            type="email"
                                            autoComplete="username"
                                            value={email}
                                            onChange={(event) =>
                                                setEmail(event.target.value)
                                            }
                                            placeholder="name@company.com"
                                            required
                                            className="auth-text-input"
                                        />
                                    </div>
                                </div>

                                <div className="auth-input-group">
                                    <label htmlFor="auth-password">
                                        Password
                                    </label>
                                    <div className="input-icon-wrapper">
                                        <KeyRound
                                            size={16}
                                            className="input-field-icon"
                                            aria-hidden="true"
                                        />
                                        <Input
                                            id="auth-password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            autoComplete="current-password"
                                            value={password}
                                            onChange={(event) =>
                                                setPassword(event.target.value)
                                            }
                                            placeholder="Enter your password"
                                            required
                                            className="auth-text-input"
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle-btn"
                                            onClick={() =>
                                                setShowPassword(
                                                    (value) => !value,
                                                )
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword ? (
                                                <EyeOff size={16} />
                                            ) : (
                                                <Eye size={16} />
                                            )}
                                        </button>
                                    </div>
                                    {!demoAuthConfig.enabled && (
                                        <div className="mt-2 text-right">
                                            <Link href="/auth/forgot-password" className="auth-back-link">
                                                Forgot password?
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {phase === "otp" && (
                            <div className="auth-input-group">
                                <label htmlFor="auth-otp">
                                    Verification code
                                </label>
                                <Input
                                    id="auth-otp"
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    value={otp}
                                    onChange={(event) =>
                                        setOtp(event.target.value)
                                    }
                                    maxLength={6}
                                    required
                                    className="auth-text-input"
                                />
                            </div>
                        )}

                        {message ? (
                            <div className="auth-alert-message" role="alert">
                                <ShieldAlert
                                    size={16}
                                    className="alert-icon"
                                    aria-hidden="true"
                                />
                                <span>{message}</span>
                            </div>
                        ) : null}

                        <Button
                            type="submit"
                            size="lg"
                            className="w-full auth-submit-btn"
                            disabled={loading}
                        >
                            {loading
                                ? "Verifying…"
                                : phase === "otp"
                                  ? "Verify code →"
                                  : "Continue →"}
                        </Button>
                        {phase === "otp" && (
                            <button
                                type="button"
                                className="auth-back-link mt-3"
                                onClick={() => {
                                    setPhase("credentials");
                                    setMessage("");
                                }}
                            >
                                Back to email and password
                            </button>
                        )}
                    </form>

                    <div className="auth-security-footer">
                        <Lock
                            size={12}
                            className="lock-icon"
                            aria-hidden="true"
                        />
                        <span>
                            Your account and access level are verified securely
                            by the authentication service.
                        </span>
                    </div>
                </div>
            </section>
        </main>
    );
}
