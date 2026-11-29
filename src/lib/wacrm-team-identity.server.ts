import "server-only";

import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { teamRoleCeiling } from "@wacrm/lib/auth/team-role-map";
import { createWacrmPrismaDataClient } from "@/lib/wacrm-prisma-data.server";

export class WacrmTeamIdentityError extends Error {
    constructor(
        message: string,
        readonly status: 401 | 403 | 409 | 503 = 403,
    ) {
        super(message);
        this.name = "WacrmTeamIdentityError";
    }
}

export async function resolveTeamActor(requestHeaders: Headers) {
    const session = await auth.api.getSession({ headers: requestHeaders });
    if (!session) {
        throw new WacrmTeamIdentityError("Sign in to the Team dashboard first.", 401);
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            isActive: true,
        },
    });
    if (!user?.isActive) {
        throw new WacrmTeamIdentityError("Your Team account is inactive.", 403);
    }
    const email = user.email.trim().toLowerCase();
    const accountRole = teamRoleCeiling(user.role);
    if (!accountRole) {
        throw new WacrmTeamIdentityError(
            "Your Team role does not grant Customer Operations access.",
            403,
        );
    }

    return {
        teamUserId: user.id,
        teamRole: user.role || "",
        accountRole,
        email,
        teamName: user.name || session.user.name,
        teamImage: user.image,
    };
}

export async function resolveWacrmTeamIdentity(requestHeaders: Headers) {
    const actor = await resolveTeamActor(requestHeaders);
    const account = await prisma.wacrmAccounts.findFirst({
        orderBy: { createdAt: "asc" },
        select: { id: true, name: true, defaultCurrency: true },
    });
    if (!account) {
        throw new WacrmTeamIdentityError(
            "The Team Customer Operations workspace has not been initialized yet.",
            409,
        );
    }

    return {
        ...actor,
        accountId: account.id,
        accountName: account.name,
        defaultCurrency: account.defaultCurrency,
    };
}

/** Resolve the Team cookie session and construct a Prisma-scoped CRM data client. */
export async function createWacrmTeamClient() {
    const identity = await resolveWacrmTeamIdentity(await headers());
    const supabase = createWacrmPrismaDataClient(identity);
    const user = {
        id: identity.teamUserId,
        email: identity.email,
        user_metadata: { full_name: identity.teamName, avatar_url: identity.teamImage },
    };
    return { identity, supabase, user };
}
