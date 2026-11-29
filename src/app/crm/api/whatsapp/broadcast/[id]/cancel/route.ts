import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";

const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    try {
        const { accountId } = await requireRole("agent");
        const { id } = await params;
        if (!UUID.test(id)) {
            return NextResponse.json(
                { error: "Invalid broadcast id." },
                { status: 400 },
            );
        }

        const now = new Date();
        const result = await prisma.wacrmBroadcasts.updateMany({
            where: {
                id,
                accountId,
                status: "scheduled",
                scheduledAt: { gt: now },
            },
            data: { status: "cancelled", updatedAt: now },
        });

        if (result.count !== 1) {
            return NextResponse.json(
                {
                    error: "This campaign is no longer scheduled or its send time has arrived.",
                },
                { status: 409 },
            );
        }

        return NextResponse.json({ cancelled: true });
    } catch (error) {
        return toErrorResponse(error);
    }
}
