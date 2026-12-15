"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import {
    ArrowLeft,
    ArrowUpRight,
    Check,
    Eye,
    EyeOff,
    KeyRound,
    LoaderCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import {
    isPasswordPolicySatisfied,
    PASSWORD_MIN_LENGTH,
    PASSWORD_POLICY_ERROR,
} from "@/lib/password-policy";

export default function ResetPasswordForm({
    token,
    invalidLink,
}: {
    token: string | null;
    invalidLink: boolean;
}) {
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [complete, setComplete] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const requestInFlight = useRef(false);
    const [show, setShow] = useState({ next: false, confirm: false });

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (requestInFlight.current) return;
        setError("");
        if (!token)
            return setError(
                "This reset link is invalid or expired. Request a new one below.",
            );
        if (!isPasswordPolicySatisfied(next))
            return setError(PASSWORD_POLICY_ERROR);
        if (next !== confirm)
            return setError(
                "The passwords do not match. Check both fields and try again.",
            );

        requestInFlight.current = true;
        setLoading(true);
        try {
            const result = await authClient.resetPassword({
                newPassword: next,
                token,
            });
            if (result.error) {
                throw new Error(
                    "This reset link is invalid or expired. Request a new one below.",
                );
            }
            setNext("");
            setConfirm("");
            setComplete(true);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Your password could not be updated. Request a new link.",
            );
        } finally {
            requestInFlight.current = false;
            setLoading(false);
        }
    }

    const validLink = Boolean(token);

    return (
        <main className="password-gate">
            <div className="password-gate-grid" aria-hidden="true" />
            <div className="password-gate-glow" aria-hidden="true" />
            <section
                className="password-form-card"
                aria-labelledby="reset-password-title"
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
                            {complete ? (
                                <Check size={18} />
                            ) : (
                                <KeyRound size={18} />
                            )}
                        </span>
                        <span>
                            {complete
                                ? "STEP 03 / COMPLETE"
                                : validLink
                                  ? "STEP 03 / CREATE A NEW PASSWORD"
                                  : "STEP 03 / SECURE LINK REQUIRED"}
                        </span>
                    </div>
                    <h1 id="reset-password-title">
                        {complete
                            ? "Password updated"
                            : validLink
                              ? "Choose a new password"
                              : "Open your reset link"}
                    </h1>
                    <p className="password-form-intro">
                        {complete
                            ? "Your password has been changed and your existing sessions have been signed out. You can now sign in with your new password."
                            : validLink
                              ? "Create a strong password to restore access to your workspace. This secure link expires after 15 minutes and can be used once."
                              : "This page only unlocks from a valid, unexpired reset link sent to your account email."}
                    </p>

                    {complete ? (
                        <div className="password-form">
                            <Link
                                href="/auth"
                                className="password-submit password-submit-link"
                            >
                                <span>Continue to sign in</span>
                                <ArrowUpRight size={18} />
                            </Link>
                        </div>
                    ) : validLink ? (
                        <form onSubmit={submit} className="password-form">
                            <div className="password-field">
                                <label htmlFor="new-password">
                                    New password
                                </label>
                                <div className="password-input-wrap">
                                    <Input
                                        id="new-password"
                                        type={show.next ? "text" : "password"}
                                        autoComplete="new-password"
                                        minLength={PASSWORD_MIN_LENGTH}
                                        maxLength={128}
                                        value={next}
                                        onChange={(event) =>
                                            setNext(event.target.value)
                                        }
                                        required
                                        className="password-input"
                                    />
                                    <button
                                        type="button"
                                        className="password-visibility"
                                        aria-label={`${show.next ? "Hide" : "Show"} new password`}
                                        aria-pressed={show.next}
                                        onClick={() =>
                                            setShow((current) => ({
                                                ...current,
                                                next: !current.next,
                                            }))
                                        }
                                    >
                                        {show.next ? (
                                            <EyeOff size={17} />
                                        ) : (
                                            <Eye size={17} />
                                        )}
                                    </button>
                                </div>
                                <PasswordRequirements password={next} />
                            </div>
                            <div className="password-field">
                                <label htmlFor="confirm-password">
                                    Confirm new password
                                </label>
                                <div className="password-input-wrap">
                                    <Input
                                        id="confirm-password"
                                        type={
                                            show.confirm ? "text" : "password"
                                        }
                                        autoComplete="new-password"
                                        minLength={PASSWORD_MIN_LENGTH}
                                        maxLength={128}
                                        value={confirm}
                                        onChange={(event) =>
                                            setConfirm(event.target.value)
                                        }
                                        required
                                        className="password-input"
                                    />
                                    <button
                                        type="button"
                                        className="password-visibility"
                                        aria-label={`${show.confirm ? "Hide" : "Show"} confirmation password`}
                                        aria-pressed={show.confirm}
                                        onClick={() =>
                                            setShow((current) => ({
                                                ...current,
                                                confirm: !current.confirm,
                                            }))
                                        }
                                    >
                                        {show.confirm ? (
                                            <EyeOff size={17} />
                                        ) : (
                                            <Eye size={17} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            {error && (
                                <p role="alert" className="password-error">
                                    {error}
                                </p>
                            )}
                            <Button
                                type="submit"
                                size="lg"
                                className="password-submit"
                                disabled={
                                    loading ||
                                    !isPasswordPolicySatisfied(next) ||
                                    next !== confirm
                                }
                                aria-busy={loading}
                            >
                                <span>
                                    {loading
                                        ? "Updating password"
                                        : "Update password"}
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
                    ) : (
                        <div className="password-form">
                            <p
                                role={invalidLink ? "alert" : "status"}
                                className={
                                    invalidLink
                                        ? "password-error"
                                        : "password-hint"
                                }
                            >
                                {invalidLink
                                    ? "This reset link is invalid, expired, or already used."
                                    : "Open the secure reset link sent to your account email to choose a new password."}
                            </p>
                            <Link
                                href="/auth/forgot-password"
                                className="password-submit password-submit-link"
                            >
                                <span>Request a new reset link</span>
                                <ArrowUpRight size={18} />
                            </Link>
                        </div>
                    )}
                    {!complete && (
                        <p className="password-form-footer">
                            For your security, this link is private and expires
                            after 15 minutes.
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}
