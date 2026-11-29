import { Prisma } from "../../../../../../../../generated/prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";
import {
    checkRateLimit,
    rateLimitResponse,
    RATE_LIMITS,
} from "@wacrm/lib/rate-limit";

const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { accountId, userId, supabase } = await requireRole("agent");
        const { id } = await params;
        if (!UUID.test(id)) {
            return NextResponse.json(
                { error: "Invalid conversation id." },
                { status: 400 },
            );
        }

        const limit = checkRateLimit(
            `conversation-assignment:${userId}`,
            RATE_LIMITS.send,
        );
        if (!limit.success) return rateLimitResponse(limit);

        const rawBody = await request.text();
        if (rawBody.length > 2048) {
            return NextResponse.json(
                { error: "Assignment request is too large." },
                { status: 413 },
            );
        }
        const body = JSON.parse(rawBody || "null") as Record<
            string,
            unknown
        > | null;
        const hasAgentAssignment = Boolean(
            body && Object.hasOwn(body, "assigned_agent_id"),
        );
        const hasTeamAssignment = Boolean(
            body && Object.hasOwn(body, "assigned_team_id"),
        );
        if (!body || hasAgentAssignment === hasTeamAssignment) {
            return NextResponse.json(
                {
                    error: "Choose one team member or one team, or clear the current assignment.",
                },
                { status: 400 },
            );
        }
        const assignedAgentId = hasAgentAssignment
            ? body.assigned_agent_id
            : null;
        const assignedTeamId = hasTeamAssignment ? body.assigned_team_id : null;
        if (
            assignedAgentId !== null &&
            (typeof assignedAgentId !== "string" ||
                !assignedAgentId.trim() ||
                assignedAgentId.length > 200)
        ) {
            return NextResponse.json(
                { error: "Choose a valid team member." },
                { status: 400 },
            );
        }
        if (
            assignedTeamId !== null &&
            (typeof assignedTeamId !== "string" || !UUID.test(assignedTeamId))
        ) {
            return NextResponse.json(
                { error: "Choose a valid team." },
                { status: 400 },
            );
        }

        if (typeof assignedAgentId === "string") {
            const { data, error } = await supabase
                .from("profiles")
                .select("user_id")
                .eq("account_id", accountId)
                .eq("user_id", assignedAgentId)
                .maybeSingle();
            if (error) {
                console.error(
                    "[conversation-assignment] member lookup failed:",
                    error.message,
                );
                return NextResponse.json(
                    { error: "Could not verify that team member." },
                    { status: 500 },
                );
            }
            if (!data) {
                return NextResponse.json(
                    { error: "That team member is not in this workspace." },
                    { status: 400 },
                );
            }
        }
        if (typeof assignedTeamId === "string") {
            const team = await prisma.wacrmConversationTeams.findFirst({
                where: { id: assignedTeamId, accountId },
                select: { id: true },
            });
            if (!team)
                return NextResponse.json(
                    { error: "That team is not in this workspace." },
                    { status: 400 },
                );
        }

        const updated = await prisma.$transaction(async (tx) => {
            await tx.$executeRaw(
                Prisma.sql`SELECT set_config('app.actor_user_id', ${userId}, true)`,
            );
            return tx.wacrmConversations.updateMany({
                where: { id, accountId },
                data: hasAgentAssignment
                    ? {
                          assignedAgentId: assignedAgentId as string | null,
                          assignedTeamId: null,
                      }
                    : {
                          assignedAgentId: null,
                          assignedTeamId: assignedTeamId as string | null,
                      },
            });
        });
        if (updated.count !== 1) {
            return NextResponse.json(
                { error: "Conversation not found in this workspace." },
                { status: 404 },
            );
        }

        return NextResponse.json(
            { assignedAgentId, assignedTeamId },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        if (error instanceof SyntaxError) {
            return NextResponse.json(
                { error: "Invalid assignment request." },
                { status: 400 },
            );
        }
        return toErrorResponse(error);
    }
}

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { accountId, supabase } = await requireRole("agent");
        const { id } = await params;
        if (!UUID.test(id)) {
            return NextResponse.json(
                { error: "Invalid conversation id." },
                { status: 400 },
            );
        }

        const conversation = await prisma.wacrmConversations.findFirst({
            where: { id, accountId },
            select: { id: true },
        });
        if (!conversation) {
            return NextResponse.json(
                { error: "Conversation not found in this workspace." },
                { status: 404 },
            );
        }

        const events = await prisma.wacrmConversationEvents.findMany({
            where: {
                accountId,
                conversationId: id,
                eventType: "assignment_changed",
            },
            orderBy: { changedAt: "desc" },
            take: 50,
            select: {
                previousAssigneeId: true,
                assignedAgentId: true,
                previousAssignedTeamId: true,
                assignedTeamId: true,
                actorUserId: true,
                changedAt: true,
            },
        });
        const userIds = [
            ...new Set(
                events.flatMap((event) =>
                    [
                        event.previousAssigneeId,
                        event.assignedAgentId,
                        event.actorUserId,
                    ].filter((value): value is string => Boolean(value)),
                ),
            ),
        ];
        const teamIds = [
            ...new Set(
                events.flatMap((event) =>
                    [event.previousAssignedTeamId, event.assignedTeamId].filter(
                        (value): value is string => Boolean(value),
                    ),
                ),
            ),
        ];
        const teamNames = new Map<string, string>();
        if (teamIds.length > 0) {
            const teams = await prisma.wacrmConversationTeams.findMany({
                where: { accountId, id: { in: teamIds } },
                select: { id: true, name: true },
            });
            for (const team of teams) teamNames.set(team.id, team.name);
        }
        const names = new Map<string, string>();
        if (userIds.length > 0) {
            const { data: profiles, error } = await supabase
                .from("profiles")
                .select("user_id, full_name")
                .eq("account_id", accountId)
                .in("user_id", userIds);
            if (error) {
                console.error(
                    "[conversation-assignment-history] profile lookup failed:",
                    error.message,
                );
                return NextResponse.json(
                    { error: "Could not load assignment history." },
                    { status: 500 },
                );
            }
            for (const profile of profiles ?? []) {
                if (
                    typeof profile.user_id === "string" &&
                    typeof profile.full_name === "string"
                ) {
                    names.set(profile.user_id, profile.full_name);
                }
            }
        }

        return NextResponse.json(
            {
                events: events.map((event) => ({
                    previousAssigneeId: event.previousAssigneeId,
                    previousAssigneeName: event.previousAssigneeId
                        ? (names.get(event.previousAssigneeId) ??
                          "Former team member")
                        : null,
                    assignedAgentId: event.assignedAgentId,
                    assignedAgentName: event.assignedAgentId
                        ? (names.get(event.assignedAgentId) ??
                          "Former team member")
                        : null,
                    previousTeamId: event.previousAssignedTeamId,
                    previousTeamName: event.previousAssignedTeamId
                        ? (teamNames.get(event.previousAssignedTeamId) ??
                          "Deleted team")
                        : null,
                    assignedTeamId: event.assignedTeamId,
                    assignedTeamName: event.assignedTeamId
                        ? (teamNames.get(event.assignedTeamId) ??
                          "Deleted team")
                        : null,
                    actorUserId: event.actorUserId,
                    actorName: event.actorUserId
                        ? (names.get(event.actorUserId) ?? "Former team member")
                        : "System or automation",
                    changedAt: event.changedAt.toISOString(),
                })),
            },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        return toErrorResponse(error);
    }
}
