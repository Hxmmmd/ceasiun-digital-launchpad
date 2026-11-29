"use client";

import { useState, useEffect, useCallback } from "react";
import { Sparkles, Hand, Undo2, Loader2, AlertTriangle } from "lucide-react";
import { cn } from "@wacrm/lib/utils";
import { toast } from "sonner";
import { getEnglish } from "@wacrm/lib/i18n/translate";
import { useAuth } from "@wacrm/hooks/use-auth";
import { fetchAiAccountStatus } from "@wacrm/lib/ai/account-status-cache";

interface AiThreadBannerProps {
  conversationId: string;
  channel?: string;
  /** `conversations.ai_autoreply_disabled` — bot paused on this thread. */
  disabled: boolean;
  /** `conversations.ai_handoff_summary` — note the bot left on handoff. */
  handoffSummary?: string | null;
  metaThreadControlStatus?: "owned" | "not_owned" | "idle" | "unknown" | null;
  /** Current assignee; when a human owns the thread the bot won't run,
   *  so the "AI active" banner is suppressed. */
  assignedAgentId?: string | null;
  /** The acting agent — "Take over" assigns the thread to them. */
  currentUserId?: string | null;
  /** Called after a successful toggle so the parent can patch its local
   *  conversation state (the realtime UPDATE also arrives, but this keeps
   *  the banner instant). */
  onChange?: (patch: {
    ai_autoreply_disabled: boolean;
    assigned_agent_id?: string | null;
  }) => void;
}

/**
 * Inbox banner that surfaces + controls the AI auto-reply bot per
 * conversation:
 *   - bot active here → "AI is replying automatically" + [Take over]
 *   - bot paused here → the handoff note (if any) + [Resume AI]
 * The conversation-level pause control remains available even when AI
 * auto-reply is disabled, because deterministic automations and flows
 * also use the same takeover flag.
 */
export function AiThreadBanner({
  conversationId,
  channel,
  disabled,
  handoffSummary,
  metaThreadControlStatus,
  currentUserId,
  onChange,
}: AiThreadBannerProps) {
  const t = getEnglish("Inbox.aiBanner");
  const { accountId } = useAuth();
  const [autoReplyOn, setAutoReplyOn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [routingPollUnsupported, setRoutingPollUnsupported] = useState(false);
  // Optimistic local mirror of the pause flag so the banner flips
  // instantly on click; re-seeds whenever the thread (or its server
  // state via realtime) changes.
  const [paused, setPaused] = useState(disabled);
  useEffect(() => setPaused(disabled), [conversationId, disabled]);

  useEffect(() => { setRoutingPollUnsupported(false); }, [conversationId, channel]);

  useEffect(() => {
    if (channel !== "messenger" || !conversationId || routingPollUnsupported) return;
    let alive = true;
    const refreshOwnership = async () => {
      try {
        const response = await fetch(`/crm/api/meta/conversations/${conversationId}/ownership`, { method: "POST", cache: "no-store" });
        const result = await response.json().catch(() => ({}));
        if (!alive) return;
        if (result.supported === false || response.status === 403 || response.status === 409) {
          setRoutingPollUnsupported(true);
        }
      } catch {
        // Keep the last confirmed owner state; the next poll will retry.
      }
    };
    void refreshOwnership();
    const timer = setInterval(() => void refreshOwnership(), 30_000);
    return () => { alive = false; clearInterval(timer); };
  }, [channel, conversationId, routingPollUnsupported]);

  useEffect(() => {
    if (!accountId) return;
    let alive = true;
    fetchAiAccountStatus(accountId).then((s) => alive && setAutoReplyOn(s.autoReplyOn));
    return () => {
      alive = false;
    };
  }, [accountId]);

  const toggle = useCallback(
    async (paused: boolean) => {
      setBusy(true);
      try {
        const res = await fetch(`/crm/api/ai/autoreply/${conversationId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // "Take over" also assigns the thread to the acting agent.
          body: JSON.stringify({ paused, assign_to_me: paused }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          toast.error(j?.error ?? t("updateError"));
          return;
        }
        setPaused(paused);
        onChange?.({
          ai_autoreply_disabled: paused,
          // Take over assigns to the acting agent; resume releases only
          // the caller's own assignment. The realtime UPDATE reconciles
          // the exact value either way.
          ...(paused
            ? currentUserId
              ? { assigned_agent_id: currentUserId }
              : {}
            : { assigned_agent_id: null }),
        });
        toast.success(paused ? t("tookOver") : t("resumed"));
      } catch {
        toast.error(t("networkError"));
      } finally {
        setBusy(false);
      }
    },
    [conversationId, currentUserId, onChange, t],
  );

  // Wait for account AI settings before choosing the status label.
  const metaDoesNotOwnThread = metaThreadControlStatus != null && metaThreadControlStatus !== "owned";
  const metaWarning = metaDoesNotOwnThread ? (
    <Banner tone="muted">
      <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 text-amber-500" />
      <p className="min-w-0 flex-1 text-muted-foreground">{t("metaNotOwner")}</p>
    </Banner>
  ) : null;
  if (autoReplyOn === null) return metaWarning;

  // Paused here (a human took over, or the model handed off).
  if (paused) {
    return (
      <>
      {metaWarning}
      <Banner tone="muted">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground">{t("pausedTitle")}</p>
          {handoffSummary && (
            <p className="truncate text-muted-foreground" title={handoffSummary}>
              {handoffSummary}
            </p>
          )}
        </div>
        <BannerButton onClick={() => toggle(false)} busy={busy} icon={Undo2}>
          {t("resume")}
        </BannerButton>
      </Banner>
      </>
    );
  }

  // Active on this thread. This control also pauses deterministic
  // automation and flow sends, even if AI auto-reply is not configured.
  return (
    <>
    {metaWarning}
    <Banner tone="primary">
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <Sparkles className="h-3.5 w-3.5 flex-shrink-0 text-primary" />
        <span className="truncate font-medium text-foreground">
          {autoReplyOn ? t("activeText") : t("automationActiveText")}
        </span>
      </div>
      <BannerButton onClick={() => toggle(true)} busy={busy} icon={Hand}>
        {t("takeOver")}
      </BannerButton>
    </Banner>
    </>
  );
}

function Banner({
  tone,
  children,
}: {
  tone: "primary" | "muted";
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-b px-3 py-2 text-xs sm:px-4",
        tone === "primary"
          ? "border-primary/20 bg-primary/5"
          : "border-border bg-muted/40",
      )}
    >
      {children}
    </div>
  );
}

function BannerButton({
  onClick,
  busy,
  icon: Icon,
  children,
}: {
  onClick: () => void;
  busy: boolean;
  icon: typeof Hand;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="inline-flex flex-shrink-0 items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-60"
    >
      {busy ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : (
        <Icon className="h-3 w-3" />
      )}
      {children}
    </button>
  );
}
