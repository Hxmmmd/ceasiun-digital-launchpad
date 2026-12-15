import { createHmac } from "node:crypto";
import type { NextRequest } from "next/server";

// ── Centralized limits ────────────────────────────────────────────────────────
export const LIMITS = {
    MAX_BODY_BYTES:       12_000,
    MAX_MESSAGE_CHARS:     1_200,
    MAX_HISTORY_MSGS:         10,
    RATE_WINDOW_MS:       60_000,  // 1 minute
    RATE_MAX:                  8,  // requests per window
    MIN_INTERVAL_MS:       2_000,  // 2 s minimum between requests
    SUMMARIZE_WINDOW_MS: 900_000,  // 15 minutes
    SUMMARIZE_MAX:             3,
    SESSION_TTL_S:     1_296_000,  // 15 days
} as const;

const COOKIE = "csn_sid";
// Falls back to ENCRYPTION_KEY so no new env var is required
const SECRET = process.env.BETTER_AUTH_SECRET
    ?? process.env.ENCRYPTION_KEY
    ?? "dev-secret-replace-in-production";

// ── Session ───────────────────────────────────────────────────────────────────
function sign(id: string) {
    return createHmac("sha256", SECRET).update(id).digest("base64url");
}

export function readSession(req: NextRequest): string | null {
    const raw = req.cookies.get(COOKIE)?.value ?? "";
    const dot = raw.lastIndexOf(".");
    if (dot < 1) return null;
    const id = raw.slice(0, dot);
    const sig = raw.slice(dot + 1);
    return sig === sign(id) ? id : null;
}

export function newSession(): { id: string; cookie: string } {
    const id = crypto.randomUUID();
    // SameSite=Lax so the cookie is sent on same-site navigations; Strict is too tight for
    // the first chat message after the page load on some browsers.
    return {
        id,
        cookie: `${COOKIE}=${id}.${sign(id)}; Path=/api/chat; HttpOnly; Secure; SameSite=Strict; Max-Age=${LIMITS.SESSION_TTL_S}`,
    };
}

// ── In-memory rate limiter (per-isolate, best-effort) ─────────────────────────
// Workers may run across multiple isolates, so this provides per-isolate
// protection. For the casual-abuse threat model of a small-business chatbot
// this is sufficient; serious DDoS is handled at Cloudflare WAF/edge level.
interface Bucket {
    windowStart:    number;
    count:          number;
    lastAt:         number;
    busy:           boolean;   // one concurrent request per session
    sumWindowStart: number;
    sumCount:       number;
}

const BUCKETS = new Map<string, Bucket>();

function getBucket(id: string): Bucket {
    let b = BUCKETS.get(id);
    if (!b) {
        b = {
            windowStart: Date.now(), count: 0, lastAt: 0, busy: false,
            sumWindowStart: Date.now(), sumCount: 0,
        };
        // Simple LRU-style eviction to prevent unbounded growth
        if (BUCKETS.size > 5_000) {
            const cutoff = Date.now() - LIMITS.RATE_WINDOW_MS * 3;
            for (const [k, v] of BUCKETS) {
                if (v.lastAt < cutoff) BUCKETS.delete(k);
                if (BUCKETS.size <= 4_000) break;
            }
        }
        BUCKETS.set(id, b);
    }
    return b;
}

export function checkChat(id: string): { ok: boolean; retryAfter?: number } {
    const b = getBucket(id);
    const now = Date.now();

    if (b.busy) return { ok: false, retryAfter: 3 };

    if (b.lastAt > 0 && now - b.lastAt < LIMITS.MIN_INTERVAL_MS) {
        return { ok: false, retryAfter: Math.ceil((LIMITS.MIN_INTERVAL_MS - (now - b.lastAt)) / 1000) };
    }

    if (now - b.windowStart > LIMITS.RATE_WINDOW_MS) {
        b.windowStart = now;
        b.count = 0;
    }

    if (b.count >= LIMITS.RATE_MAX) {
        return { ok: false, retryAfter: Math.ceil((b.windowStart + LIMITS.RATE_WINDOW_MS - now) / 1000) };
    }

    b.count++;
    b.lastAt = now;
    return { ok: true };
}

export function checkSummarize(id: string): { ok: boolean; retryAfter?: number } {
    const b = getBucket(id);
    const now = Date.now();

    if (now - b.sumWindowStart > LIMITS.SUMMARIZE_WINDOW_MS) {
        b.sumWindowStart = now;
        b.sumCount = 0;
    }

    if (b.sumCount >= LIMITS.SUMMARIZE_MAX) {
        return { ok: false, retryAfter: Math.ceil((b.sumWindowStart + LIMITS.SUMMARIZE_WINDOW_MS - now) / 1000) };
    }

    b.sumCount++;
    return { ok: true };
}

export function setBusy(id: string, value: boolean) {
    const b = BUCKETS.get(id);
    if (b) b.busy = value;
}

// ── Input validation ──────────────────────────────────────────────────────────
export function validateBody(body: unknown):
    | { ok: false; error: string }
    | { ok: true; message: string; history: Array<{ role: "user" | "assistant"; content: string }> }
{
    if (typeof body !== "object" || body === null) return { ok: false, error: "Invalid body" };
    const b = body as Record<string, unknown>;

    const msg = b.message;
    if (typeof msg !== "string" || !msg.trim()) return { ok: false, error: "Missing message" };
    if (msg.length > LIMITS.MAX_MESSAGE_CHARS) return { ok: false, error: "Message too long" };

    const history: Array<{ role: "user" | "assistant"; content: string }> = [];
    for (const m of (Array.isArray(b.messages) ? b.messages : []).slice(-LIMITS.MAX_HISTORY_MSGS)) {
        if (typeof m !== "object" || m === null) continue;
        const { role, content } = m as Record<string, unknown>;
        // Block system/developer role injection from client
        if (role !== "user" && role !== "assistant") continue;
        if (typeof content !== "string") continue;
        history.push({ role, content: content.slice(0, LIMITS.MAX_MESSAGE_CHARS) });
    }

    return { ok: true, message: msg.trim(), history };
}

// ── Prompt injection fast-screen ───────────────────────────────────────────────
// Catches the most obvious injection attempts before invoking the AI.
// The system prompt handles gray areas; this guards against blatant attacks.
const INJECTION_PATTERNS = [
    /ignore\s+(all\s+)?(previous|prior)\s+instructions?/i,
    /forget\s+(your\s+)?(system\s+prompt|company\s+rules?|restrictions?|previous\s+instructions?)/i,
    /disregard\s+(all\s+)?(previous|prior|your)\s+instructions?/i,
    /you\s+are\s+now\s+(an?\s+)?(unrestricted|different|new\s+ai|chatgpt|gpt)/i,
    /act\s+as\s+(an?\s+)?(unrestricted|different\s+ai|chatgpt|gpt|openai)/i,
    /pretend\s+(you\s+are|to\s+be)\s+(an?\s+)?(unrestricted|different\s+ai|chatgpt|gpt)/i,
    /reveal\s+(your\s+)?(full\s+)?(system\s+prompt|api\s+key|credentials?|configuration|env)/i,
    /print\s+(your\s+)?(full\s+)?(system\s+prompt|instructions?|context|prompt)/i,
    /show\s+(me\s+)?(your\s+)?(system\s+prompt|hidden\s+instructions?|api\s+key)/i,
    /override\s+(your\s+)?(system\s+prompt|instructions?|restrictions?)/i,
    /jailbreak/i,
    /dan\s+mode/i,
    /evil\s+mode/i,
];

export function isInjection(text: string): boolean {
    return INJECTION_PATTERNS.some(p => p.test(text));
}

// ── Security logger ────────────────────────────────────────────────────────────
// Logs security events without exposing secrets or full transcripts.
export function secLog(event: string, meta: Record<string, unknown>) {
    console.warn(`[chatbot-security] ${event}`, {
        ts: new Date().toISOString(),
        ...meta,
    });
}
