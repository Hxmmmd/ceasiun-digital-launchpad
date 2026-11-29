import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";
import {
    checkRateLimit,
    RATE_LIMITS,
    rateLimitResponse,
} from "@wacrm/lib/rate-limit";

const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseBody(value: unknown) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        return null;
    const body = value as Record<string, unknown>;
    if (
        typeof body.name !== "string" ||
        !body.name.trim() ||
        body.name.trim().length > 80
    )
        return null;
    if (
        !Array.isArray(body.member_ids) ||
        body.member_ids.length > 100 ||
        body.member_ids.some(
            (id) => typeof id !== "string" || !id.trim() || id.length > 200,
        )
    )
        return null;
    return {
        name: body.name.trim().replace(/\s+/g, " "),
        memberIds: [...new Set(body.member_ids as string[])],
    };
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { accountId, userId, supabase } = await requireRole("admin");
        const { id } = await params;
        if (!UUID.test(id))
            return NextResponse.json(
                { error: "Invalid team id." },
                { status: 400 },
            );
        const limit = checkRateLimit(
            `conversation-teams:${userId}`,
            RATE_LIMITS.adminAction,
        );
        if (!limit.success) return rateLimitResponse(limit);
        const raw = await request.text();
        if (raw.length > 12_000)
            return NextResponse.json(
                { error: "Team request is too large." },
                { status: 413 },
            );
        const body = parseBody(JSON.parse(raw || "null"));
        if (!body)
            return NextResponse.json(
                { error: "Provide a team name and valid member list." },
                { status: 400 },
            );

        if (body.memberIds.length > 0) {
            const { data, error } = await supabase
                .from("profiles")
                .select("user_id")
                .eq("account_id", accountId)
                .in("user_id", body.memberIds);
            if (error)
                return NextResponse.json(
                    { error: "Could not verify team members." },
                    { status: 500 },
                );
            const verified = new Set(
                (data ?? []).map(
                    (profile: { user_id?: unknown }) => profile.user_id,
                ),
            );
            if (body.memberIds.some((memberId) => !verified.has(memberId))) {
                return NextResponse.json(
                    {
                        error: "Every team member must belong to this workspace.",
                    },
                    { status: 400 },
                );
            }
        }

        const result = await prisma.$transaction(async (tx) => {
            const existing = await tx.wacrmConversationTeams.findFirst({
                where: { id, accountId },
                select: { id: true },
            });
            if (!existing) return false;
            await tx.wacrmConversationTeams.update({
                where: { id },
                data: { name: body.name, updatedAt: new Date() },
            });
            await tx.wacrmConversationTeamMembers.deleteMany({
                where: { teamId: id },
            });
            if (body.memberIds.length > 0) {
                await tx.wacrmConversationTeamMembers.createMany({
                    data: body.memberIds.map((memberId) => ({
                        teamId: id,
                        userId: memberId,
                    })),
                });
            }
            return true;
        });
        if (!result)
            return NextResponse.json(
                { error: "Team not found in this workspace." },
                { status: 404 },
            );
        return NextResponse.json(
            { id, name: body.name, memberIds: body.memberIds },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        if (error instanceof SyntaxError)
            return NextResponse.json(
                { error: "Invalid team request." },
                { status: 400 },
            );
        return toErrorResponse(error);
    }
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { accountId, userId } = await requireRole("admin");
        const { id } = await params;
        if (!UUID.test(id))
            return NextResponse.json(
                { error: "Invalid team id." },
                { status: 400 },
            );
        const limit = checkRateLimit(
            `conversation-teams:${userId}`,
            RATE_LIMITS.adminAction,
        );
        if (!limit.success) return rateLimitResponse(limit);
        const existing = await prisma.wacrmConversationTeams.findFirst({
            where: { id, accountId },
            select: { id: true },
        });
        if (!existing)
            return NextResponse.json(
                { error: "Team not found in this workspace." },
                { status: 404 },
            );
        const assignedCount = await prisma.wacrmConversations.count({
            where: { accountId, assignedTeamId: id },
        });
        if (assignedCount > 0)
            return NextResponse.json(
                {
                    error: "Reassign the team's active conversations before deleting this team.",
                },
                { status: 409 },
            );
        await prisma.wacrmConversationTeams.delete({ where: { id } });
        return NextResponse.json({ deleted: true });
    } catch (error) {
        return toErrorResponse(error);
    }
}
