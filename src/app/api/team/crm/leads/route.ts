import { NextResponse } from "next/server";
import { getCrmActor, leadAccessWhere } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";
import { canSeeDemoLead, demoLeadView } from "@/lib/demo-crm";

export async function GET() {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        if (isDemoMode()) {
            const data = await getDemoBusinessRepository().read();
            return NextResponse.json({ leads: data.leads.filter((lead) => canSeeDemoLead(lead, access.actor)).map((lead) => demoLeadView(data, lead)) });
        }
        const leads = await prisma.crmLead.findMany({
            where: leadAccessWhere(access.actor),
            include: {
                inquiry: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                        companyName: true,
                        services: true,
                        description: true,
                        createdAt: true,
                    },
                },
                organization: { select: { id: true, name: true } },
                owner: { select: { id: true, name: true, email: true } },
                followUps: {
                    where: { status: "Open" },
                    orderBy: { dueAt: "asc" },
                    take: 10,
                },
                clientAccount: { select: { id: true } },
            },
            orderBy: { updatedAt: "desc" },
        });
        return NextResponse.json({ leads });
    } catch (error) {
        console.error("Unable to load CRM leads:", error);
        return NextResponse.json(
            { error: "Leads could not be loaded." },
            { status: 500 },
        );
    }
}


