"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
    ArrowLeft,
    ArrowUpRight,
    Eye,
    EyeOff,
    KeyRound,
    Lock,
    LoaderCircle,
    Mail,
    ShieldAlert,
    ShieldCheck,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import ModernLoginSignup from "@/components/ui/modern-login-signup";
import { authClient } from "@/lib/auth-client";

/* ── Auth page ────────────────────────────────────────────────────────── */
export default function AuthPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const hasUppercaseEmail = /[A-Z]/.test(email);
    const [password, setPassword] = useState("");
    const [emailEditable, setEmailEditable] = useState(false);
    const [passwordEditable, setPasswordEditable] = useState(false);
    const [otp, setOtp] = useState("");
    const [phase, setPhase] = useState<"credentials" | "otp">("credentials");
    const [cooldown, setCooldown] = useState(0);
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [redirecting, setRedirecting] = useState(false);
    const requestInFlight = useRef(false);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = window.setTimeout(
            () => setCooldown((value) => value - 1),
            1000,
        );
        return () => window.clearTimeout(timer);
    }, [cooldown]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (requestInFlight.current) return;
        if (phase === "credentials" && hasUppercaseEmail) return;
        let redirectStarted = false;
        requestInFlight.current = true;
        setMessage("");
        setLoading(true);

        try {
            let user: {
                id: string;
                name: string;
                email: string;
                role?: string | null;
                mustChangePassword?: boolean | null;
                isBootstrapAdmin?: boolean | null;
                twoFactorEnabled?: boolean | null;
            };
            if (phase === "credentials") {
                const result = await authClient.signIn.email({
                    email: email.trim(),
                    password,
                    rememberMe: false,
                });
                if (result.error || !result.data)
                    throw new Error(
                        "Email or password is incorrect, or this account is disabled.",
                    );
                if (
                    "twoFactorRedirect" in result.data &&
                    result.data.twoFactorRedirect
                ) {
                    const sent = await authClient.twoFactor.sendOtp({
                        trustDevice: false,
                    });
                    if (sent.error)
                        throw new Error(
                            sent.error.code === "AUTH_EMAIL_NOT_CONFIGURED"
                                ? "Sign-in codes are not configured yet. Please contact your administrator."
                                : "We could not send a verification code. Please try again shortly.",
                        );
                    setPhase("otp");
                    setCooldown(60);
                    return;
                }
                if (!("user" in result.data) || !result.data.user)
                    throw new Error(
                        "Email or password is incorrect, or this account is disabled.",
                    );
                user = result.data.user;
            } else {
                const result = await authClient.twoFactor.verifyOtp({
                    code: otp,
                    trustDevice: false,
                });
                if (result.error || !result.data?.user)
                    throw new Error(
                        "That verification code is invalid or expired.",
                    );
                user = result.data.user;
            }

            if (!user.twoFactorEnabled)
                throw new Error(
                    "Two-factor authentication is not configured for this account. Ask an administrator to review it.",
                );
            localStorage.setItem(
                "ceasiun_active_user",
                JSON.stringify({
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role:
                        user.role === "admin"
                            ? "Admin"
                            : user.role === "client"
                              ? "Client"
                              : "Regular User",
                    status: "Active",
                }),
            );
            const requiresPasswordChange =
                user.mustChangePassword && !user.isBootstrapAdmin;
            let destination = requiresPasswordChange
                ? "/auth/change-password"
                : user.role === "client"
                  ? "/client-portal"
                  : "/dashboard";
            if (!requiresPasswordChange) {
                const requested = new URLSearchParams(
                    window.location.search,
                ).get("next");
                if (requested?.startsWith("/") && !requested.startsWith("//")) {
                    const candidate = new URL(
                        requested,
                        window.location.origin,
                    );
                    if (
                        candidate.origin === window.location.origin &&
                        candidate.pathname !== "/auth/change-password"
                    ) {
                        destination = `${candidate.pathname}${candidate.search}${candidate.hash}`;
                    }
                }
            }
            redirectStarted = true;
            setRedirecting(true);
            router.replace(destination);
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "We could not sign you in. Please try again.",
            );
        } finally {
            if (!redirectStarted) {
                requestInFlight.current = false;
                setLoading(false);
            }
        }
    }

    function handleBack() {
        if (phase === "otp") {
            setPhase("credentials");
            setOtp("");
            setCooldown(0);
            setMessage("");
            return;
        }
        if (window.history.length > 1) {
            router.back();
            return;
        }
        router.replace("/");
    }

    return (
        <div className="ceas-auth">
            {redirecting && (
                <div
                    className="ceas-auth-redirecting"
                    role="status"
                    aria-live="assertive"
                    aria-label="Opening your workspace"
                >
                    <div className="ceas-auth-redirecting-card">
                        <span className="ceas-auth-redirecting-mark">
                            <LoaderCircle
                                className="ceas-auth-redirecting-spinner"
                                size={23}
                                aria-hidden="true"
                            />
                        </span>
                        <p className="ceas-auth-redirecting-eyebrow">
                            VERIFICATION COMPLETE
                        </p>
                        <h2>Opening your workspace</h2>
                        <p className="ceas-auth-redirecting-copy">
                            Your secure sign-in is confirmed. We’re getting
                            everything ready.
                        </p>
                        <div
                            className="ceas-auth-redirecting-progress"
                            aria-hidden="true"
                        >
                            <span />
                        </div>
                    </div>
                </div>
            )}
            <ModernLoginSignup />
            <aside
                className="ceas-auth-brand"
                aria-label="Ceasiun digital agency"
            >
                <div className="ceas-auth-brand-inner">
                    <Link
                        href="/"
                        className="ceas-auth-wordmark"
                        aria-label="Ceasiun home"
                    >
                        <img
                            src="/ceasiun-logo.svg"
                            alt=""
                            width={27}
                            height={27}
                        />
                        <span>CEASIUN</span>
                    </Link>

                    <div className="ceas-auth-story">
                        <p className="ceas-auth-eyebrow">
                            <span /> Digital partner for ambitious teams
                        </p>
                        <h2>
                            Make your next
                            <br />
                            move <em>matter.</em>
                        </h2>
                        <p className="ceas-auth-intro">
                            Strategy, design and technology—brought together to
                            build what your business needs next.
                        </p>
                    </div>

                    <div
                        className="ceas-auth-art"
                        aria-label="Illustration of a connected digital project workspace"
                    >
                        <div className="ceas-auth-orbit ceas-auth-orbit-one" />
                        <div className="ceas-auth-orbit ceas-auth-orbit-two" />
                        <div className="ceas-auth-orbit-core">
                            <img src="/ceasiun-logo.svg" alt="" />
                        </div>
                        <span className="ceas-auth-node ceas-auth-node-a" />
                        <span className="ceas-auth-node ceas-auth-node-b" />
                        <span className="ceas-auth-node ceas-auth-node-c" />
                        <div className="ceas-auth-art-caption">
                            <span>01</span>
                            <i /> A connected digital practice
                        </div>
                    </div>

                    <div
                        className="ceas-auth-services"
                        aria-label="Agency capabilities"
                    >
                        <span>Digital strategy</span>
                        <span>Brand &amp; experience</span>
                        <span>Technology</span>
                    </div>
                    <div className="ceas-auth-brand-footer">
                        <span>CEASIUN DIGITAL</span>
                        <span>BUILD WITH INTENT.</span>
                    </div>
                </div>
            </aside>

            <main className="ceas-auth-main">
                <div className="ceas-auth-main-top">
                    <button
                        type="button"
                        className="ceas-auth-back"
                        onClick={handleBack}
                        aria-label={
                            phase === "otp"
                                ? "Back to email and password"
                                : "Go back"
                        }
                    >
                        <ArrowLeft size={15} /> Back
                    </button>
                </div>

                <section
                    className="ceas-auth-content"
                    aria-labelledby="auth-heading"
                >
                    <div className="ceas-auth-kicker">
                        <span /> CEASIUN WORKSPACE
                    </div>
                    <div className="ceas-auth-heading">
                        <h1 id="auth-heading">
                            {phase === "otp"
                                ? "One last step."
                                : "Welcome back."}
                        </h1>
                        <p>
                            {phase === "otp"
                                ? "Enter the secure code we sent to your inbox."
                                : "Sign in to continue your work with Ceasiun."}
                        </p>
                    </div>

                    {phase === "otp" && (
                        <div className="ceas-auth-step">
                            <span className="is-done">01</span>
                            <i />
                            <span className="is-current">02</span>
                            <span className="ceas-auth-step-label">
                                Identity verification
                            </span>
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="ceas-auth-form"
                        autoComplete="off"
                    >
                        {phase === "credentials" ? (
                            <>
                                <div className="ceas-auth-field">
                                    <label htmlFor="auth-email">
                                        Work email
                                    </label>
                                    <div className="ceas-auth-input-wrap">
                                        <Mail size={17} aria-hidden="true" />
                                        <Input
                                            id="auth-email"
                                            type="email"
                                            name="ceasiun-login-email"
                                            autoComplete="off"
                                            autoCapitalize="none"
                                            spellCheck={false}
                                            readOnly={!emailEditable}
                                            aria-invalid={hasUppercaseEmail}
                                            aria-describedby={
                                                hasUppercaseEmail
                                                    ? "auth-email-lowercase-help"
                                                    : undefined
                                            }
                                            onFocus={() => {
                                                if (!emailEditable) {
                                                    setEmailEditable(true);
                                                    setEmail("");
                                                }
                                            }}
                                            value={email}
                                            onChange={(e) =>
                                                setEmail(e.target.value)
                                            }
                                            placeholder="Enter your email address"
                                            required
                                            className="ceas-auth-input"
                                        />
                                    </div>
                                    {hasUppercaseEmail && (
                                        <p
                                            id="auth-email-lowercase-help"
                                            className="ceas-auth-field-error"
                                            role="status"
                                            aria-live="polite"
                                        >
                                            Use small letters in your email.
                                        </p>
                                    )}
                                </div>
                                <div className="ceas-auth-field">
                                    <div className="ceas-auth-label-row">
                                        <label htmlFor="auth-password">
                                            Password
                                        </label>
                                        <Link href="/auth/forgot-password">
                                            Forgot password?
                                        </Link>
                                    </div>
                                    <div className="ceas-auth-input-wrap">
                                        <KeyRound
                                            size={17}
                                            aria-hidden="true"
                                        />
                                        <Input
                                            id="auth-password"
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="ceasiun-login-password"
                                            autoComplete="off"
                                            readOnly={!passwordEditable}
                                            onFocus={() => {
                                                if (!passwordEditable) {
                                                    setPasswordEditable(true);
                                                    setPassword("");
                                                }
                                            }}
                                            value={password}
                                            onChange={(e) =>
                                                setPassword(e.target.value)
                                            }
                                            placeholder="Enter your password"
                                            required
                                            className="ceas-auth-input"
                                        />
                                        <button
                                            type="button"
                                            className="ceas-auth-password-toggle"
                                            onClick={() =>
                                                setShowPassword((v) => !v)
                                            }
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword ? (
                                                <EyeOff size={17} />
                                            ) : (
                                                <Eye size={17} />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="ceas-auth-email-chip">
                                    <Mail size={16} />
                                    <span>{email}</span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPhase("credentials");
                                            setOtp("");
                                            setMessage("");
                                        }}
                                        disabled={loading}
                                    >
                                        Change
                                    </button>
                                </div>
                                <div className="ceas-auth-field">
                                    <label htmlFor="auth-otp">
                                        6-digit verification code
                                    </label>
                                    <Input
                                        id="auth-otp"
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        value={otp}
                                        onChange={(e) =>
                                            setOtp(
                                                e.target.value
                                                    .replace(/\D/g, "")
                                                    .slice(0, 6),
                                            )
                                        }
                                        onPaste={(event) => {
                                            event.preventDefault();
                                            const pastedDigits =
                                                event.clipboardData
                                                    .getData("text")
                                                    .replace(/\D/g, "")
                                                    .slice(0, 6);
                                            setOtp(pastedDigits);
                                        }}
                                        required
                                        className="ceas-auth-input ceas-auth-otp"
                                        placeholder="000000"
                                    />
                                </div>
                            </>
                        )}

                        {message && (
                            <div className="ceas-auth-error" role="alert">
                                <ShieldAlert size={16} />
                                <span>{message}</span>
                            </div>
                        )}
                        <button
                            type="submit"
                            className="ceas-auth-submit"
                            disabled={
                                loading ||
                                (phase === "credentials" && hasUppercaseEmail)
                            }
                            aria-busy={loading}
                        >
                            <span className="ceas-auth-submit-label">
                                {loading
                                    ? phase === "otp"
                                        ? "Verifying your code"
                                        : "Signing you in"
                                    : phase === "otp"
                                      ? "Verify and continue"
                                      : "Continue to workspace"}
                            </span>
                            <span
                                className="ceas-auth-submit-icon"
                                aria-hidden="true"
                            >
                                {loading ? (
                                    <LoaderCircle
                                        className="ceas-auth-submit-spinner"
                                        size={18}
                                    />
                                ) : (
                                    <ArrowUpRight size={18} />
                                )}
                            </span>
                        </button>

                        {phase === "otp" && (
                            <div className="ceas-auth-resend">
                                <span>Didn’t receive the email?</span>
                                <button
                                    type="button"
                                    disabled={loading || cooldown > 0}
                                    onClick={async () => {
                                        if (requestInFlight.current) return;
                                        requestInFlight.current = true;
                                        setMessage("");
                                        setLoading(true);
                                        try {
                                            const result =
                                                await authClient.twoFactor.sendOtp(
                                                    { trustDevice: false },
                                                );
                                            if (result.error)
                                                throw new Error(
                                                    "Please wait before requesting another code.",
                                                );
                                            setCooldown(60);
                                        } catch (error) {
                                            setMessage(
                                                error instanceof Error
                                                    ? error.message
                                                    : "Could not resend code.",
                                            );
                                        } finally {
                                            requestInFlight.current = false;
                                            setLoading(false);
                                        }
                                    }}
                                >
                                    {cooldown > 0
                                        ? `Resend in ${cooldown}s`
                                        : "Resend code"}
                                </button>
                            </div>
                        )}
                    </form>

                    <div className="ceas-auth-policy">
                        <Lock size={15} />
                        <p>
                            Private workspace for accounts provisioned by your
                            Ceasiun administrator.
                        </p>
                    </div>
                </section>

                <footer className="ceas-auth-main-footer">
                    <span>© {new Date().getFullYear()} Ceasiun</span>
                    <span className="ceas-auth-secure">
                        <ShieldCheck size={15} /> Secure client access
                    </span>
                </footer>
            </main>
        </div>
    );
}
