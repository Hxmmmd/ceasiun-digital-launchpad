"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { MessageCircle, RefreshCw, Search, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@wacrm/components/ui/button";
import { Input } from "@wacrm/components/ui/input";
import { cn } from "@wacrm/lib/utils";

type Channel = "instagram" | "messenger";
type CommentReply = {
  id: string;
  authorName: string | null;
  authorUsername: string | null;
  text: string;
  status: string;
  externalCreatedAt: string | null;
};
type SocialComment = {
  id: string;
  channel: Channel;
  mediaId: string;
  mediaUrl: string | null;
  mediaType: string | null;
  contactId: string | null;
  contactName: string | null;
  conversationId: string | null;
  authorName: string | null;
  authorUsername: string | null;
  text: string;
  status: string;
  isRead: boolean;
  assignedAgentId: string | null;
  assigneeName: string | null;
  canReply: boolean | null;
  privateReplyEligible: boolean;
  privateReplySentAt: string | null;
  externalCreatedAt: string | null;
  channelConnection: { displayName: string | null; status: string } | null;
  assignmentHistory: { id: string; previousAssigneeName: string; assignedToName: string; actorName: string; createdAt: string }[];
  replies: CommentReply[];
  actions: { id: string; action: string; status: string }[];
};
type SyncConnection = { id: string; channel: Channel; displayName: string | null };
type TeamMember = { id: string; name: string };
type SyncState = {
  id: string;
  status: "pending" | "processing" | "completed" | "failed";
  postsChecked: number;
  commentsImported: number;
  attempts: number;
  lastError: string | null;
  completedAt: string | null;
};

const CHANNELS = [
  { id: "all", label: "All channels" },
  { id: "instagram", label: "Instagram" },
  { id: "messenger", label: "Facebook" },
] as const;
const STATUSES = ["open", "resolved", "hidden", "deleted"] as const;

function safeMediaUrl(value: string | null) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export default function CommentsPage() {
  const [channel, setChannel] = useState<(typeof CHANNELS)[number]["id"]>("all");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("open");
  const [assigned, setAssigned] = useState<"all" | "unassigned" | "me">("all");
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [comments, setComments] = useState<SocialComment[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [syncConnections, setSyncConnections] = useState<SyncConnection[]>([]);
  const [canSync, setCanSync] = useState(false);
  const [syncConnectionId, setSyncConnectionId] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncState, setSyncState] = useState<SyncState | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  const reconcileAction = async (comment: SocialComment, resolution: "confirmed_sent" | "confirmed_not_sent") => {
    const action = comment.actions?.[0];
    if (!action || action.status !== "unknown") return;
    const description = resolution === "confirmed_sent"
      ? "Confirm that you checked Meta and verified this action was sent?"
      : "Confirm that you checked Meta and verified this action was not sent? This will allow a new attempt where the action is still eligible.";
    if (!window.confirm(description)) return;
    setBusyId(comment.id);
    try {
      const response = await fetch(`/crm/api/meta/comment-actions/${action.id}/reconcile`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolution }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? `Request failed (${response.status})`);
      toast.success("Action outcome recorded");
      await loadComments();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not record the action outcome");
    } finally {
      setBusyId(null);
    }
  };

  const loadComments = useCallback(async (nextOffset = 0) => {
    setLoading(true);
    const params = new URLSearchParams({ status, assigned, offset: String(nextOffset) });
    if (channel !== "all") params.set("channel", channel);
    if (appliedQuery) params.set("q", appliedQuery);
    try {
      const response = await fetch(`/crm/api/meta/comments?${params}`, { cache: "no-store" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? `Request failed (${response.status})`);
      const page = (payload.comments ?? []) as SocialComment[];
      const availableConnections = (payload.syncConnections ?? []) as SyncConnection[];
      setTeamMembers((payload.teamMembers ?? []) as TeamMember[]);
      setSyncConnections(availableConnections);
      setCanSync(Boolean(payload.canSync));
      setSyncConnectionId((current) => availableConnections.some((item) => item.id === current)
        ? current
        : availableConnections[0]?.id ?? "");
      setComments((previous) => nextOffset > 0 ? [...previous, ...page] : page);
      setOffset(nextOffset);
      setHasMore(Boolean(payload.hasMore));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load comments.");
    } finally {
      setLoading(false);
    }
  }, [channel, status, appliedQuery, assigned]);

  const syncStatus = syncState?.status ?? null;

  const importRecentComments = async () => {
    if (!syncConnectionId) return;
    setSyncing(true);
    try {
      const response = await fetch("/crm/api/meta/comments/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connection_id: syncConnectionId }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? `Import failed (${response.status})`);
      setSyncState(payload.sync ?? null);
      toast.success(payload.sync?.status === "completed"
        ? `Imported ${payload.sync.commentsImported} comments from ${payload.sync.postsChecked} posts.`
        : "Comment history import started. It will continue in the background.");
      await loadComments();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not import comment history.");
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => { void loadComments(); }, [loadComments]);

  useEffect(() => {
    if (!canSync || !syncConnectionId) {
      setSyncState(null);
      return;
    }
    let alive = true;
    const refresh = async () => {
      try {
        const response = await fetch(`/crm/api/meta/comments/sync?connection_id=${encodeURIComponent(syncConnectionId)}`, { cache: "no-store" });
        const payload = await response.json().catch(() => ({}));
        if (alive && response.ok) setSyncState(payload.sync ?? null);
      } catch {
        // The next poll retries; import state remains stored on the server.
      }
    };
    void refresh();
    const shouldPoll = syncStatus === null || syncStatus === "pending" || syncStatus === "processing";
    const timer = shouldPoll ? setInterval(() => void refresh(), 5_000) : null;
    return () => { alive = false; if (timer) clearInterval(timer); };
  }, [canSync, syncConnectionId, syncStatus]);

  const runAction = useCallback(async (comment: SocialComment, action: "reply" | "private_reply" | "hide" | "unhide" | "delete" | "resolve" | "disable_comments" | "enable_comments", text?: string) => {
    if (action === "delete" && !window.confirm("Delete this comment from Meta? This action cannot be undone.")) return;
    if (action === "disable_comments" && !window.confirm("Disable comments on this Instagram media? You can re-enable them later.")) return;
    setBusyId(comment.id);
    try {
      const response = await fetch(`/crm/api/meta/comments/${comment.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, client_action_id: crypto.randomUUID(), text }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? `Action failed (${response.status})`);
      if (response.status === 202 || payload.status === "processing" || payload.status === "pending") {
        toast.message("Meta is still confirming this action. It won’t be sent again automatically.");
      } else {
        toast.success(action === "private_reply" ? "Private reply sent." : action === "resolve" ? "Comment marked resolved." : "Comment updated.");
      }
      setDrafts((previous) => ({ ...previous, [comment.id]: "" }));
      await loadComments();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update this comment.");
    } finally {
      setBusyId(null);
    }
  }, [loadComments]);

  const assignComment = async (comment: SocialComment, assignedAgentId: string | null) => {
    setBusyId(comment.id);
    try {
      const response = await fetch(`/crm/api/meta/comments/${comment.id}/assignment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assigned_agent_id: assignedAgentId }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? `Assignment failed (${response.status})`);
      toast.success(assignedAgentId ? "Comment assigned." : "Comment unassigned.");
      await loadComments();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update comment assignment.");
    } finally {
      setBusyId(null);
    }
  };

  const setCommentRead = async (comment: SocialComment, isRead: boolean) => {
    setBusyId(comment.id);
    try {
      const response = await fetch(`/crm/api/meta/comments/${comment.id}/read`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_read: isRead }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? `Request failed (${response.status})`);
      await loadComments();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update comment read status.");
    } finally {
      setBusyId(null);
    }
  };

  const changeChannel = (value: (typeof CHANNELS)[number]["id"]) => {
    setChannel(value);
    setOffset(0);
  };

  const authorLabel = (comment: SocialComment | CommentReply) =>
    comment.authorName || (comment.authorUsername ? `@${comment.authorUsername}` : "Social user");

  return (
    <div className="flex h-full min-h-0 flex-col bg-background">
      <header className="border-b border-border px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              <h1 className="text-lg font-semibold text-foreground">Social comments</h1>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Review, reply to, and moderate comments received from connected accounts. Admins can resume a full comment history import; progress is saved between background runs.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {canSync && syncConnections.length > 0 && <>
              <select
                aria-label="Account to import comments from"
                value={syncConnectionId}
                onChange={(event) => { setSyncState(null); setSyncConnectionId(event.target.value); }}
                disabled={syncing}
                className="h-9 max-w-48 rounded-md border border-input bg-background px-2 text-xs text-foreground"
              >
                {syncConnections.map((item) => <option key={item.id} value={item.id}>
                  {(item.channel === "instagram" ? "Instagram" : "Facebook") + " · " + (item.displayName || item.channel)}
                </option>)}
              </select>
              <Button variant="secondary" size="sm" onClick={() => void importRecentComments()} disabled={syncing || !syncConnectionId || syncState?.status === "processing"}>
                <RefreshCw className={cn("mr-2 h-4 w-4", (syncing || syncState?.status === "processing") && "animate-spin")} />
                {syncState?.status === "pending" ? "Resume import" : syncState?.status === "failed" ? "Retry import" : syncState?.status === "completed" ? "Import again" : "Import history"}
              </Button>
            </>}
            <Button variant="outline" size="sm" onClick={() => void loadComments()} disabled={loading}>
              <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />Refresh
            </Button>
          </div>
          {canSync && syncState && <p className="mt-2 w-full text-right text-xs text-muted-foreground">
            {syncState.status === "failed" ? (syncState.lastError ?? "Import paused after an error.") : `${syncState.status === "completed" ? "Completed" : syncState.status === "processing" ? "Importing" : "Queued"}: ${syncState.commentsImported.toLocaleString()} comments across ${syncState.postsChecked.toLocaleString()} posts`}
          </p>}
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          {CHANNELS.map((item) => (
            <button key={item.id} type="button" onClick={() => changeChannel(item.id)}
              className={cn("rounded-full border px-3 py-1.5 text-xs", channel === item.id ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted")}>
              {item.label}
            </button>
          ))}
          <label className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value as (typeof STATUSES)[number])}
              className="rounded-md border border-border bg-card px-2 py-1.5 text-xs text-foreground">
              {STATUSES.map((value) => <option key={value} value={value} className="capitalize">{value}</option>)}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            Assignee
            <select value={assigned} onChange={(event) => { setAssigned(event.target.value as typeof assigned); setOffset(0); }}
              className="rounded-md border border-border bg-card px-2 py-1.5 text-xs text-foreground">
              <option value="all">Everyone</option>
              <option value="unassigned">Unassigned</option>
              <option value="me">Assigned to me</option>
            </select>
          </label>
        </div>

        <form onSubmit={(event) => { event.preventDefault(); setAppliedQuery(query.trim()); }} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search comment or commenter" className="border-border bg-card pl-9" />
          </div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>

        {loading && comments.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">Loading comments…</div>
        ) : comments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <MessageCircle className="mx-auto h-8 w-8 text-muted-foreground/60" />
            <p className="mt-3 text-sm font-medium text-foreground">No comments in this view</p>
            <p className="mt-1 text-xs text-muted-foreground">New eligible comments arrive through the connected account webhooks.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {comments.map((comment) => {
              const pending = comment.actions?.[0]?.status === "processing" || comment.actions?.[0]?.status === "pending";
              const outcomeUnknown = comment.actions?.[0]?.status === "unknown";
              const busy = busyId === comment.id || pending;
              return (
                <article key={comment.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{authorLabel(comment)}</span>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] capitalize text-muted-foreground">{comment.channel}</span>
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] capitalize text-muted-foreground">{comment.status}</span>
                        <Button size="sm" variant="ghost" disabled={busy} onClick={() => void setCommentRead(comment, !comment.isRead)}>
                          {comment.isRead ? "Mark unread" : "Mark read"}
                        </Button>
                        {comment.channelConnection?.displayName && <span className="text-[10px] text-muted-foreground">via {comment.channelConnection.displayName}</span>}
                      </div>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm text-foreground">{comment.text || "(Comment text is unavailable)"}</p>
                      <p className="mt-2 text-[11px] text-muted-foreground">
                        {comment.externalCreatedAt ? new Date(comment.externalCreatedAt).toLocaleString() : "Time unavailable"}
                        {comment.mediaType ? ` · ${comment.mediaType}` : ""} · Post {comment.mediaId}
                      </p>
                      {comment.contactName && <p className="mt-1 text-xs text-muted-foreground">CRM contact: {comment.contactName}</p>}
                      <label className="mt-2 flex w-fit items-center gap-2 text-xs text-muted-foreground">
                        Assigned to
                        <select aria-label={`Assign comment by ${authorLabel(comment)}`} value={comment.assignedAgentId ?? ""}
                          onChange={(event) => void assignComment(comment, event.target.value || null)} disabled={busy || comment.status === "resolved" || comment.status === "deleted"}
                          className="rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground">
                          <option value="">Unassigned</option>
                          {teamMembers.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                        </select>
                      </label>
                      {comment.assignmentHistory.length > 0 && <p className="mt-1 text-[10px] text-muted-foreground">
                        Last assignment: {comment.assignmentHistory[0].previousAssigneeName} → {comment.assignmentHistory[0].assignedToName} by {comment.assignmentHistory[0].actorName} · {new Date(comment.assignmentHistory[0].createdAt).toLocaleString()}
                      </p>}
                      {comment.conversationId && <Link href={`/crm/inbox?c=${comment.conversationId}`} className="mt-1 inline-block text-xs text-primary hover:underline">Open related conversation</Link>}
                      {safeMediaUrl(comment.mediaUrl) && <a href={safeMediaUrl(comment.mediaUrl) ?? undefined} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs text-primary hover:underline">Open original media</a>}
                    </div>
                    {pending && <span className="rounded bg-amber-500/10 px-2 py-1 text-[10px] text-amber-500">Action pending</span>}
                    {outcomeUnknown && <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-amber-500/10 px-2 py-1 text-[10px] text-amber-500">Outcome unknown — verify it in Meta</span>
                      {canSync && <>
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => void reconcileAction(comment, "confirmed_sent")}>Confirmed sent</Button>
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => void reconcileAction(comment, "confirmed_not_sent")}>Confirmed not sent</Button>
                      </>}
                    </div>}
                  </div>

                  {comment.replies.length > 0 && (
                    <div className="mt-4 space-y-2 border-l-2 border-border pl-3">
                      {comment.replies.map((reply) => (
                        <div key={reply.id} className="rounded-lg bg-muted/60 p-3">
                          <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                            {authorLabel(reply)}
                            {reply.externalCreatedAt && <span className="font-normal text-muted-foreground">{new Date(reply.externalCreatedAt).toLocaleString()}</span>}
                          </div>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">{reply.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
                    {comment.status !== "deleted" && comment.status !== "resolved" && (
                      <>
                        {comment.status !== "hidden" && <Button size="sm" variant="outline" disabled={busy || outcomeUnknown} onClick={() => void runAction(comment, "hide")}>Hide</Button>}
                        {comment.status === "hidden" && <Button size="sm" variant="outline" disabled={busy || outcomeUnknown} onClick={() => void runAction(comment, "unhide")}>Unhide</Button>}
                        {canSync && comment.channel === "instagram" && !/live/i.test(comment.mediaType ?? "") && <>
                          <Button size="sm" variant="outline" disabled={busy || outcomeUnknown} onClick={() => void runAction(comment, "disable_comments")}>Disable media comments</Button>
                          <Button size="sm" variant="outline" disabled={busy || outcomeUnknown} onClick={() => void runAction(comment, "enable_comments")}>Enable media comments</Button>
                        </>}
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => void runAction(comment, "resolve")}>Resolve</Button>
                        <Button size="sm" variant="outline" disabled={busy || outcomeUnknown} onClick={() => void runAction(comment, "delete")} title="Permanently remove this comment from Meta">
                          <Trash2 className="mr-1 h-3.5 w-3.5" />Delete
                        </Button>
                      </>
                    )}
                  </div>

                  {comment.status !== "deleted" && comment.status !== "resolved" && (
                    <>
                    <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); const text = drafts[comment.id]?.trim(); if (text) void runAction(comment, "reply", text); }}>
                      <Input value={drafts[comment.id] ?? ""} onChange={(event) => setDrafts((previous) => ({ ...previous, [comment.id]: event.target.value }))}
                        placeholder={comment.canReply === false ? "Meta marked this comment as not replyable" : "Write a public reply"}
                        disabled={busy || outcomeUnknown || comment.canReply === false} maxLength={2000} className="border-border bg-background" />
                      <Button type="submit" size="icon" disabled={busy || outcomeUnknown || comment.canReply === false || !drafts[comment.id]?.trim()} aria-label="Send public reply"><Send className="h-4 w-4" /></Button>
                      {comment.privateReplyEligible && <Button type="button" size="sm" variant="secondary" disabled={busy || outcomeUnknown || !drafts[comment.id]?.trim()} onClick={() => { const text = drafts[comment.id]?.trim(); if (text) void runAction(comment, "private_reply", text); }}>Private reply</Button>}
                    </form>
                    {comment.privateReplyEligible && <p className="mt-1 text-[11px] text-muted-foreground">One private reply per eligible comment. Instagram replies expire after 7 days; Messenger eligibility is enforced by Meta when sending.</p>}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {hasMore && <div className="flex justify-center"><Button variant="outline" disabled={loading} onClick={() => void loadComments(offset + 50)}>Load more</Button></div>}
      </main>
    </div>
  );
}
