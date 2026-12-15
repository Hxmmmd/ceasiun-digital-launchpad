import auth from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import { reservePasswordResetRequest } from "@/lib/password-reset-request-throttle.server";
import {
    isPasswordPolicySatisfied,
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    PASSWORD_POLICY_ERROR,
} from "@/lib/password-policy";
import { wasPasswordUsedRecently } from "@/lib/password-history.server";

const handlers = toNextJsHandler(auth);

export async function POST(request: Request) {
    if (!isAuthEnabled)
        return NextResponse.json(
            { error: "Authentication is temporarily unavailable." },
            { status: 503 },
        );
    const path = new URL(request.url).pathname;
    if (path.endsWith("/request-password-reset")) {
        try {
            const payload = (await request.clone().json()) as {
                email?: unknown;
            };
            if (
                typeof payload.email === "string" &&
                payload.email.trim().length <= 320 &&
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())
            ) {
                const clientIp =
                    request.headers.get("cf-connecting-ip") ||
                    (process.env.NODE_ENV !== "production"
                        ? request.headers
                              .get("x-forwarded-for")
                              ?.split(",")[0]
                              .trim() || "local-development"
                        : "");
                if (!clientIp || clientIp.length > 128)
                    return NextResponse.json(
                        {
                            error: "We could not process that request. Please try again shortly.",
                        },
                        { status: 503 },
                    );
                const allowed = await reservePasswordResetRequest(
                    payload.email,
                    clientIp,
                );
                if (!allowed)
                    return NextResponse.json({
                        status: true,
                        message:
                            "If this email exists in our system, check your email for the reset link",
                    });
            }
        } catch {
            console.error(
                "Password reset request throttling could not be completed.",
            );
            return NextResponse.json(
                {
                    error: "We could not process that request. Please try again shortly.",
                },
                { status: 503 },
            );
        }
    }
    if (path.endsWith("/two-factor/send-otp")) {
        const hasEmailProvider = Boolean(
            process.env.RESEND_API_KEY || process.env.RESEND_API,
        );
        const hasSender = Boolean(process.env.RESEND_FROM_EMAIL);
        if (!hasEmailProvider || !hasSender)
            return NextResponse.json(
                {
                    message:
                        "Sign-in codes are unavailable because email delivery is not configured. Contact the administrator.",
                    code: "AUTH_EMAIL_NOT_CONFIGURED",
                },
                { status: 503 },
            );
    }
    if (path.includes("/sign-up/") || path.endsWith("/sign-up")) {
        return NextResponse.json(
            {
                message:
                    "Public registration is disabled. Ask a Super Admin to provision your account.",
                code: "SIGN_UP_DISABLED",
            },
            { status: 403 },
        );
    }
    // Account verification is initiated and completed only through the
    // authenticated User Management API. Email OTP sign-in would bypass the
    // required password-first login flow, so plugin endpoints are private.
    if (path.includes("/email-otp/") || path.endsWith("/sign-in/email-otp")) {
        return NextResponse.json(
            { error: "This authentication action is not publicly available." },
            { status: 403 },
        );
    }
    if (path.includes("/admin/") || path.endsWith("/two-factor/disable")) {
        return NextResponse.json(
            { error: "This authentication action is not publicly available." },
            { status: 403 },
        );
    }
    if (path.endsWith("/reset-password") || path.endsWith("/change-password")) {
        try {
            const payload = (await request.clone().json()) as {
                newPassword?: unknown;
            };
            if (
                typeof payload.newPassword !== "string" ||
                payload.newPassword.length < PASSWORD_MIN_LENGTH ||
                payload.newPassword.length > PASSWORD_MAX_LENGTH ||
                !isPasswordPolicySatisfied(payload.newPassword)
            ) {
                return NextResponse.json(
                    {
                        error: PASSWORD_POLICY_ERROR,
                    },
                    { status: 400 },
                );
            }
        } catch {
            return NextResponse.json(
                { error: "Invalid password reset request." },
                { status: 400 },
            );
        }
    }

    // Password recovery may intentionally restore a previous password. An
    // authenticated password change may not, except for the bootstrap owner.
    if (path.endsWith("/change-password")) {
        try {
            const payload = (await request.clone().json()) as {
                newPassword?: unknown;
            };
            if (typeof payload.newPassword === "string") {
                const session = await auth.api.getSession({
                    headers: request.headers,
                });
                if (
                    session &&
                    !session.user.isBootstrapAdmin &&
                    (await wasPasswordUsedRecently(
                        session.user.id,
                        payload.newPassword,
                    ))
                )
                    return NextResponse.json(
                        {
                            message:
                                "Choose a password you have not used recently.",
                            code: "PASSWORD_REUSE_NOT_ALLOWED",
                        },
                        { status: 400 },
                    );
            }
        } catch {
            return NextResponse.json(
                {
                    message:
                        "Password history could not be verified. Try again.",
                    code: "PASSWORD_HISTORY_UNAVAILABLE",
                },
                { status: 503 },
            );
        }
    }

    if (path.endsWith("/sign-in/email")) {
        try {
            const payload = (await request.clone().json()) as {
                email?: unknown;
            };
            if (typeof payload.email === "string") {
                const user = await prisma.user.findFirst({
                    where: {
                        email: {
                            equals: payload.email.trim(),
                            mode: "insensitive",
                        },
                    },
                    select: { isActive: true, twoFactorEnabled: true },
                });
                // Fail closed until this account has completed Better Auth's
                // email-OTP 2FA enrollment. There is no password-only fallback.
                if (user && (!user.isActive || !user.twoFactorEnabled))
                    return NextResponse.json(
                        {
                            message: "Email or password is incorrect.",
                            code: "INVALID_CREDENTIALS",
                        },
                        { status: 401 },
                    );
            }
        } catch {
            // Better Auth handles malformed request bodies and returns its standard error response.
        }
    }
    return handlers.POST(request);
}

export async function GET(request: Request) {
    if (!isAuthEnabled)
        return NextResponse.json(
            { error: "Authentication is temporarily unavailable." },
            { status: 503 },
        );
    const path = new URL(request.url).pathname;
    if (
        path.includes("/email-otp/") ||
        path.endsWith("/sign-in/email-otp") ||
        path.includes("/admin/")
    ) {
        return NextResponse.json(
            { error: "This authentication action is not publicly available." },
            { status: 403 },
        );
    }
    return handlers.GET(request);
}
