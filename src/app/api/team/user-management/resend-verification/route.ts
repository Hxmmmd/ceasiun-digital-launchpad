import { NextResponse } from "next/server";
import { z } from "zod";
import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import { getUserManagementActor } from "@/lib/team-user-management";

export const runtime = "nodejs";
const schema = z.object({ userId: z.string().uuid() });

export async function POST(request: Request) {
    if (!isAuthEnabled)
        return NextResponse.json(
            { error: "Authentication is unavailable." },
            { status: 503 },
        );
    if (!(await getUserManagementActor()))
        return NextResponse.json({ error: "Not found." }, { status: 404 });
    const input = schema.safeParse(await request.json().catch(() => null));
    if (!input.success)
        return NextResponse.json(
            { error: "Invalid user account." },
            { status: 400 },
        );
    const user = await prisma.user.findUnique({
        where: { id: input.data.userId },
        select: { email: true, emailVerified: true },
    });
    if (!user || user.emailVerified)
        return NextResponse.json(
            { error: "No pending email verification exists for this account." },
            { status: 400 },
        );
    try {
        await auth.api.sendVerificationOTP({
            body: { email: user.email, type: "email-verification" },
        });
        return NextResponse.json({ sent: true });
    } catch {
        return NextResponse.json(
            {
                error: "A code could not be sent yet. Wait briefly and try again.",
            },
            { status: 429 },
        );
    }
}
