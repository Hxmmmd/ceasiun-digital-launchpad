import { headers } from "next/headers";
import { NextResponse } from "next/server";
import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDemoActor } from "@/lib/demo-actor";
import { isDemoMode } from "@/lib/business-data-mode";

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
    if (isDemoMode()) {
        const demo = await getDemoActor();
        if (!demo) return { response: NextResponse.json({ error: "Demo actor unavailable." }, { status: 503 }) };
        const allowed = ["Super Admin", "Admin", "Manager", "Sales Representative"];
        if (!allowed.includes(demo.role)) return { response: NextResponse.json({ error: "You do not have access to the CRM." }, { status: 403 }) };
        const canManageTeam = ["Super Admin", "Admin", "Manager"].includes(demo.role);
        return { actor: { id: demo.id, role: demo.role, canManageTeam, canManageAssignments: canManageTeam } };
    }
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
        select: { id: true, role: true, isActive: true },
    });
    if (!user?.isActive) {
        return {
            response: NextResponse.json(
                { error: "Your account cannot access the CRM." },
                { status: 403 },
            ),
        };
    }
    const role = user.role || "";
    if (
        !["Super Admin", "Admin", "Manager", "Sales Representative"].includes(
            role,
        )
    ) {
        return {
            response: NextResponse.json(
                { error: "You do not have access to the CRM." },
                { status: 403 },
            ),
        };
    }
    const canManageTeam = ["Super Admin", "Admin", "Manager"].includes(role);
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


