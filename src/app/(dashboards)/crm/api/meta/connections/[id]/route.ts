import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SOCIAL_CHANNELS = ["instagram", "messenger"];

export async function DELETE(
    _request: Request,
    context: { params: Promise<{ id: string }> },
) {
    try {
        const { accountId } = await requireRole("admin");
        const { id } = await context.params;
        if (!UUID.test(id)) {
            return NextResponse.json({ error: "Invalid connection." }, { status: 400 });
        }

        const result = await prisma.wacrmChannelConnection.updateMany({
            where: {
                id,
                accountId,
                channel: { in: SOCIAL_CHANNELS },
            },
            data: {
                status: "disconnected",
                encryptedAccessToken: "",
                encryptedRefreshToken: null,
                tokenExpiresAt: null,
                grantedPermissions: [],
                lastHealthCheckAt: new Date(),
            },
        });
        if (result.count !== 1) {
            return NextResponse.json(
                { error: "Connection was not found in this workspace." },
                { status: 404 },
            );
        }

        return NextResponse.json(
            { status: "disconnected", historyPreserved: true },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        return toErrorResponse(error);
    }
}
