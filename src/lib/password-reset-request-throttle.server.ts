import "server-only";
import { prisma } from "@/lib/prisma";

const RESET_EMAIL_COOLDOWN_MS = 5 * 60 * 1000;

async function getThrottleKey(identity: string) {
    const secret = process.env.BETTER_AUTH_SECRET;
    if (!secret) throw new Error("Authentication secret is not configured.");

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
    );
    const digest = await crypto.subtle.sign(
        "HMAC",
        key,
        encoder.encode(identity),
    );
    const digestHex = Array.from(new Uint8Array(digest), (byte) =>
        byte.toString(16).padStart(2, "0"),
    ).join("");

    return `password-reset:${digestHex}`;
}

async function consumeThrottle(
    key: string,
    windowMs: number,
    maxRequests: number,
) {
    const now = BigInt(Date.now());
    const window = BigInt(windowMs);
    const maxCount = maxRequests + 1;

    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
        INSERT INTO "rateLimit" ("id", "key", "count", "lastRequest")
        VALUES (${crypto.randomUUID()}, ${key}, 1, ${now})
        ON CONFLICT ("key") DO UPDATE SET
            "count" = CASE
                WHEN "rateLimit"."lastRequest" + ${window} <= ${now} THEN 1
                ELSE LEAST("rateLimit"."count" + 1, ${maxCount})
            END,
            "lastRequest" = CASE
                WHEN "rateLimit"."lastRequest" + ${window} <= ${now} THEN ${now}
                ELSE "rateLimit"."lastRequest"
            END
        RETURNING "count"
    `;

    return (rows[0]?.count ?? maxCount) <= maxRequests;
}

/** Rate-limits reset requests across browsers by address and source IP. */
export async function reservePasswordResetRequest(email: string, ip: string) {
    const normalizedEmail = email.trim().toLowerCase();
    const ipKey = await getThrottleKey(`ip:${ip}`);
    const emailKey = await getThrottleKey(`email:${normalizedEmail}`);

    if (!(await consumeThrottle(ipKey, RESET_EMAIL_COOLDOWN_MS, 3)))
        return false;
    return consumeThrottle(emailKey, RESET_EMAIL_COOLDOWN_MS, 1);
}
