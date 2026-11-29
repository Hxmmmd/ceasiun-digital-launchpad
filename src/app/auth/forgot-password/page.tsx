"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, LoaderCircle, Mail } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setMessage("");
        setError("");
        try {
            const result = await authClient.requestPasswordReset({
                email: email.trim().toLowerCase(),
                redirectTo: `${window.location.origin}/auth/reset-password`,
            });
            if (result.error) throw new Error("We could not process that request. Try again or contact a Team administrator.");
            setMessage("If that address belongs to a Team account, a reset link is on its way. If you do not receive it, contact a Team administrator.");
        } catch {
            setError("We could not process that request. Try again or contact a Team administrator.");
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
                    <Link href="/auth" className="auth-back-link"><ArrowLeft size={15} /> Back to sign in</Link>
                    <div className="auth-brand-block mt-6">
                        <div className="auth-logo-squircle"><Mail size={22} /></div>
                        <div className="auth-brand-copy">
                            <p className="auth-eyebrow">TEAM ACCOUNT ACCESS</p>
                            <h1>Reset your password</h1>
                        </div>
                    </div>
                    <p className="auth-subtitle">Enter your Team account email and we will send a password reset link if the account is active.</p>
                    <form onSubmit={submit} className="auth-credentials-form">
                        <div className="auth-input-group">
                            <label htmlFor="reset-email">Account email</label>
                            <Input id="reset-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required className="auth-text-input" />
                        </div>
                        {message && <p role="status" className="auth-alert-message">{message}</p>}
                        {error && <p role="alert" className="auth-alert-message">{error}</p>}
                        <Button type="submit" size="lg" className="w-full auth-submit-btn" disabled={loading}>
                            {loading ? <><LoaderCircle size={16} className="animate-spin" /> Sending…</> : "Send reset link →"}
                        </Button>
                    </form>
                </div>
            </section>
        </main>
    );
}
