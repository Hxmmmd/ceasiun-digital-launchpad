const STANDARD_WINDOW_MS = 24 * 60 * 60 * 1000;
const AD_STARTED_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Meta's normal social messaging window is 24 hours. A verified Click-to-Messenger
 * or Click-to-Direct ad referral opens a fixed seven-day window from its first
 * inbound message; later messages do not extend that ad window.
 */
export function isSocialMessagingWindowOpen(
    lastInboundAt: Date | null | undefined,
    adMessagingWindowStartedAt: Date | null | undefined,
    now: Date,
): boolean {
    const expiresAt = getSocialMessagingWindowExpiresAt(
        lastInboundAt,
        adMessagingWindowStartedAt,
        now,
    );
    return Boolean(expiresAt && now.getTime() < expiresAt.getTime());
}

/** Return the latest policy-supported expiry so the inbox timer matches sends. */
export function getSocialMessagingWindowExpiresAt(
    lastInboundAt: Date | null | undefined,
    adMessagingWindowStartedAt: Date | null | undefined,
    now = new Date(),
): Date | null {
    const expiries: number[] = [];
    if (lastInboundAt && lastInboundAt.getTime() <= now.getTime()) {
        expiries.push(lastInboundAt.getTime() + STANDARD_WINDOW_MS);
    }
    if (adMessagingWindowStartedAt && adMessagingWindowStartedAt.getTime() <= now.getTime()) {
        expiries.push(adMessagingWindowStartedAt.getTime() + AD_STARTED_WINDOW_MS);
    }
    return expiries.length ? new Date(Math.max(...expiries)) : null;
}
