import { NextResponse } from "next/server";
import { getCrmActor } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";

export async function GET() {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        if (!access.actor.canManageAssignments)
            return NextResponse.json(
                {
                    error: "Only managers and administrators can view CRM assignees.",
                },
                { status: 403 },
            );
        if (isDemoMode()) {
            const data = await getDemoBusinessRepository().read();
            const users = data.employees.filter((person) => person.active && ["Super Admin", "Admin", "Manager", "Sales Representative"].includes(String(person.role))).map(({ id, name, email, role }) => ({ id, name, email, role }));
            return NextResponse.json({ users });
        }
        const users = await prisma.user.findMany({
            where: {
                isActive: true,
                role: {
                    in: [
                        "Super Admin",
                        "Admin",
                        "Manager",
                        "Sales Representative",
                    ],
                },
            },
            select: { id: true, name: true, email: true, role: true },
            orderBy: { name: "asc" },
        });
        return NextResponse.json({ users });
    } catch (error) {
        console.error("Unable to load CRM assignees:", error);
        return NextResponse.json(
            { error: "CRM assignees could not be loaded." },
            { status: 500 },
        );
    }
}

