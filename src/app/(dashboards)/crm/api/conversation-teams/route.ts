import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";
import {
    checkRateLimit,
    RATE_LIMITS,
    rateLimitResponse,
} from "@wacrm/lib/rate-limit";

function parseTeamBody(value: unknown) {
    if (!value || typeof value !== "object" || Array.isArray(value))
        return null;
    const body = value as Record<string, unknown>;
    if (
        typeof body.name !== "string" ||
        !body.name.trim() ||
        body.name.trim().length > 80
    )
        return null;
    const memberIds = body.member_ids;
    if (
        !Array.isArray(memberIds) ||
        memberIds.length > 100 ||
        memberIds.some(
            (id) => typeof id !== "string" || !id.trim() || id.length > 200,
        )
    )
        return null;
    return {
        name: body.name.trim().replace(/\s+/g, " "),
        memberIds: [...new Set(memberIds as string[])],
    };
}

export async function GET() {
    try {
        const { accountId, supabase } = await requireRole("agent");
        const teams = await prisma.wacrmConversationTeams.findMany({
            where: { accountId },
            orderBy: { name: "asc" },
            include: { members: { orderBy: { userId: "asc" } } },
        });
        const memberIds = [
            ...new Set(
                teams.flatMap((team) =>
                    team.members.map((member) => member.userId),
                ),
            ),
        ];
        const names = new Map<string, string>();
        if (memberIds.length > 0) {
            const { data, error } = await supabase
                .from("profiles")
                .select("user_id, full_name")
                .eq("account_id", accountId)
                .in("user_id", memberIds);
            if (error)
                return NextResponse.json(
                    { error: "Could not load team members." },
                    { status: 500 },
                );
            for (const profile of data ?? []) {
                if (
                    typeof profile.user_id === "string" &&
                    typeof profile.full_name === "string"
                )
                    names.set(profile.user_id, profile.full_name);
            }
        }
        return NextResponse.json(
            {
                teams: teams.map((team) => ({
                    id: team.id,
                    name: team.name,
                    members: team.members.map((member) => ({
                        id: member.userId,
                        name: names.get(member.userId) ?? "Former team member",
                    })),
                })),
            },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        return toErrorResponse(error);
    }
}

export async function POST(request: Request) {
    try {
        const { accountId, userId, supabase } = await requireRole("admin");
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
        const body = parseTeamBody(JSON.parse(raw || "null"));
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
            if (body.memberIds.some((id) => !verified.has(id))) {
                return NextResponse.json(
                    {
                        error: "Every team member must belong to this workspace.",
                    },
                    { status: 400 },
                );
            }
        }

        const team = await prisma.wacrmConversationTeams.create({
            data: {
                accountId,
                name: body.name,
                createdBy: userId,
                members: {
                    create: body.memberIds.map((userId) => ({ userId })),
                },
            },
            select: { id: true, name: true },
        });
        return NextResponse.json(
            { team },
            { status: 201, headers: { "Cache-Control": "private, no-store" } },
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
