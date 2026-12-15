import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import { z } from "zod";
import { Prisma } from "../../../../../generated/prisma/client";
import auth from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCrmActor } from "@/lib/team-crm";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoActor } from "@/lib/demo-actor";
import { getDemoBusinessRepository } from "@/lib/business-repository";

const projectStatuses = ["In Progress", "Active", "Archived"] as const;
const serviceValue = z.union([
    z.string().max(20_000),
    z.number().finite(),
    z.boolean(),
    z.array(z.string().max(500)).max(100),
]);
const projectService = z.object({
    slug: z.string().min(1).max(100),
    name: z.string().trim().min(1).max(200),
    details: z.string().max(20_000),
    quotationCatalogId: z.string().max(100).optional(),
    projectType: z.string().max(200),
    fields: z.record(z.string().max(100), serviceValue),
});
const createProject = z
    .object({
        name: z.string().trim().min(1).max(200),
        organization: z.string().trim().max(200).optional().default(""),
        clientAccountId: z.string().uuid().optional().nullable(),
        services: z.array(projectService).min(1).max(20),
    })
    .refine(
        (value) =>
            Boolean(value.clientAccountId) ||
            Boolean(value.organization.trim()),
        {
            message:
                "Select a client account or enter a company / organization.",
        },
    );
const updateProject = z.object({
    id: z.string().min(1).max(100),
    status: z.enum(projectStatuses),
});

type ProjectUser = {
    id: string;
    role: string;
    isActive?: boolean;
    primaryRole?: string | null;
    teamDesignation?: string | null;
};
async function getProjectActor(): Promise<
    | { user: ProjectUser; response?: never }
    | { user?: never; response: NextResponse }
> {
    if (isDemoMode()) {
        const user = await getDemoActor();
        if (
            !user ||
            !["Super Admin", "Admin", "Manager", "Employee"].includes(user.role)
        )
            return {
                response: NextResponse.json(
                    { error: "You do not have access to team projects." },
                    { status: 403 },
                ),
            };
        return {
            user: { id: user.id, role: user.role || "", primaryRole: "TEAM" },
        };
    }
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session)
        return {
            response: NextResponse.json(
                { error: "Sign in to access projects." },
                { status: 401 },
            ),
        };
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
            id: true,
            role: true,
            isActive: true,
            primaryRole: true,
            teamDesignation: true,
        },
    });
    const isSuperAdmin =
        user?.primaryRole === "SUPER_ADMIN" || user?.role === "admin";
    const isTeam = user?.primaryRole === "TEAM";
    if (
        !user?.isActive ||
        (!isSuperAdmin &&
            !isTeam &&
            !["Super Admin", "Admin", "Manager", "Employee"].includes(
                user.role || "",
            ))
    ) {
        return {
            response: NextResponse.json(
                { error: "You do not have access to team projects." },
                { status: 403 },
            ),
        };
    }
    return {
        user: {
            id: user.id,
            role: isSuperAdmin
                ? "Super Admin"
                : isTeam
                  ? user.teamDesignation || "TEAM"
                  : user.role || "",
            primaryRole: isSuperAdmin ? "SUPER_ADMIN" : isTeam ? "TEAM" : null,
            teamDesignation: user.teamDesignation,
        },
    };
}

export async function GET() {
    if (!isAuthEnabled)
        return NextResponse.json(
            { error: "Authentication is temporarily unavailable." },
            { status: 503 },
        );
    try {
        const actor = await getProjectActor();
        if ("response" in actor) return actor.response;
        if (isDemoMode()) {
            const data = await getDemoBusinessRepository().read();
            const canManage = ["Super Admin", "Admin", "Manager"].includes(
                actor.user.role,
            );
            const projects = data.projects
                .filter(
                    (project) => canManage || project.ownerId === actor.user.id,
                )
                .map((project) => {
                    const createdAt =
                        typeof project.createdAt === "string"
                            ? project.createdAt
                            : data.generatedAt;
                    return {
                        ...project,
                        createdAt,
                        updatedAt:
                            typeof project.updatedAt === "string"
                                ? project.updatedAt
                                : createdAt,
                        organization:
                            data.clients.find(
                                (client) => client.id === project.clientId,
                            )?.name || "",
                        clientAccountId:
                            typeof project.clientId === "string"
                                ? project.clientId
                                : null,
                        services: project.services || [
                            {
                                name: "Digital services",
                                slug: "digital-services",
                                projectType: "Client project",
                                details: "Demo project",
                                fields: {},
                            },
                        ],
                    };
                });
            const clientAccounts = data.clients
                .filter(
                    (client) => canManage || client.ownerId === actor.user.id,
                )
                .map((client) => ({
                    ...client,
                    organization: { id: client.id, name: client.name },
                }));
            return NextResponse.json({ projects, clientAccounts });
        }
        const projects = await prisma.teamProject.findMany({
            where: ["Super Admin", "Admin", "Manager"].includes(actor.user.role)
                ? undefined
                : { teamAssignments: { some: { userId: actor.user.id } } },
            orderBy: { updatedAt: "desc" },
        });
        const crmAccess = await getCrmActor();
        const clientAccounts = crmAccess.actor
            ? await prisma.crmClientAccount.findMany({
                  where: crmAccess.actor.canManageTeam
                      ? {}
                      : { ownerId: crmAccess.actor.id },
                  include: {
                      organization: { select: { id: true, name: true } },
                  },
                  orderBy: { updatedAt: "desc" },
              })
            : [];
        return NextResponse.json({ projects, clientAccounts });
    } catch (error) {
        console.error("Unable to load team projects:", error);
        return NextResponse.json(
            {
                error: "Projects could not be loaded. Check the server configuration and try again.",
            },
            { status: 500 },
        );
    }
}

export async function POST(request: NextRequest) {
    if (!isAuthEnabled)
        return NextResponse.json(
            { error: "Authentication is temporarily unavailable." },
            { status: 503 },
        );
    try {
        const actor = await getProjectActor();
        if ("response" in actor) return actor.response;
        const parsed = createProject.safeParse(
            await request.json().catch(() => null),
        );
        if (!parsed.success) {
            return NextResponse.json(
                {
                    error:
                        parsed.error.issues[0]?.message ||
                        "Enter the project details and select at least one service.",
                },
                { status: 400 },
            );
        }
        const canManageProjects =
            ["SUPER_ADMIN"].includes(actor.user.primaryRole || "") ||
            ["Super Admin", "Admin", "Manager"].includes(actor.user.role);
        if (!canManageProjects)
            return NextResponse.json(
                { error: "Only project managers can create projects." },
                { status: 403 },
            );
        if (isDemoMode()) {
            const data = await getDemoBusinessRepository().read();
            const clientId = parsed.data.clientAccountId || null;
            let organization = parsed.data.organization.trim();
            if (clientId) {
                const client = data.clients.find(
                    (record) =>
                        record.id === clientId &&
                        (["Super Admin", "Admin", "Manager"].includes(
                            actor.user.role,
                        ) ||
                            record.ownerId === actor.user.id),
                );
                if (!client)
                    return NextResponse.json(
                        { error: "Client account not found." },
                        { status: 404 },
                    );
                organization = String(client.name);
            }
            const project = {
                id: crypto.randomUUID(),
                name: parsed.data.name,
                organization,
                clientId,
                ownerId: actor.user.id,
                status: "In Progress",
                budget: 0,
                currency: "PKR",
                progress: 0,
                services: parsed.data.services,
                createdAt: new Date().toISOString(),
            };
            await getDemoBusinessRepository().update((draft) => {
                draft.projects.push(project);
                draft.auditEvents.push({
                    id: crypto.randomUUID(),
                    actorId: actor.user.id,
                    targetType: "Project",
                    targetId: project.id,
                    action: "created",
                    createdAt: new Date().toISOString(),
                });
            });
            return NextResponse.json({ project }, { status: 201 });
        }
        let organization = parsed.data.organization.trim();
        let clientAccountId: string | null = null;
        if (parsed.data.clientAccountId) {
            const crmAccess = await getCrmActor();
            if (crmAccess.response) return crmAccess.response;
            const clientAccount = await prisma.crmClientAccount.findFirst({
                where: {
                    id: parsed.data.clientAccountId,
                    ...(crmAccess.actor.canManageTeam
                        ? {}
                        : { ownerId: crmAccess.actor.id }),
                },
                include: { organization: { select: { name: true } } },
            });
            if (!clientAccount)
                return NextResponse.json(
                    { error: "Client account not found." },
                    { status: 404 },
                );
            organization = clientAccount.organization.name;
            clientAccountId = clientAccount.id;
        }
        const project = await prisma.teamProject.create({
            data: {
                name: parsed.data.name,
                organization,
                clientAccountId,
                status: "In Progress",
                services: JSON.parse(
                    JSON.stringify(parsed.data.services),
                ) as Prisma.InputJsonValue,
            },
        });
        return NextResponse.json({ project }, { status: 201 });
    } catch (error) {
        console.error("Unable to create team project:", error);
        return NextResponse.json(
            {
                error: "Project could not be created. Check the server configuration and try again.",
            },
            { status: 500 },
        );
    }
}

export async function PATCH(request: NextRequest) {
    try {
        const actor = await getProjectActor();
        if ("response" in actor) return actor.response;
        const parsed = updateProject.safeParse(
            await request.json().catch(() => null),
        );
        if (!parsed.success) {
            return NextResponse.json(
                { error: "Select a valid project status." },
                { status: 400 },
            );
        }
        if (isDemoMode()) {
            const data = await getDemoBusinessRepository().read();
            const current = data.projects.find(
                (project) => project.id === parsed.data.id,
            );
            if (
                !current ||
                (!["Super Admin", "Admin", "Manager"].includes(
                    actor.user.role,
                ) &&
                    current.ownerId !== actor.user.id)
            )
                return NextResponse.json(
                    { error: "Project not found." },
                    { status: 404 },
                );
            const project = await getDemoBusinessRepository().update(
                (draft) => {
                    const target = draft.projects.find(
                        (item) => item.id === parsed.data.id,
                    )!;
                    target.status = parsed.data.status;
                    draft.auditEvents.push({
                        id: crypto.randomUUID(),
                        actorId: actor.user.id,
                        targetType: "Project",
                        targetId: target.id,
                        action: "status_changed",
                        createdAt: new Date().toISOString(),
                    });
                    return target;
                },
            );
            return NextResponse.json({ project });
        }
        if (!["Super Admin", "Admin", "Manager"].includes(actor.user.role)) {
            const assignment = await prisma.teamProjectAssignment.findUnique({
                where: {
                    projectId_userId: {
                        projectId: parsed.data.id,
                        userId: actor.user.id,
                    },
                },
                select: { id: true },
            });
            if (!assignment)
                return NextResponse.json(
                    { error: "Project not found." },
                    { status: 404 },
                );
        }
        const project = await prisma.teamProject.update({
            where: { id: parsed.data.id },
            data: { status: parsed.data.status },
        });
        return NextResponse.json({ project });
    } catch (error) {
        console.error("Unable to update team project:", error);
        return NextResponse.json(
            {
                error: "Project status could not be updated. Check the server configuration and try again.",
            },
            { status: 500 },
        );
    }
}
