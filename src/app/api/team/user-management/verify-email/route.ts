import { NextResponse } from "next/server";
import { z } from "zod";
import auth from "@/lib/auth";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import { getUserManagementActor } from "@/lib/team-user-management";

export const runtime = "nodejs";
const schema = z.object({
    email: z.string().trim().email().max(254),
    otp: z.string().regex(/^\d{6}$/),
});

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
            { error: "Enter the six-digit verification code." },
            { status: 400 },
        );
    try {
        const result = await auth.api.verifyEmailOTP({
            body: {
                email: input.data.email.toLowerCase(),
                otp: input.data.otp,
            },
        });
        if (!result.status)
            return NextResponse.json(
                { error: "That code is invalid or expired." },
                { status: 400 },
            );
        return NextResponse.json({ verified: true });
    } catch {
        return NextResponse.json(
            { error: "That code is invalid or expired." },
            { status: 400 },
        );
    }
}
