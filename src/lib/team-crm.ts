import { headers } from "next/headers";
import { NextResponse } from "next/server";
import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAuthEnabled } from "@/lib/auth-maintenance";

export type CrmActor = {
    id: string;
    role: string;
    canManageTeam: boolean;
    canManageAssignments: boolean;
};

export async function getCrmActor(): Promise<
    | { actor: CrmActor; response?: never }
    | { actor?: never; response: NextResponse }
> {
    if (!isAuthEnabled)
        return { response: NextResponse.json({ error: "Authentication is temporarily unavailable." }, { status: 503 }) };
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) {
        return {
            response: NextResponse.json(
                { error: "Sign in to access the CRM." },
                { status: 401 },
            ),
        };
    }
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            role: true,
            isActive: true,
            mustChangePassword: true,
            twoFactorEnabled: true,
        },
    });
    if (
        !user?.isActive ||
        user.mustChangePassword ||
        !user.twoFactorEnabled
    ) {
        return {
            response: NextResponse.json(
                { error: "Your account cannot access the CRM." },
                { status: 403 },
            ),
        };
    }
    const role = user.role || "user";
    if (role !== "admin") {
        return {
            response: NextResponse.json(
                { error: "You do not have access to the CRM." },
                { status: 403 },
            ),
        };
    }
    const canManageTeam = true;
    return {
        actor: {
            id: user.id,
            role,
            canManageTeam,
            canManageAssignments: canManageTeam,
        },
    };
}

export function inquiryAccessWhere(actor: CrmActor) {
    return actor.canManageTeam ? {} : { assignedToId: actor.id };
}

export function leadAccessWhere(actor: CrmActor) {
    return actor.canManageTeam ? {} : { ownerId: actor.id };
}


