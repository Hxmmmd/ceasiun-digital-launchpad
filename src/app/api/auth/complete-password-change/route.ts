import { NextResponse } from "next/server";
import { z } from "zod";
import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import {
    isPasswordPolicySatisfied,
    PASSWORD_POLICY_ERROR,
} from "@/lib/password-policy";
import { wasPasswordUsedRecently } from "@/lib/password-history.server";

export const runtime = "nodejs";

const schema = z.object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z
        .string()
        .refine(isPasswordPolicySatisfied, PASSWORD_POLICY_ERROR),
});

export async function POST(request: Request) {
    if (!isAuthEnabled)
        return NextResponse.json(
            { error: "Authentication is unavailable." },
            { status: 503 },
        );
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session)
        return NextResponse.json(
            { error: "Sign in is required." },
            { status: 401 },
        );
    if (
        session.user.isActive !== true ||
        !session.user.twoFactorEnabled ||
        session.user.isBootstrapAdmin ||
        !session.user.mustChangePassword
    )
        return NextResponse.json(
            { error: "A verified first-login password change is required." },
            { status: 403 },
        );
    const input = schema.safeParse(await request.json().catch(() => null));
    if (!input.success)
        return NextResponse.json(
            {
                error:
                    input.error.issues[0]?.path[0] === "newPassword"
                        ? PASSWORD_POLICY_ERROR
                        : "Provide your current password and a valid new password.",
            },
            { status: 400 },
        );

    if (!session.user.isBootstrapAdmin) {
        try {
            if (
                await wasPasswordUsedRecently(
                    session.user.id,
                    input.data.newPassword,
                )
            )
                return NextResponse.json(
                    {
                        error: "Choose a password you have not used recently.",
                    },
                    { status: 400 },
                );
        } catch {
            return NextResponse.json(
                { error: "Password history could not be verified. Try again." },
                { status: 503 },
            );
        }
    }

    try {
        const changed = await auth.api.changePassword({
            body: { ...input.data, revokeOtherSessions: true },
            headers: request.headers,
            returnHeaders: true,
        });
        await prisma.user.update({
            where: { id: session.user.id },
            data: { mustChangePassword: false },
        });
        const headers = new Headers(changed.headers);
        headers.set("Content-Type", "application/json");
        headers.set("Cache-Control", "no-store");
        return new Response(JSON.stringify(changed.response), {
            status: 200,
            headers,
        });
    } catch {
        return NextResponse.json(
            {
                error: "The current password is incorrect or the update failed.",
            },
            { status: 400 },
        );
    }
}
