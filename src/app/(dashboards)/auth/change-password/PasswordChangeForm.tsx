"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowUpRight,
    Eye,
    EyeOff,
    KeyRound,
    LoaderCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import {
    isPasswordPolicySatisfied,
    PASSWORD_MIN_LENGTH,
    PASSWORD_POLICY_ERROR,
} from "@/lib/password-policy";

export default function PasswordChangeForm() {
    const router = useRouter();
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const requestInFlight = useRef(false);
    const [visiblePasswords, setVisiblePasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    function togglePasswordVisibility(field: keyof typeof visiblePasswords) {
        setVisiblePasswords((current) => ({
            ...current,
            [field]: !current[field],
        }));
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (requestInFlight.current) return;
        setError("");
        if (!isPasswordPolicySatisfied(newPassword))
            return setError(PASSWORD_POLICY_ERROR);
        if (newPassword === currentPassword)
            return setError("Choose a password you have not used before.");
        if (newPassword !== confirmPassword)
            return setError("The new passwords do not match.");
        requestInFlight.current = true;
        setSaving(true);
        try {
            const response = await fetch("/api/auth/complete-password-change", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ currentPassword, newPassword }),
            });
            const result = await response.json().catch(() => ({}));
            if (!response.ok)
                throw new Error(
                    result.error || "Password could not be updated.",
                );
            router.replace("/dashboard");
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Password could not be updated.",
            );
        } finally {
            requestInFlight.current = false;
            setSaving(false);
        }
    }

    return (
        <main className="password-gate">
            <div className="password-gate-grid" aria-hidden="true" />
            <div className="password-gate-glow" aria-hidden="true" />

            <section
                className="password-form-card"
                aria-labelledby="password-title"
            >
                <header className="password-card-header">
                    <Link href="/auth" className="password-back-link">
                        <ArrowLeft size={15} /> Return to sign in
                    </Link>
                    <span className="password-required">ACCOUNT SECURITY</span>
                </header>

                <div className="password-form-wrap">
                    <div className="password-form-kicker">
                        <span className="password-key-icon">
                            <KeyRound size={18} />
                        </span>
                        <span>REQUIRED PASSWORD UPDATE</span>
                    </div>
                    <h1 id="password-title">Choose a new password</h1>
                    <p className="password-form-intro">
                        Replace your temporary password to continue to your
                        workspace.
                    </p>

                    <form onSubmit={submit} className="password-form">
                        <div className="password-field">
                            <label htmlFor="current-password">
                                Current password
                            </label>
                            <div className="password-input-wrap">
                                <Input
                                    id="current-password"
                                    type={
                                        visiblePasswords.current
                                            ? "text"
                                            : "password"
                                    }
                                    autoComplete="current-password"
                                    value={currentPassword}
                                    onChange={(event) =>
                                        setCurrentPassword(event.target.value)
                                    }
                                    required
                                    className="password-input"
                                />
                                <button
                                    type="button"
                                    className="password-visibility"
                                    aria-label={`${visiblePasswords.current ? "Hide" : "Show"} current password`}
                                    aria-pressed={visiblePasswords.current}
                                    onClick={() =>
                                        togglePasswordVisibility("current")
                                    }
                                >
                                    {visiblePasswords.current ? (
                                        <EyeOff size={17} />
                                    ) : (
                                        <Eye size={17} />
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className="password-field">
                            <label htmlFor="new-password">New password</label>
                            <div className="password-input-wrap">
                                <Input
                                    id="new-password"
                                    type={
                                        visiblePasswords.new
                                            ? "text"
                                            : "password"
                                    }
                                    autoComplete="new-password"
                                    minLength={PASSWORD_MIN_LENGTH}
                                    maxLength={128}
                                    value={newPassword}
                                    onChange={(event) =>
                                        setNewPassword(event.target.value)
                                    }
                                    required
                                    className="password-input"
                                />
                                <button
                                    type="button"
                                    className="password-visibility"
                                    aria-label={`${visiblePasswords.new ? "Hide" : "Show"} new password`}
                                    aria-pressed={visiblePasswords.new}
                                    onClick={() =>
                                        togglePasswordVisibility("new")
                                    }
                                >
                                    {visiblePasswords.new ? (
                                        <EyeOff size={17} />
                                    ) : (
                                        <Eye size={17} />
                                    )}
                                </button>
                            </div>
                            <PasswordRequirements password={newPassword} />
                        </div>
                        <div className="password-field">
                            <label htmlFor="confirm-password">
                                Confirm new password
                            </label>
                            <div className="password-input-wrap">
                                <Input
                                    id="confirm-password"
                                    type={
                                        visiblePasswords.confirm
                                            ? "text"
                                            : "password"
                                    }
                                    autoComplete="new-password"
                                    minLength={PASSWORD_MIN_LENGTH}
                                    maxLength={128}
                                    value={confirmPassword}
                                    onChange={(event) =>
                                        setConfirmPassword(event.target.value)
                                    }
                                    required
                                    className="password-input"
                                />
                                <button
                                    type="button"
                                    className="password-visibility"
                                    aria-label={`${visiblePasswords.confirm ? "Hide" : "Show"} confirmation password`}
                                    aria-pressed={visiblePasswords.confirm}
                                    onClick={() =>
                                        togglePasswordVisibility("confirm")
                                    }
                                >
                                    {visiblePasswords.confirm ? (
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
                                saving ||
                                !isPasswordPolicySatisfied(newPassword) ||
                                newPassword !== confirmPassword
                            }
                            aria-busy={saving}
                        >
                            <span>
                                {saving
                                    ? "Updating password"
                                    : "Update password"}
                            </span>
                            {saving ? (
                                <LoaderCircle
                                    className="password-spinner"
                                    size={18}
                                />
                            ) : (
                                <ArrowUpRight size={18} />
                            )}
                        </Button>
                    </form>
                    <p className="password-form-footer">
                        Choose a private password and never share it with
                        anyone. It must not match one of your last 10 passwords.
                    </p>
                </div>
            </section>
        </main>
    );
}
