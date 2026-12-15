import { NextRequest, NextResponse } from "next/server";
import { buildSystemPrompt } from "@/lib/chatbot/prompts/system-prompt";
import {
    LIMITS,
    readSession, newSession,
    checkChat, setBusy,
    validateBody,
    isInjection, secLog,
} from "@/lib/chatbot/security";

const Z_AI_BASE = process.env.Z_AI_BASE_URL ?? "https://api.z.ai/api/paas/v4";
const MODEL     = process.env.Z_AI_MODEL    ?? "glm-4.5-flash";
const CHAT_URL  = `${Z_AI_BASE}/chat/completions`;

// English-only fallback used only when the AI call itself fails (network/service error)
// or when injection is detected before the AI is called (language unknown at that point).
const SAFE_FALLBACK = {
    message: "I'm Ceasiun's AI assistant, here to help with our services and digital solutions. How can I help?",
    suggestions: [
        { label: "Explore Our Services",  message: "What services does Ceasiun offer?" },
        { label: "Start a Project",       message: "I have a project idea I'd like to discuss." },
    ],
    intent: "other" as const,
    needsHuman: false,
    lang: "en",
    script: "native",
};

export async function POST(req: NextRequest) {
    // ── Body size gate (before JSON parse) ───────────────────────────────────
    const cl = req.headers.get("content-length");
    if (cl && parseInt(cl, 10) > LIMITS.MAX_BODY_BYTES) {
        return NextResponse.json({ error: "Request too large" }, { status: 413 });
    }

    // ── Parse & validate ──────────────────────────────────────────────────────
    let rawBody: unknown;
    try { rawBody = await req.json(); } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
    const validated = validateBody(rawBody);
    if (!validated.ok) {
        return NextResponse.json({ error: validated.error }, { status: 400 });
    }
    const { message, history } = validated;

    // ── Session ───────────────────────────────────────────────────────────────
    let sessionId = readSession(req);
    let sessionCookie: string | null = null;
    if (!sessionId) {
        const s = newSession();
        sessionId = s.id;
        sessionCookie = s.cookie;
    }

    // ── Rate limit ────────────────────────────────────────────────────────────
    const rl = checkChat(sessionId);
    if (!rl.ok) {
        secLog("rate_limited", { sessionId: sessionId.slice(0, 8) });
        const res = NextResponse.json(
            { error: "Too many requests", retryAfter: rl.retryAfter ?? 5 },
            { status: 429, headers: { "Retry-After": String(rl.retryAfter ?? 5) } }
        );
        if (sessionCookie) res.headers.append("Set-Cookie", sessionCookie);
        return res;
    }

    // ── Prompt injection fast-screen ──────────────────────────────────────────
    // Language is unknown at this point, so we return the English fallback.
    if (isInjection(message)) {
        secLog("injection_attempt", { sessionId: sessionId.slice(0, 8), msgLen: message.length });
        const res = NextResponse.json(SAFE_FALLBACK);
        if (sessionCookie) res.headers.append("Set-Cookie", sessionCookie);
        return res;
    }

    const apiKey = process.env.Z_AI_API_KEY;
    if (!apiKey) {
        return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
    }

    // ── AI call with concurrent guard ─────────────────────────────────────────
    setBusy(sessionId, true);
    let raw = "";
    try {
        const response = await fetch(CHAT_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [
                    { role: "system", content: buildSystemPrompt() },
                    ...history,
                    { role: "user", content: message },
                ],
                temperature: 0.6,
                max_tokens: 2000,
            }),
        });

        if (!response.ok) {
            const err = await response.text();
            console.error(`Z.ai error ${response.status} model=${MODEL}`, err.slice(0, 200));
            return NextResponse.json({ error: "AI service error" }, { status: 502 });
        }

        const data = await response.json();
        raw = data.choices?.[0]?.message?.content ?? "";
    } finally {
        setBusy(sessionId, false);
    }

    // ── Parse AI JSON response ────────────────────────────────────────────────
    let parsed: {
        message: string;
        suggestions: unknown[];
        intent: string;
        needsHuman: boolean;
        outOfScope?: boolean;
        lang?: string;
        script?: string;
    };
    try {
        const m = raw.match(/\{[\s\S]*\}/);
        parsed = m ? JSON.parse(m[0]) : { message: raw, suggestions: [], intent: "other", needsHuman: false };
    } catch {
        parsed = { message: raw, suggestions: [], intent: "other", needsHuman: false };
    }

    // ── Normalize suggestions ─────────────────────────────────────────────────
    const rawSuggestions: unknown[] = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];
    const suggestions = rawSuggestions
        .map((s): { label: string; message: string } | null => {
            if (typeof s === "string" && s.trim()) return { label: s.trim(), message: s.trim() };
            if (typeof s === "object" && s !== null) {
                const o = s as Record<string, unknown>;
                if (typeof o.label === "string" && typeof o.message === "string") return { label: o.label, message: o.message };
                if (typeof o.label === "string") return { label: o.label, message: o.label };
            }
            return null;
        })
        .filter((s): s is { label: string; message: string } => s !== null)
        .slice(0, 5);

    const lang   = typeof parsed.lang   === "string" && parsed.lang   ? parsed.lang   : "en";
    const script = typeof parsed.script === "string" && parsed.script ? parsed.script : "native";

    // ── Out-of-scope guard ────────────────────────────────────────────────────
    // Use the AI's response (already in visitor's language) rather than hardcoded English.
    if (parsed.outOfScope) {
        secLog("out_of_scope", { sessionId: sessionId.slice(0, 8), lang });
        const msg = String(parsed.message || "").trim() || SAFE_FALLBACK.message;
        const res = NextResponse.json({
            message: msg,
            suggestions: suggestions.length > 0 ? suggestions : SAFE_FALLBACK.suggestions,
            intent: "other",
            needsHuman: false,
            lang,
            script,
        });
        if (sessionCookie) res.headers.append("Set-Cookie", sessionCookie);
        return res;
    }

    const res = NextResponse.json({
        message:    String(parsed.message || "").trim(),
        suggestions,
        intent:     String(parsed.intent || "other"),
        needsHuman: Boolean(parsed.needsHuman),
        lang,
        script,
    });
    if (sessionCookie) res.headers.append("Set-Cookie", sessionCookie);
    return res;
}
