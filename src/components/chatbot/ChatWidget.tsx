"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { X, Send, RotateCcw, ArrowUpRight, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
    type ChatMessage,
    type ChatSuggestion,
    loadSession,
    saveSession,
    clearSession,
    newSession,
    uid,
} from "./ChatSession";

const WHATSAPP_NUMBER = "923140262087";

// Localized UI strings for the most common visitor languages.
// All other languages fall back to the English default.
const LANG_UI: Record<string, {
    error: string;
    waiting: (s: number) => string;
    preparingSummary: string;
    summaryError: string;
    tryAgain: string;
    tryAgainMsg: string;
}> = {
    ur: {
        error:            "Abhi connection mein masla aa raha hai. Thodi dair baad try karein ya WhatsApp pe humse milein.",
        waiting:          (s) => `${s} second intezar karein…`,
        preparingSummary: "Aapka khulasa tayar ho raha hai…",
        summaryError:     "Khulasa tayar nahi ho saka. Seedha WhatsApp pe hum se rabta karein.",
        tryAgain:         "Dobara koshish karein",
        tryAgainMsg:      "Please try again.",
    },
    hi: {
        error:            "Abhi connection mein samasya aa rahi hai. Thodi der baad try karein ya WhatsApp se sampark karein.",
        waiting:          (s) => `${s} second intezar karein…`,
        preparingSummary: "Aapka summary taiyar ho raha hai…",
        summaryError:     "Summary taiyar nahi ho payi. Seedha WhatsApp par sampark karein.",
        tryAgain:         "Phir koshish karein",
        tryAgainMsg:      "Please try again.",
    },
    bn: {
        error:            "এই মুহূর্তে সংযোগে সমস্যা হচ্ছে। একটু পরে আবার চেষ্টা করুন বা WhatsApp-এ যোগাযোগ করুন।",
        waiting:          (s) => `${s} সেকেন্ড অপেক্ষা করুন…`,
        preparingSummary: "আপনার সারসংক্ষেপ প্রস্তুত হচ্ছে…",
        summaryError:     "সারসংক্ষেপ প্রস্তুত করা যায়নি। সরাসরি WhatsApp-এ যোগাযোগ করুন।",
        tryAgain:         "আবার চেষ্টা করুন",
        tryAgainMsg:      "Please try again.",
    },
    ar: {
        error:            "يوجد مشكلة في الاتصال. يرجى المحاولة لاحقاً أو التواصل عبر واتساب.",
        waiting:          (s) => `انتظر ${s} ثوان…`,
        preparingSummary: "جاري تجهيز ملخص محادثتك…",
        summaryError:     "تعذّر إعداد الملخص. تواصل معنا مباشرة عبر واتساب.",
        tryAgain:         "أعد المحاولة",
        tryAgainMsg:      "Please try again.",
    },
    fa: {
        error:            "مشکلی در اتصال وجود دارد. لطفاً بعداً امتحان کنید یا از طریق واتس‌اپ تماس بگیرید.",
        waiting:          (s) => `${s} ثانیه صبر کنید…`,
        preparingSummary: "در حال آماده‌سازی خلاصه گفتگوی شما…",
        summaryError:     "خلاصه آماده نشد. مستقیماً از طریق واتس‌اپ با ما تماس بگیرید.",
        tryAgain:         "دوباره تلاش کنید",
        tryAgainMsg:      "Please try again.",
    },
    fr: {
        error:            "Problème de connexion. Réessayez ou contactez-nous sur WhatsApp.",
        waiting:          (s) => `Patientez ${s}s…`,
        preparingSummary: "Préparation de votre résumé…",
        summaryError:     "Impossible de préparer le résumé. Contactez-nous directement sur WhatsApp.",
        tryAgain:         "Réessayer",
        tryAgainMsg:      "Please try again.",
    },
    de: {
        error:            "Verbindungsfehler. Bitte erneut versuchen oder WhatsApp kontaktieren.",
        waiting:          (s) => `Bitte ${s}s warten…`,
        preparingSummary: "Zusammenfassung wird vorbereitet…",
        summaryError:     "Zusammenfassung konnte nicht erstellt werden. Kontaktieren Sie uns direkt auf WhatsApp.",
        tryAgain:         "Erneut versuchen",
        tryAgainMsg:      "Please try again.",
    },
    es: {
        error:            "Error de conexión. Intenta de nuevo o contáctanos por WhatsApp.",
        waiting:          (s) => `Espera ${s}s…`,
        preparingSummary: "Preparando tu resumen…",
        summaryError:     "No se pudo preparar el resumen. Contáctanos directamente por WhatsApp.",
        tryAgain:         "Intentar de nuevo",
        tryAgainMsg:      "Please try again.",
    },
    pt: {
        error:            "Erro de conexão. Tente novamente ou entre em contato pelo WhatsApp.",
        waiting:          (s) => `Aguarde ${s}s…`,
        preparingSummary: "Preparando seu resumo…",
        summaryError:     "Não foi possível preparar o resumo. Entre em contato diretamente pelo WhatsApp.",
        tryAgain:         "Tentar novamente",
        tryAgainMsg:      "Please try again.",
    },
    zh: {
        error:            "连接出现问题，请稍后重试或通过 WhatsApp 联系我们。",
        waiting:          (s) => `请等待 ${s} 秒…`,
        preparingSummary: "正在准备您的对话摘要…",
        summaryError:     "无法准备摘要，请直接通过 WhatsApp 联系我们。",
        tryAgain:         "重试",
        tryAgainMsg:      "Please try again.",
    },
    ja: {
        error:            "接続に問題があります。しばらくしてから再試行するか、WhatsApp でお問い合わせください。",
        waiting:          (s) => `${s}秒お待ちください…`,
        preparingSummary: "会話のサマリーを準備しています…",
        summaryError:     "サマリーを準備できませんでした。WhatsApp で直接お問い合わせください。",
        tryAgain:         "再試行",
        tryAgainMsg:      "Please try again.",
    },
    ko: {
        error:            "연결 오류가 발생했습니다. 잠시 후 다시 시도하거나 WhatsApp으로 문의해 주세요.",
        waiting:          (s) => `${s}초 기다려 주세요…`,
        preparingSummary: "대화 요약을 준비 중입니다…",
        summaryError:     "요약을 준비할 수 없습니다. WhatsApp으로 직접 문의해 주세요.",
        tryAgain:         "다시 시도",
        tryAgainMsg:      "Please try again.",
    },
    ru: {
        error:            "Проблема с подключением. Попробуйте ещё раз или свяжитесь через WhatsApp.",
        waiting:          (s) => `Подождите ${s} с…`,
        preparingSummary: "Подготовка резюме разговора…",
        summaryError:     "Не удалось подготовить резюме. Свяжитесь с нами напрямую через WhatsApp.",
        tryAgain:         "Попробовать снова",
        tryAgainMsg:      "Please try again.",
    },
    tr: {
        error:            "Bağlantı sorunu. Lütfen tekrar deneyin veya WhatsApp'tan iletişime geçin.",
        waiting:          (s) => `${s} saniye bekleyin…`,
        preparingSummary: "Konuşma özetiniz hazırlanıyor…",
        summaryError:     "Özet hazırlanamadı. Doğrudan WhatsApp üzerinden bizimle iletişime geçin.",
        tryAgain:         "Tekrar dene",
        tryAgainMsg:      "Please try again.",
    },
    it: {
        error:            "Problema di connessione. Riprova più tardi o contattaci su WhatsApp.",
        waiting:          (s) => `Aspetta ${s}s…`,
        preparingSummary: "Preparazione del riepilogo…",
        summaryError:     "Impossibile preparare il riepilogo. Contattaci direttamente su WhatsApp.",
        tryAgain:         "Riprova",
        tryAgainMsg:      "Please try again.",
    },
};

const EN_UI = {
    error:            "I'm having trouble connecting right now. Please try again or reach us on WhatsApp.",
    waiting:          (s: number) => `Please wait ${s}s…`,
    preparingSummary: "Preparing your summary…",
    summaryError:     "Could not prepare your summary. Please try refreshing or contact us directly on WhatsApp.",
    tryAgain:         "Try again",
    tryAgainMsg:      "Please try again.",
};

function uiFor(lang: string) {
    return LANG_UI[lang] ?? EN_UI;
}
const SUGGESTIONS_INITIAL: ChatSuggestion[] = [
    { label: "What services do you offer?", message: "What services does Ceasiun offer?" },
    { label: "How much does a website cost?", message: "How much does a website cost?" },
    { label: "How do I start a project?", message: "How do I start a project with Ceasiun?" },
];

const MD_PLUGINS = [remarkGfm];

// Safe Markdown renderer for assistant messages.
// raw HTML is disabled by default in react-markdown (never reaches the DOM).
function ChatMarkdown({ content }: { content: string }) {
    return (
        <div className="chat-md">
            <ReactMarkdown
                remarkPlugins={MD_PLUGINS}
                components={{
                    // Reject javascript:/data: URIs; open safe links in new tab
                    a({ href, children, ...rest }) {
                        const safe = typeof href === "string" && !/^(javascript|data):/i.test(href);
                        return safe
                            ? <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
                            : <span>{children}</span>;
                    },
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}

function botMsg(content: string, suggestions?: ChatSuggestion[], needsHuman?: boolean): ChatMessage {
    return { id: uid(), role: "assistant", content, suggestions, needsHuman, ts: Date.now() };
}

function userMsg(content: string): ChatMessage {
    return { id: uid(), role: "user", content, ts: Date.now() };
}

function whatsappUrl(summary: string) {
    const text = `Hi Ceasiun team,\n\nI was just speaking with your AI assistant. Here is a summary of my inquiry:\n\n${summary}\n\n— DO NOT EDIT ABOVE THIS LINE — This summary was generated by Ceasiun AI.\n\nI'd love to continue this conversation with someone from your team.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function ChatWidget() {
    const pathname = usePathname();
    const [mounted, setMounted] = React.useState(false);
    const [open, setOpen] = React.useState(false);
    const [messages, setMessages] = React.useState<ChatMessage[]>([]);
    const [input, setInput] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [cooldown, setCooldown] = React.useState(0);
    const [handoffState, setHandoffState] = React.useState<null | "generating" | "ready" | "error">(null);
    const [summaryText, setSummaryText] = React.useState<string | null>(null);
    const handoffMsgIdRef  = React.useRef<string | null>(null);
    const detectedLangRef  = React.useRef<string>("en");
    const bottomRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLTextAreaElement>(null);
    const launcherRef = React.useRef<HTMLButtonElement>(null);

    // Load persisted session on mount
    React.useEffect(() => {
        setMounted(true);
        const s = loadSession();
        if (s && s.messages.length > 0) {
            setMessages(s.messages);
        } else {
            setMessages([
                botMsg(
                    "Hi! I'm Ceasiun's AI assistant. I can answer questions about our services, pricing, and process. How can I help you today?",
                    SUGGESTIONS_INITIAL
                ),
            ]);
        }
    }, []);

    // Persist on change
    React.useEffect(() => {
        if (!mounted || messages.length === 0) return;
        const s = loadSession() ?? newSession();
        saveSession({ ...s, messages });
    }, [messages, mounted]);

    // Scroll to bottom on new messages
    React.useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    // Focus input when opened
    React.useEffect(() => {
        if (open) setTimeout(() => inputRef.current?.focus(), 150);
    }, [open]);

    // Cooldown countdown
    React.useEffect(() => {
        if (cooldown <= 0) return;
        const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
        return () => clearInterval(t);
    }, [cooldown]);

    // Escape to close
    React.useEffect(() => {
        if (!open) return;
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape") { setOpen(false); launcherRef.current?.focus(); }
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [open]);

    const lastMsg = messages[messages.length - 1];
    const showHuman = lastMsg?.needsHuman;

    // Auto-generate AI summary when human handoff is requested
    React.useEffect(() => {
        if (!showHuman || loading) return;
        if (handoffMsgIdRef.current === lastMsg?.id) return; // already generated for this message
        handoffMsgIdRef.current = lastMsg?.id ?? null;
        setHandoffState("generating");
        setSummaryText(null);

        fetch("/api/chat/summarize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                messages: messages.map((m) => ({ role: m.role, content: m.content })),
            }),
        })
            .then((r) => r.json())
            .then((data) => {
                if (data.summary) {
                    setSummaryText(data.summary);
                    setHandoffState("ready");
                } else {
                    setHandoffState("error");
                }
            })
            .catch(() => setHandoffState("error"));
    }, [showHuman, lastMsg?.id, loading]); // eslint-disable-line react-hooks/exhaustive-deps

    // Hide on CRM pages
    const isCrm = pathname?.startsWith("/crm");
    if (!mounted || isCrm) return null;

    async function send(text: string) {
        const trimmed = text.trim();
        if (!trimmed || loading) return;
        setInput("");

        const next = [...messages, userMsg(trimmed)];
        setMessages(next);
        setLoading(true);

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: trimmed,
                    messages: next.slice(-10).map((m) => ({ role: m.role, content: m.content })),
                }),
            });

            if (res.status === 429) {
                const data = await res.json().catch(() => ({})) as { retryAfter?: number };
                const wait = data.retryAfter ?? 5;
                setCooldown(wait);
                // Remove the user message we optimistically added, restore input
                setMessages(next.slice(0, -1));
                setInput(trimmed);
                return;
            }

            if (!res.ok) throw new Error("API error");
            const data = await res.json();
            // Track detected language for localized UI strings
            if (data.lang) detectedLangRef.current = data.lang;
            setMessages((prev) => [
                ...prev,
                botMsg(data.message || "Sorry, I couldn't generate a response.", data.suggestions, data.needsHuman),
            ]);
        } catch {
            const ui = uiFor(detectedLangRef.current);
            setMessages((prev) => [
                ...prev,
                botMsg(ui.error, [
                    { label: ui.tryAgain,       message: ui.tryAgainMsg },
                    { label: "WhatsApp",        message: "I would like to speak with your team on WhatsApp." },
                ], true),
            ]);
        } finally {
            setLoading(false);
        }
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send(input);
        }
    }

    function handleReset() {
        clearSession();
        setHandoffState(null);
        setSummaryText(null);
        handoffMsgIdRef.current = null;
        setMessages([
            botMsg(
                "Chat cleared. How can I help you?",
                SUGGESTIONS_INITIAL
            ),
        ]);
    }

    return (
        <>
            <div
                className="chat-widget-root"
                role="region"
                aria-label="Ceasiun AI chat"
            >
                {/* Panel */}
                <div
                    className={`chat-panel${open ? " chat-panel--open" : ""}`}
                    role="dialog"
                    aria-modal="false"
                    aria-label="Chat with Ceasiun AI"
                >
                    {/* Header */}
                    <div className="chat-header">
                        <div className="chat-header-left">
                            <span className="chat-avatar" aria-hidden="true">
                                <Sparkles size={14} />
                            </span>
                            <div>
                                <p className="chat-header-title">Ceasiun AI</p>
                                <p className="chat-header-status">
                                    <span className="chat-online-dot" aria-hidden="true" />
                                    Online
                                </p>
                            </div>
                        </div>
                        <div className="chat-header-actions">
                            <button
                                type="button"
                                onClick={handleReset}
                                aria-label="Clear chat history"
                                title="Clear chat"
                                className="chat-icon-btn"
                            >
                                <RotateCcw size={14} />
                            </button>
                            <button
                                type="button"
                                onClick={() => { setOpen(false); launcherRef.current?.focus(); }}
                                aria-label="Close chat"
                                className="chat-icon-btn"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="chat-messages" role="log" aria-live="polite" aria-label="Chat messages">
                        {messages.map((m) => (
                            <div key={m.id} className={`chat-bubble-row chat-bubble-row--${m.role}`}>
                                <div className={`chat-bubble chat-bubble--${m.role}`} dir="auto">
                                    {m.role === "assistant"
                                        ? <ChatMarkdown content={m.content} />
                                        : m.content
                                    }
                                </div>
                                {m.role === "assistant" && m.suggestions && m.suggestions.length > 0 && (
                                    <div className="chat-suggestions">
                                        {m.suggestions.map((s) => (
                                            <button
                                                key={s.label}
                                                type="button"
                                                className="chat-suggestion-pill"
                                                onClick={() => send(s.message)}
                                                disabled={loading}
                                            >
                                                {s.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}

                        {loading && (
                            <div className="chat-bubble-row chat-bubble-row--assistant">
                                <div className="chat-bubble chat-bubble--assistant chat-bubble--typing">
                                    <span /><span /><span />
                                </div>
                            </div>
                        )}

                        {showHuman && !loading && (
                            <div className="chat-human-cta">
                                {handoffState === "generating" && (
                                    <span className="chat-human-preparing">{uiFor(detectedLangRef.current).preparingSummary}</span>
                                )}
                                {handoffState === "ready" && summaryText && (
                                    <a
                                        href={whatsappUrl(summaryText)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="chat-human-btn"
                                    >
                                        Talk to our team
                                        <ArrowUpRight size={14} aria-hidden="true" />
                                    </a>
                                )}
                                {handoffState === "error" && (
                                    <span className="chat-human-error">
                                        {uiFor(detectedLangRef.current).summaryError}
                                    </span>
                                )}
                            </div>
                        )}

                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <form
                        className="chat-input-row"
                        onSubmit={(e) => { e.preventDefault(); send(input); }}
                    >
                        <textarea
                            ref={inputRef}
                            rows={1}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={cooldown > 0 ? uiFor(detectedLangRef.current).waiting(cooldown) : "Ask anything about our services…"}
                            className="chat-input"
                            aria-label="Message input"
                            disabled={loading || cooldown > 0}
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || loading || cooldown > 0}
                            aria-label="Send message"
                            className="chat-send-btn"
                        >
                            {cooldown > 0 ? <span className="chat-cooldown-count">{cooldown}</span> : <Send size={15} />}
                        </button>
                    </form>
                </div>

                {/* Launcher */}
                <button
                    ref={launcherRef}
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    aria-expanded={open}
                    aria-haspopup="dialog"
                    aria-label={open ? "Close chat" : "Chat with Ceasiun AI"}
                    className={`chat-launcher${open ? " chat-launcher--open" : ""}`}
                >
                    <span className="chat-launcher-inner" aria-hidden="true">
                        {open ? <X size={22} /> : <Sparkles size={22} />}
                    </span>
                </button>
            </div>
        </>
    );
}
