import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";

const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { accountId } = await requireRole("agent");
        const { id } = await params;
        if (!UUID.test(id)) {
            return NextResponse.json({ error: "Invalid conversation id." }, { status: 400 });
        }

        const rawBody = await request.text();
        if (rawBody.length > 2048) {
            return NextResponse.json({ error: "Priority request is too large." }, { status: 413 });
        }
        const body = JSON.parse(rawBody || "null") as Record<string, unknown> | null;
        if (!body || typeof body.is_priority !== "boolean") {
            return NextResponse.json({ error: "Choose whether this conversation is priority." }, { status: 400 });
        }

        const updated = await prisma.wacrmConversations.updateMany({
            where: { id, accountId },
            data: { isPriority: body.is_priority },
        });
        if (updated.count !== 1) {
            return NextResponse.json({ error: "Conversation not found in this workspace." }, { status: 404 });
        }

        return NextResponse.json(
            { isPriority: body.is_priority },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        if (error instanceof SyntaxError) {
            return NextResponse.json({ error: "Invalid priority request." }, { status: 400 });
        }
        return toErrorResponse(error);
    }
}
