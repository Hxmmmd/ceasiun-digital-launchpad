import { NextResponse } from "next/server";
import { getCrmActor, inquiryAccessWhere } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { serializeInquiry } from "@/lib/crm-serializers";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";
import { canSeeDemoInquiry } from "@/lib/demo-crm";

export async function GET() {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        if (isDemoMode()) {
            const data = await getDemoBusinessRepository().read();
            const inquiries = data.inquiries
                .filter((inquiry) => canSeeDemoInquiry(inquiry, access.actor))
                .map((inquiry) => {
                    const lead = data.leads.find(
                        (item) => item.inquiryId === inquiry.id,
                    );
                    const client =
                        lead &&
                        data.clients.find((item) => item.id === lead.clientId);
                    return {
                        ...inquiry,
                        company:
                            typeof inquiry.company === "string"
                                ? inquiry.company
                                : typeof inquiry.companyName === "string"
                                  ? inquiry.companyName
                                  : "",
                        notes:
                            typeof inquiry.notes === "string"
                                ? inquiry.notes
                                : typeof inquiry.description === "string"
                                  ? inquiry.description
                                  : "",
                        created_at:
                            typeof inquiry.created_at === "string"
                                ? inquiry.created_at
                                : typeof inquiry.createdAt === "string"
                                  ? inquiry.createdAt
                                  : "",
                        country: inquiry.country ?? "",
                        contactMethod: inquiry.contactMethod ?? "Email",
                        serviceSelections: inquiry.serviceSelections ?? {},
                        goals: inquiry.goals ?? [],
                        situation: inquiry.situation ?? [],
                        timeline: inquiry.timeline ?? "",
                        budget: inquiry.budget ?? "",
                        projectType: inquiry.projectType ?? "",
                        platforms: inquiry.platforms ?? [],
                        files: inquiry.files ?? [],
                        internalNotes: inquiry.internalNotes ?? "",
                        ...(typeof client?.id === "string"
                            ? { convertedClientId: client.id }
                            : {}),
                        lead: lead
                            ? { ...lead, clientAccount: client || null }
                            : null,
                    };
                });
            return NextResponse.json({ inquiries });
        }
        const inquiries = await prisma.crmInquiry.findMany({
            where: inquiryAccessWhere(access.actor),
            include: {
                lead: { include: { clientAccount: { select: { id: true } } } },
            },
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json({
            inquiries: inquiries.map(serializeInquiry),
        });
    } catch (error) {
        console.error("Unable to load CRM inquiries:", error);
        return NextResponse.json(
            { error: "Inquiries could not be loaded." },
            { status: 500 },
        );
    }
}
