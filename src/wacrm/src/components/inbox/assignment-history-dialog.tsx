"use client";

import { useEffect, useState } from "react";
import { History, Loader2 } from "lucide-react";
import { Button } from "@wacrm/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@wacrm/components/ui/dialog";

interface AssignmentEvent {
    previousAssigneeName: string | null;
    assignedAgentName: string | null;
    previousTeamName: string | null;
    assignedTeamName: string | null;
    actorName: string;
    changedAt: string;
}

export function AssignmentHistoryDialog({
    conversationId,
}: {
    conversationId: string;
}) {
    const [open, setOpen] = useState(false);
    const [events, setEvents] = useState<AssignmentEvent[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        setLoading(true);
        setError(null);
        fetch(`/crm/api/conversations/${conversationId}/assignment`, {
            signal: controller.signal,
        })
            .then(async (response) => {
                const body = await response.json();
                if (!response.ok)
                    throw new Error(
                        body?.error || "Could not load assignment history.",
                    );
                setEvents(body.events ?? []);
            })
            .catch((cause: unknown) => {
                if (cause instanceof Error && cause.name === "AbortError")
                    return;
                setError(
                    cause instanceof Error
                        ? cause.message
                        : "Could not load assignment history.",
                );
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [conversationId, open]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger
                render={
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-7 border-border px-2 text-xs text-muted-foreground"
                    />
                }
            >
                <History className="mr-1 h-3.5 w-3.5" />
                <span className="hidden sm:inline">Assignment history</span>
            </DialogTrigger>
            <DialogContent className="max-h-[min(80vh,38rem)] overflow-y-auto border-border bg-card sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Assignment history</DialogTitle>
                    <DialogDescription>
                        Recent team-member changes for this conversation.
                    </DialogDescription>
                </DialogHeader>
                {loading ? (
                    <div className="flex items-center justify-center py-8 text-muted-foreground">
                        <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                ) : error ? (
                    <p role="alert" className="py-4 text-sm text-red-400">
                        {error}
                    </p>
                ) : events.length === 0 ? (
                    <p className="py-4 text-sm text-muted-foreground">
                        No assignment changes have been recorded.
                    </p>
                ) : (
                    <ol className="space-y-3">
                        {events.map((event, index) => (
                            <li
                                key={`${event.changedAt}-${index}`}
                                className="rounded-lg border border-border p-3"
                            >
                                <p className="text-sm text-foreground">
                                    {event.previousTeamName ??
                                        event.previousAssigneeName ??
                                        "Unassigned"}{" "}
                                    →{" "}
                                    {event.assignedTeamName ??
                                        event.assignedAgentName ??
                                        "Unassigned"}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Changed by {event.actorName} ·{" "}
                                    {new Date(event.changedAt).toLocaleString()}
                                </p>
                            </li>
                        ))}
                    </ol>
                )}
            </DialogContent>
        </Dialog>
    );
}
