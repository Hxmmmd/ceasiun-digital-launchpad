"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2, UsersRound, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@wacrm/components/ui/button";
import { Card, CardContent } from "@wacrm/components/ui/card";
import { Input } from "@wacrm/components/ui/input";
import { useAuth } from "@wacrm/hooks/use-auth";

interface MemberOption {
    user_id: string;
    full_name: string;
}

interface Team {
    id: string;
    name: string;
    members: Array<{ id: string; name: string }>;
}

export function ConversationTeamsManager({
    members,
}: {
    members: MemberOption[];
}) {
    const { canManageMembers } = useAuth();
    const [teams, setTeams] = useState<Team[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [name, setName] = useState("");
    const [selected, setSelected] = useState<string[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);

    const loadTeams = useCallback(async () => {
        try {
            const response = await fetch("/crm/api/conversation-teams", {
                cache: "no-store",
            });
            const body = await response.json();
            if (!response.ok)
                throw new Error(
                    body?.error || "Could not load conversation teams.",
                );
            setTeams(body.teams ?? []);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Could not load conversation teams.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadTeams();
    }, [loadTeams]);

    if (!canManageMembers) return null;

    function resetForm() {
        setEditingId(null);
        setName("");
        setSelected([]);
    }

    function toggleMember(userId: string) {
        setSelected((current) =>
            current.includes(userId)
                ? current.filter((id) => id !== userId)
                : [...current, userId],
        );
    }

    async function saveTeam(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setSaving(true);
        try {
            const response = await fetch(
                editingId
                    ? `/crm/api/conversation-teams/${editingId}`
                    : "/crm/api/conversation-teams",
                {
                    method: editingId ? "PATCH" : "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, member_ids: selected }),
                },
            );
            const body = await response.json().catch(() => ({}));
            if (!response.ok)
                throw new Error(body?.error || "Could not save the team.");
            toast.success(editingId ? "Team updated." : "Team created.");
            resetForm();
            await loadTeams();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Could not save the team.",
            );
        } finally {
            setSaving(false);
        }
    }

    async function deleteTeam(team: Team) {
        if (
            !window.confirm(
                `Delete ${team.name}? Conversations assigned to it must be reassigned first.`,
            )
        )
            return;
        try {
            const response = await fetch(
                `/crm/api/conversation-teams/${team.id}`,
                { method: "DELETE" },
            );
            const body = await response.json().catch(() => ({}));
            if (!response.ok)
                throw new Error(body?.error || "Could not delete the team.");
            toast.success("Team deleted.");
            if (editingId === team.id) resetForm();
            await loadTeams();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Could not delete the team.",
            );
        }
    }

    function beginEdit(team: Team) {
        setEditingId(team.id);
        setName(team.name);
        setSelected(team.members.map((member) => member.id));
    }

    return (
        <section className="space-y-4">
            <div>
                <h2 className="text-base font-semibold text-foreground">
                    Conversation teams
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Create workspace teams and choose which members can own
                    team-assigned conversations.
                </p>
            </div>
            {loading ? (
                <div className="flex justify-center py-6">
                    <Loader2 className="size-5 animate-spin text-primary" />
                </div>
            ) : (
                <div className="grid gap-4 xl:grid-cols-2">
                    <Card>
                        <CardContent className="p-4">
                            <form onSubmit={saveTeam} className="space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-medium text-foreground">
                                        {editingId
                                            ? "Edit team"
                                            : "Create team"}
                                    </h3>
                                    {editingId && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={resetForm}
                                        >
                                            <X className="mr-1 size-3.5" />
                                            Cancel
                                        </Button>
                                    )}
                                </div>
                                <Input
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    maxLength={80}
                                    required
                                    placeholder="Team name"
                                    aria-label="Team name"
                                />
                                <fieldset className="space-y-2">
                                    <legend className="text-xs font-medium text-muted-foreground">
                                        Team members
                                    </legend>
                                    <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-border p-2">
                                        {members.map((member) => (
                                            <label
                                                key={member.user_id}
                                                className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-muted"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selected.includes(
                                                        member.user_id,
                                                    )}
                                                    onChange={() =>
                                                        toggleMember(
                                                            member.user_id,
                                                        )
                                                    }
                                                />
                                                <span>
                                                    {member.full_name ||
                                                        "Unnamed member"}
                                                </span>
                                            </label>
                                        ))}
                                        {members.length === 0 && (
                                            <p className="px-2 py-2 text-xs text-muted-foreground">
                                                No workspace members are
                                                available.
                                            </p>
                                        )}
                                    </div>
                                </fieldset>
                                <Button
                                    type="submit"
                                    disabled={saving || !name.trim()}
                                >
                                    {saving ? (
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                    ) : editingId ? (
                                        <Save className="mr-2 size-4" />
                                    ) : (
                                        <Plus className="mr-2 size-4" />
                                    )}
                                    {editingId ? "Save team" : "Create team"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                    <div className="space-y-2">
                        {teams.map((team) => (
                            <Card key={team.id}>
                                <CardContent className="flex items-start gap-3 p-4">
                                    <UsersRound className="mt-0.5 size-4 shrink-0 text-primary" />
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-sm font-medium text-foreground">
                                            {team.name}
                                        </h3>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {team.members.length
                                                ? team.members
                                                      .map(
                                                          (member) =>
                                                              member.name,
                                                      )
                                                      .join(", ")
                                                : "No members"}
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => beginEdit(team)}
                                    >
                                        Edit
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        aria-label={`Delete ${team.name}`}
                                        onClick={() => void deleteTeam(team)}
                                    >
                                        <Trash2 className="size-4 text-red-400" />
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                        {teams.length === 0 && (
                            <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                                No conversation teams yet.
                            </p>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}
