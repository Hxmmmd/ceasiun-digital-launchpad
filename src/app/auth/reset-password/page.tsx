"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, KeyRound, LoaderCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MIN_PASSWORD_LENGTH = 8;

export default function ResetPasswordPage() {
    const [token, setToken] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        setToken(params.get("token") ?? "");
        if (params.get("error")) setError("This reset link is invalid or expired. Request a new one.");
    }, []);

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setMessage("");
        setError("");
        if (!token) {
            setError("This reset link is invalid or expired. Request a new one.");
            return;
        }
        if (next.length < MIN_PASSWORD_LENGTH) {
            setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
            return;
        }
        if (next !== confirm) {
            setError("The new password and confirmation do not match.");
            return;
        }

        setLoading(true);
        try {
            const result = await authClient.resetPassword({ newPassword: next, token });
            if (result.error) throw new Error("The reset link is invalid or expired. Request a new one.");
            setNext("");
            setConfirm("");
            setToken("");
            setMessage("Your Team password has been updated. You can now sign in.");
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "The password could not be reset. Request a new link.");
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
                        <div className="auth-logo-squircle"><KeyRound size={22} /></div>
                        <div className="auth-brand-copy">
                            <p className="auth-eyebrow">TEAM ACCOUNT ACCESS</p>
                            <h1>Choose a new password</h1>
                        </div>
                    </div>
                    <p className="auth-subtitle">Your reset link is valid for one hour.</p>
                    {message ? (
                        <div className="auth-credentials-form">
                            <p role="status" className="auth-alert-message">{message}</p>
                            <Link href="/auth" className="auth-back-link">Continue to sign in</Link>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="auth-credentials-form">
                            <div className="auth-input-group">
                                <label htmlFor="new-password">New password</label>
                                <Input id="new-password" type="password" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} value={next} onChange={(event) => setNext(event.target.value)} required className="auth-text-input" />
                            </div>
                            <div className="auth-input-group">
                                <label htmlFor="confirm-password">Confirm new password</label>
                                <Input id="confirm-password" type="password" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} value={confirm} onChange={(event) => setConfirm(event.target.value)} required className="auth-text-input" />
                            </div>
                            {error && <p role="alert" className="auth-alert-message">{error}</p>}
                            <Button type="submit" size="lg" className="w-full auth-submit-btn" disabled={loading || !token}>
                                {loading ? <><LoaderCircle size={16} className="animate-spin" /> Updating…</> : "Update password →"}
                            </Button>
                            {!token && <Link href="/auth/forgot-password" className="auth-back-link">Request another reset link</Link>}
                        </form>
                    )}
                </div>
            </section>
        </main>
    );
}
