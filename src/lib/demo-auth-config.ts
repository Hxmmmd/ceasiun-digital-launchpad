/**
 * Temporary local dashboard credentials. Replace this module when the real
 * identity and phone OTP provider is connected. The credentials are public by
 * design for local demonstrations and must never be used for real accounts.
 */
export const demoAuthConfig = {
    enabled:
        process.env.NODE_ENV !== "production" &&
        process.env.NEXT_PUBLIC_DEMO_AUTH_ENABLED !== "false",
    email: "demo@ceasiun.local",
    password: "CeasiunDemo!2026",
    phone: "+92 300 000 0000",
    otp: "246810",
    sessionCookie: "ceasiun_dashboard_session",
    challengeCookie: "ceasiun_dashboard_challenge",
    sessionDurationSeconds: 60 * 60 * 8,
} as const;
