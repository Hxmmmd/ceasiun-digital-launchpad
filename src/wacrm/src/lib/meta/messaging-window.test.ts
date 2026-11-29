import { describe, expect, it } from "vitest";
import { getSocialMessagingWindowExpiresAt, isSocialMessagingWindowOpen } from "./messaging-window";

const now = new Date("2026-11-22T12:00:00.000Z");

describe("isSocialMessagingWindowOpen", () => {
    it("allows the standard 24-hour window from the latest inbound message", () => {
        expect(isSocialMessagingWindowOpen(new Date(now.getTime() - 23 * 60 * 60 * 1000), null, now)).toBe(true);
        expect(isSocialMessagingWindowOpen(new Date(now.getTime() - 24 * 60 * 60 * 1000), null, now)).toBe(false);
    });

    it("allows verified ad-started conversations for seven days from the ad message", () => {
        const adStartedAt = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
        const lastInboundAt = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
        expect(isSocialMessagingWindowOpen(lastInboundAt, adStartedAt, now)).toBe(true);
    });

    it("returns the later supported expiry for the inbox timer", () => {
        const lastInboundAt = new Date(now.getTime() - 48 * 60 * 60 * 1000);
        const adStartedAt = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        expect(getSocialMessagingWindowExpiresAt(lastInboundAt, adStartedAt, now)).toEqual(
            new Date(adStartedAt.getTime() + 7 * 24 * 60 * 60 * 1000),
        );
    });

    it("does not extend the ad window when later messages arrive", () => {
        const lastInboundAt = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
        const adStartedAt = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        expect(isSocialMessagingWindowOpen(lastInboundAt, adStartedAt, now)).toBe(false);
        expect(isSocialMessagingWindowOpen(lastInboundAt, new Date(adStartedAt.getTime() + 1), now)).toBe(true);
    });

    it("rejects missing, future, and expired timestamps", () => {
        expect(isSocialMessagingWindowOpen(null, null, now)).toBe(false);
        expect(isSocialMessagingWindowOpen(new Date(now.getTime() + 1000), null, now)).toBe(false);
        expect(isSocialMessagingWindowOpen(null, new Date(now.getTime() + 1000), now)).toBe(false);
        expect(isSocialMessagingWindowOpen(null, new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), now)).toBe(false);
    });
});
