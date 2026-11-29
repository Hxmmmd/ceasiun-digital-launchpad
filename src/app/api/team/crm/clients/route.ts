import { NextResponse } from "next/server";
import { getCrmActor } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";

export async function GET() {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        if (isDemoMode()) {
            const data = await getDemoBusinessRepository().read();
            const clientAccounts = data.clients
                .filter((client) => access.actor.canManageTeam || client.ownerId === access.actor.id)
                .map((client) => ({
                    ...client,
                    organization: { id: client.id, name: client.name, website: client.website },
                    primaryContact: data.contacts.find((contact) => contact.clientId === client.id) || null,
                    projects: data.projects.filter((project) => project.clientId === client.id),
                    owner: data.employees.find((person) => person.id === client.ownerId) || null,
                }));
            return NextResponse.json({ clientAccounts });
        }
        const clientAccounts = await prisma.crmClientAccount.findMany({
            where: access.actor.canManageTeam
                ? {}
                : { ownerId: access.actor.id },
            include: {
                organization: {
                    select: { id: true, name: true, website: true },
                },
                primaryContact: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        jobTitle: true,
                    },
                },
                projects: {
                    select: { id: true, name: true, status: true },
                    orderBy: { updatedAt: "desc" },
                },
                owner: { select: { id: true, name: true } },
            },
            orderBy: { updatedAt: "desc" },
        });
        return NextResponse.json({ clientAccounts });
    } catch (error) {
        console.error("Unable to load shared CRM clients:", error);
        return NextResponse.json(
            { error: "Client accounts could not be loaded." },
            { status: 500 },
        );
    }
}

