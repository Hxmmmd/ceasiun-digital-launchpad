import { NextRequest, NextResponse } from "next/server";
import { readSession, newSession, checkSummarize, LIMITS } from "@/lib/chatbot/security";

const Z_AI_BASE = process.env.Z_AI_BASE_URL ?? "https://api.z.ai/api/paas/v4";
const MODEL     = process.env.Z_AI_MODEL    ?? "glm-4.5-flash";
const CHAT_URL  = `${Z_AI_BASE}/chat/completions`;

export async function POST(req: NextRequest) {
    // ── Body size gate ────────────────────────────────────────────────────────
    const cl = req.headers.get("content-length");
    if (cl && parseInt(cl, 10) > LIMITS.MAX_BODY_BYTES) {
        return NextResponse.json({ error: "Request too large" }, { status: 413 });
    }

    let rawBody: unknown;
    try { rawBody = await req.json(); } catch {
        return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    if (typeof rawBody !== "object" || rawBody === null) {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }
    const body = rawBody as Record<string, unknown>;

    // ── Session & rate limit (3 summaries per session per 15 min) ────────────
    let sessionId = readSession(req);
    let sessionCookie: string | null = null;
    if (!sessionId) {
        const s = newSession();
        sessionId = s.id;
        sessionCookie = s.cookie;
    }

    const rl = checkSummarize(sessionId);
    if (!rl.ok) {
        const res = NextResponse.json(
            { error: "Too many requests", retryAfter: rl.retryAfter ?? 60 },
            { status: 429, headers: { "Retry-After": String(rl.retryAfter ?? 60) } }
        );
        if (sessionCookie) res.headers.append("Set-Cookie", sessionCookie);
        return res;
    }

    const messages: { role: string; content: string }[] = Array.isArray(body.messages)
        ? (body.messages as { role: string; content: string }[])
            .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
            .slice(0, 30) // cap transcript length
        : [];

    if (messages.length === 0) {
        return NextResponse.json({ error: "No messages" }, { status: 400 });
    }

    const apiKey = process.env.Z_AI_API_KEY;
    if (!apiKey) {
        return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
    }

    const transcript = messages
        .map((m) => `${m.role === "user" ? "Visitor" : "Assistant"}: ${m.content}`)
        .join("\n");

    const prompt = `You are a professional business analyst. Analyze this conversation between a website visitor and an AI assistant for Ceasiun, a digital agency.

Write a concise summary (70–150 words) as a single professional paragraph that captures:
- The visitor's main objective or business need
- Their business type (if mentioned)
- Services they are interested in
- Specific features or requirements they stated
- Their priorities and confirmed preferences
- Any budget or timeline they voluntarily shared

RULES:
- Write in third person (e.g. "The customer is looking for…")
- Do NOT reproduce individual messages or format as a transcript
- Do NOT include AI suggestions the visitor did not confirm as their own requirements
- If requirements changed, reflect only the LATEST confirmed version
- Write in English regardless of conversation language
- Output ONLY the summary paragraph — no headings, labels, or extra text

CONVERSATION:
${transcript}`;

    const response = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: MODEL,
            messages: [{ role: "user", content: prompt }],
            temperature: 0.3,
            max_tokens: 1000,
        }),
    });

    if (!response.ok) {
        const err = await response.text();
        console.error(`Z.ai summarize error ${response.status}`, err.slice(0, 200));
        return NextResponse.json({ error: "AI service error" }, { status: 502 });
    }

    const data = await response.json();
    const summary = (data.choices?.[0]?.message?.content ?? "").trim();

    if (!summary) {
        return NextResponse.json({ error: "Empty summary" }, { status: 502 });
    }

    const res = NextResponse.json({ summary });
    if (sessionCookie) res.headers.append("Set-Cookie", sessionCookie);
    return res;
}
