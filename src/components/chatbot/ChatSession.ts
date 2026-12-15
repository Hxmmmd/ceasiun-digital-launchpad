export interface ChatSuggestion {
    label: string;    // button text shown to visitor
    message: string;  // text submitted as a message when clicked
}

export interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
    suggestions?: ChatSuggestion[];
    needsHuman?: boolean;
    ts: number;
}

export interface ChatSession {
    messages: ChatMessage[];
    createdAt: number;
    lastActivity: number;
}

const KEY = "ceasiun_chat_session_v1";
const TTL_MS = 15 * 24 * 60 * 60 * 1000; // 15 days

export function loadSession(): ChatSession | null {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return null;
        const s: ChatSession = JSON.parse(raw);
        if (Date.now() - s.lastActivity > TTL_MS) {
            localStorage.removeItem(KEY);
            return null;
        }
        return s;
    } catch {
        return null;
    }
}

export function saveSession(session: ChatSession): void {
    try {
        localStorage.setItem(KEY, JSON.stringify({ ...session, lastActivity: Date.now() }));
    } catch {
        // storage quota exceeded — silently ignore
    }
}

export function clearSession(): void {
    localStorage.removeItem(KEY);
}

export function newSession(): ChatSession {
    return { messages: [], createdAt: Date.now(), lastActivity: Date.now() };
}

export function uid(): string {
    return Math.random().toString(36).slice(2, 10);
}
