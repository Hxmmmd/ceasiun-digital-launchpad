import "server-only";
import { prisma } from "@/lib/prisma";
import { decrypt, encrypt } from "@wacrm/lib/whatsapp/encryption";

const REFRESH_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_REFRESH_PER_RUN = 10;
const REFRESH_CONCURRENCY = 4;

interface RefreshResponse {
    access_token?: unknown;
    expires_in?: unknown;
    error?: { code?: unknown };
}

export interface InstagramTokenRefreshResult {
    checked: number;
    refreshed: number;
    reauthRequired: number;
    skipped: number;
    failed: number;
}

function isRevokedTokenResponse(payload: RefreshResponse | null) {
    const code = payload?.error?.code;
    return code === 190 || code === "190";
}

async function refreshOne(
    connection: {
        id: string;
        accountId: string;
        encryptedAccessToken: string;
        grantedPermissions: string[];
    },
    now: Date,
    fetcher: typeof fetch,
): Promise<"refreshed" | "reauth_required" | "skipped" | "failed"> {
    if (!connection.grantedPermissions.includes("instagram_business_basic")) {
        return "failed";
    }
    try {
        const url = new URL("https://graph.instagram.com/refresh_access_token");
        url.searchParams.set("grant_type", "ig_refresh_token");
        url.searchParams.set("access_token", decrypt(connection.encryptedAccessToken));
        const response = await fetcher(url, {
            cache: "no-store",
            signal: AbortSignal.timeout(15_000),
        });
        const payload = (await response.json().catch(() => null)) as RefreshResponse | null;

        if (!response.ok) {
            if (isRevokedTokenResponse(payload)) {
                const updated = await prisma.wacrmChannelConnection.updateMany({
                    where: {
                        id: connection.id,
                        accountId: connection.accountId,
                        status: "connected",
                        encryptedAccessToken: connection.encryptedAccessToken,
                    },
                    data: { status: "reauth_required", lastHealthCheckAt: now },
                });
                return updated.count === 1 ? "reauth_required" : "skipped";
            }
            return "failed";
        }

        const accessToken = payload?.access_token;
        const expiresIn = Number(payload?.expires_in);
        if (
            typeof accessToken !== "string" ||
            accessToken.length === 0 ||
            !Number.isFinite(expiresIn) ||
            expiresIn <= 0
        ) {
            return "failed";
        }

        const updated = await prisma.wacrmChannelConnection.updateMany({
            where: {
                id: connection.id,
                accountId: connection.accountId,
                status: "connected",
                encryptedAccessToken: connection.encryptedAccessToken,
            },
            data: {
                encryptedAccessToken: encrypt(accessToken),
                tokenExpiresAt: new Date(now.getTime() + expiresIn * 1000),
                lastHealthCheckAt: now,
            },
        });
        return updated.count === 1 ? "refreshed" : "skipped";
    } catch (error) {
        console.error(
            "[instagram-token-refresh] Refresh failed.",
            error instanceof Error ? error.name : "unknown",
        );
        return "failed";
    }
}

/**
 * Proactively refresh near-expiry Instagram Login tokens. The cron selects
 * only unexpired tokens; Meta requires a valid token that is at least 24h old.
 */
export async function refreshInstagramAccessTokens(
    now = new Date(),
    fetcher: typeof fetch = fetch,
): Promise<InstagramTokenRefreshResult> {
    const candidates = await prisma.wacrmChannelConnection.findMany({
        where: {
            channel: "instagram",
            status: "connected",
            tokenExpiresAt: {
                gt: now,
                lte: new Date(now.getTime() + REFRESH_WINDOW_MS),
            },
        },
        orderBy: { tokenExpiresAt: "asc" },
        take: MAX_REFRESH_PER_RUN,
        select: {
            id: true,
            accountId: true,
            encryptedAccessToken: true,
            grantedPermissions: true,
        },
    });
    const result: InstagramTokenRefreshResult = {
        checked: candidates.length,
        refreshed: 0,
        reauthRequired: 0,
        skipped: 0,
        failed: 0,
    };

    for (let index = 0; index < candidates.length; index += REFRESH_CONCURRENCY) {
        const batch = candidates.slice(index, index + REFRESH_CONCURRENCY);
        const outcomes = await Promise.all(batch.map((connection) => refreshOne(connection, now, fetcher)));
        for (const outcome of outcomes) {
            if (outcome === "refreshed") result.refreshed += 1;
            else if (outcome === "reauth_required") result.reauthRequired += 1;
            else if (outcome === "skipped") result.skipped += 1;
            else result.failed += 1;
        }
    }

    return result;
}
