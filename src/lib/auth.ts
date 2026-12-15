import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { symmetricDecrypt } from "better-auth/crypto";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin, emailOTP, twoFactor } from "better-auth/plugins";
import { prisma } from "@/lib/prisma";

const OTP_REUSE_PREFIX = "2fa-otp-reuse-";
const OTP_RESEND_COOLDOWN_MS = 60_000;

type ReusableOtpState = {
    encryptedOtp: string;
    attempts: number;
    lastSentAt: number;
};

function readReusableOtpState(value: string): ReusableOtpState {
    try {
        const state = JSON.parse(value) as Partial<ReusableOtpState>;
        if (
            typeof state.encryptedOtp === "string" &&
            typeof state.attempts === "number" &&
            typeof state.lastSentAt === "number"
        ) {
            return {
                encryptedOtp: state.encryptedOtp,
                attempts: state.attempts,
                lastSentAt: state.lastSentAt,
            };
        }
    } catch {
        // Backward compatibility for reuse records created before state JSON.
    }
    return { encryptedOtp: value, attempts: 0, lastSentAt: 0 };
}

function splitStoredOtp(value: string) {
    const separator = value.lastIndexOf(":");
    return separator < 0
        ? { encryptedOtp: value, attempts: "0" }
        : {
              encryptedOtp: value.slice(0, separator),
              attempts: value.slice(separator + 1),
          };
}

const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL,
    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: true,
        // Password complexity is enforced at every password-write endpoint;
        // Better Auth also applies the shared 8–128 character length bounds.
        minPasswordLength: 8,
        maxPasswordLength: 128,
        customSyntheticUser: ({ coreFields, additionalFields, id }) => ({
            ...coreFields,
            role: "user",
            banned: false,
            banReason: null,
            banExpires: null,
            ...additionalFields,
            id,
        }),
        resetPasswordTokenExpiresIn: 15 * 60,
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: async ({ user, url }) => {
            const { sendAuthEmail } = await import("./auth-email.server");
            await sendAuthEmail({
                to: user.email,
                subject: "Reset your Ceasiun password",
                heading: "Choose a new password",
                body: "We received a request to reset your Ceasiun account password. This secure link expires in 15 minutes and can only be used once.",
                actionUrl: url,
                actionLabel: "Reset my password",
            });
        },
        onPasswordReset: async ({ user }) => {
            try {
                await prisma.user.updateMany({
                    where: { id: user.id, mustChangePassword: true },
                    data: { mustChangePassword: false },
                });
            } catch {
                // The password reset has already succeeded; avoid returning a
                // misleading failure after Better Auth consumes the token.
                console.error(
                    "Could not clear the forced-password-change flag after reset.",
                );
            }
        },
    },
    emailVerification: {
        sendOnSignUp: false,
        sendOnSignIn: false,
        autoSignInAfterVerification: false,
    },
    session: {
        expiresIn: 60 * 60 * 24,
        updateAge: 60 * 60 * 24,
        disableSessionRefresh: true,
    },
    rateLimit: {
        enabled: true,
        window: 60,
        max: 10,
        // Keep throttling enabled locally without making every auth attempt
        // wait on a remote Neon write. Production keeps shared DB-backed limits.
        storage: process.env.NODE_ENV === "production" ? "database" : "memory",
        customRules: {
            "/sign-in/email": { window: 60, max: 5 },
            "/request-password-reset": { window: 300, max: 3 },
            "/two-factor/send-otp": { window: 60, max: 1 },
            "/two-factor/verify-otp": { window: 300, max: 6 },
            "/email-otp/send-verification-otp": { window: 60, max: 3 },
        },
    },
    advanced: {
        database: { joins: true },
        useSecureCookies: process.env.NODE_ENV === "production",
        cookiePrefix: "ceasiun-auth",
    },
    plugins: [
        admin({
            defaultRole: "user",
            adminRoles: ["admin"],
        }),
        emailOTP({
            disableSignUp: true,
            otpLength: 6,
            expiresIn: 5 * 60,
            allowedAttempts: 3,
            storeOTP: "hashed",
            resendStrategy: "rotate",
            rateLimit: { window: 60, max: 3 },
            sendVerificationOTP: async ({ email, otp, type }) => {
                const { sendAuthEmail } = await import("./auth-email.server");
                const descriptions = {
                    "sign-in": "Use this code to verify your sign-in.",
                    "email-verification":
                        "Use this code to verify the email address.",
                    "forget-password": "Use this code to reset your password.",
                    "change-email":
                        "Use this code to confirm your email change.",
                };
                await sendAuthEmail({
                    to: email,
                    subject: "Your Ceasiun verification code",
                    heading: "Your verification code",
                    body: descriptions[type],
                    otp,
                    expirationMinutes: 5,
                });
            },
        }),
        twoFactor({
            issuer: "Ceasiun",
            skipVerificationOnEnable: true,
            totpOptions: { disable: true },
            twoFactorCookieMaxAge: 15 * 60,
            trustDeviceMaxAge: 0,
            accountLockout: {
                enabled: true,
                maxFailedAttempts: 5,
                durationSeconds: 15 * 60,
            },
            otpOptions: {
                period: 15,
                digits: 6,
                allowedAttempts: 3,
                // Reuse requires recoverable OTP material, kept encrypted with
                // Better Auth's secret and scoped to this one sign-in challenge.
                storeOTP: "encrypted",
                sendOTP: async ({ user, otp }, ctx) => {
                    if (!ctx) throw new Error("Missing OTP request context.");

                    const challengeCookie =
                        ctx.context.createAuthCookie("two_factor");
                    const challengeId = await ctx.getSignedCookie(
                        challengeCookie.name,
                        ctx.context.secret,
                    );
                    if (!challengeId)
                        throw new Error("The sign-in challenge has expired.");

                    const otpIdentifier = `2fa-otp-${challengeId}`;
                    const reuseIdentifier = `${OTP_REUSE_PREFIX}${challengeId}`;
                    const activeOtp =
                        await ctx.context.internalAdapter.findVerificationValue(
                            otpIdentifier,
                        );
                    if (!activeOtp)
                        throw new Error("The sign-in code has expired.");

                    const existing =
                        await ctx.context.internalAdapter.findVerificationValue(
                            reuseIdentifier,
                        );
                    let deliveryCode = otp;
                    let reusableState: ReusableOtpState;

                    if (existing && existing.expiresAt > new Date()) {
                        reusableState = readReusableOtpState(existing.value);
                        const { attempts } = splitStoredOtp(activeOtp.value);
                        reusableState.attempts = Math.max(
                            reusableState.attempts,
                            Number(attempts) || 0,
                        );
                        if (
                            Date.now() - reusableState.lastSentAt <
                            OTP_RESEND_COOLDOWN_MS
                        ) {
                            // The plugin generated a replacement before this
                            // callback. Restore the valid code even when the
                            // resend is throttled.
                            await ctx.context.internalAdapter.updateVerificationByIdentifier(
                                otpIdentifier,
                                {
                                    value: `${reusableState.encryptedOtp}:${reusableState.attempts}`,
                                    expiresAt: existing.expiresAt,
                                },
                            );
                            throw new APIError("TOO_MANY_REQUESTS", {
                                message:
                                    "Please wait 60 seconds before requesting another code.",
                            });
                        }
                        deliveryCode = await symmetricDecrypt({
                            key: ctx.context.secretConfig,
                            data: reusableState.encryptedOtp,
                        });
                        reusableState.lastSentAt = Date.now();
                        // The plugin wrote a newly generated code immediately
                        // before this callback. Restore the original encrypted
                        // code and its original expiry for this challenge.
                        await ctx.context.internalAdapter.updateVerificationByIdentifier(
                            otpIdentifier,
                            {
                                value: `${reusableState.encryptedOtp}:${reusableState.attempts}`,
                                expiresAt: existing.expiresAt,
                            },
                        );
                    } else {
                        const { encryptedOtp } = splitStoredOtp(
                            activeOtp.value,
                        );
                        await ctx.context.internalAdapter.deleteVerificationByIdentifier(
                            reuseIdentifier,
                        );
                        reusableState = {
                            encryptedOtp,
                            attempts: 0,
                            lastSentAt: 0,
                        };
                        await ctx.context.internalAdapter.createVerificationValue(
                            {
                                identifier: reuseIdentifier,
                                value: JSON.stringify(reusableState),
                                expiresAt: activeOtp.expiresAt,
                            },
                        );
                    }

                    const { sendAuthEmail } =
                        await import("./auth-email.server");
                    await sendAuthEmail({
                        to: user.email,
                        subject: "Your Ceasiun sign-in code",
                        heading: "Confirm your sign-in",
                        body: "Enter this code in your sign-in window to finish signing in.",
                        otp: deliveryCode,
                        expirationMinutes: 15,
                    });
                    // Record successful delivery time only after provider accepts
                    // the message; a failed email does not consume the cooldown.
                    reusableState.lastSentAt = Date.now();
                    await ctx.context.internalAdapter.updateVerificationByIdentifier(
                        reuseIdentifier,
                        { value: JSON.stringify(reusableState) },
                    );
                },
            },
        }),
        {
            id: "ceasiun-otp-cleanup",
            hooks: {
                after: [
                    {
                        matcher: (context) =>
                            context.path === "/two-factor/verify-otp",
                        handler: createAuthMiddleware(async (ctx) => {
                            const challengeCookie =
                                ctx.context.createAuthCookie("two_factor");
                            const challengeId = await ctx.getSignedCookie(
                                challengeCookie.name,
                                ctx.context.secret,
                            );
                            if (!challengeId) return;

                            const otpIdentifier = `2fa-otp-${challengeId}`;
                            const reuseIdentifier = `${OTP_REUSE_PREFIX}${challengeId}`;
                            const activeOtp =
                                await ctx.context.internalAdapter.findVerificationValue(
                                    otpIdentifier,
                                );

                            // Success consumes the OTP; a missing OTP also
                            // means the challenge is exhausted or expired.
                            if (ctx.context.newSession || !activeOtp) {
                                await ctx.context.internalAdapter.deleteVerificationByIdentifier(
                                    reuseIdentifier,
                                );
                            } else {
                                const reusableOtp =
                                    await ctx.context.internalAdapter.findVerificationValue(
                                        reuseIdentifier,
                                    );
                                if (reusableOtp) {
                                    const state = readReusableOtpState(
                                        reusableOtp.value,
                                    );
                                    const { attempts } = splitStoredOtp(
                                        activeOtp.value,
                                    );
                                    state.attempts = Number(attempts) || 0;
                                    await ctx.context.internalAdapter.updateVerificationByIdentifier(
                                        reuseIdentifier,
                                        { value: JSON.stringify(state) },
                                    );
                                }
                            }
                        }),
                    },
                ],
            },
        },
    ],
    user: {
        additionalFields: {
            mustChangePassword: {
                type: "boolean",
                required: false,
                defaultValue: false,
                input: false,
            },
            isActive: {
                type: "boolean",
                required: false,
                defaultValue: true,
                input: false,
            },
            isBootstrapAdmin: {
                type: "boolean",
                required: false,
                defaultValue: false,
                input: false,
            },
            primaryRole: {
                type: "string",
                required: false,
                input: false,
            },
            teamDesignation: {
                type: "string",
                required: false,
                input: false,
            },
        },
    },
});

export default auth;
