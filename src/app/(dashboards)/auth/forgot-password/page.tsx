"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    LoaderCircle,
    Mail,
    ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const requestInFlight = useRef(false);
    const hasUppercaseEmail = /[A-Z]/.test(email);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (requestInFlight.current) return;
        if (hasUppercaseEmail) {
            setError("Use small letters in your email.");
            return;
        }
        requestInFlight.current = true;
        setLoading(true);
        setError("");
        try {
            const result = await authClient.requestPasswordReset({
                email: email.trim(),
                redirectTo: `${window.location.origin}/auth/reset-password`,
            });
            if (result.error)
                throw new Error(
                    "We could not process that request. Please try again shortly.",
                );
            setSent(true);
        } catch {
            setError(
                "We could not process that request. Please try again shortly.",
            );
        } finally {
            requestInFlight.current = false;
            setLoading(false);
        }
    }

    return (
        <main className="password-gate">
            <div className="password-gate-grid" aria-hidden="true" />
            <div className="password-gate-glow" aria-hidden="true" />
            <section
                className="password-form-card"
                aria-labelledby="forgot-password-title"
            >
                <header className="password-card-header">
                    <Link href="/auth" className="password-back-link">
                        <ArrowLeft size={15} /> Back to sign in
                    </Link>
                    <span className="password-required">ACCOUNT RECOVERY</span>
                </header>

                <div className="password-form-wrap">
                    <div className="password-form-kicker">
                        <span className="password-key-icon">
                            {sent ? <Check size={18} /> : <Mail size={18} />}
                        </span>
                        <span>
                            {sent
                                ? "STEP 02 / CHECK YOUR EMAIL"
                                : "STEP 01 / VERIFY YOUR ACCOUNT"}
                        </span>
                    </div>
                    <h1 id="forgot-password-title">
                        {sent ? "Check your inbox" : "Reset your password"}
                    </h1>
                    <p className="password-form-intro">
                        {sent
                            ? "If an account matches that email, a secure reset link is on its way. It expires in 15 minutes and can only be used once."
                            : "Enter your account email. We’ll send a private reset link if it matches an active account."}
                    </p>

                    {sent ? (
                        <div className="password-form">
                            <div
                                className="password-recovery-note"
                                role="status"
                            >
                                <ShieldCheck size={17} aria-hidden="true" />
                                <span>
                                    Only a matching active account receives a
                                    reset link; unknown addresses receive no
                                    email. This confirmation stays the same for
                                    every address to protect account privacy.
                                </span>
                            </div>
                            <Button
                                type="button"
                                size="lg"
                                className="password-submit"
                                onClick={() => {
                                    setSent(false);
                                    setError("");
                                }}
                            >
                                <span>Try another email</span>
                                <ArrowUpRight size={18} />
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="password-form">
                            <div className="password-field">
                                <label htmlFor="reset-email">
                                    Account email
                                </label>
                                <Input
                                    id="reset-email"
                                    type="email"
                                    autoComplete="email"
                                    value={email}
                                    onChange={(event) => {
                                        setEmail(event.target.value);
                                        if (error) setError("");
                                    }}
                                    aria-invalid={hasUppercaseEmail}
                                    aria-describedby={
                                        hasUppercaseEmail
                                            ? "reset-email-lowercase-help"
                                            : undefined
                                    }
                                    required
                                    className="password-input"
                                    placeholder="you@company.com"
                                />
                            </div>
                            {hasUppercaseEmail && (
                                <p
                                    id="reset-email-lowercase-help"
                                    role="status"
                                    className="password-error"
                                >
                                    Use small letters in your email.
                                </p>
                            )}
                            {error && (
                                <p role="alert" className="password-error">
                                    {error}
                                </p>
                            )}
                            <Button
                                type="submit"
                                size="lg"
                                className="password-submit"
                                disabled={loading || hasUppercaseEmail}
                                aria-busy={loading}
                            >
                                <span>
                                    {loading
                                        ? "Preparing secure link"
                                        : "Send reset link"}
                                </span>
                                {loading ? (
                                    <LoaderCircle
                                        size={18}
                                        className="password-spinner"
                                    />
                                ) : (
                                    <ArrowUpRight size={18} />
                                )}
                            </Button>
                        </form>
                    )}
                    <p className="password-form-footer">
                        {sent
                            ? "The link expires after 15 minutes or as soon as it is used."
                            : "Reset links expire after 15 minutes. Your existing sessions are revoked after a successful reset."}
                    </p>
                </div>
            </section>
        </main>
    );
}
