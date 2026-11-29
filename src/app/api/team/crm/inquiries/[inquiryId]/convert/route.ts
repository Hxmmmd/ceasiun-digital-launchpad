import { NextResponse } from "next/server";
import { getCrmActor, inquiryAccessWhere } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";
import { canSeeDemoInquiry } from "@/lib/demo-crm";

export async function POST(
    _request: Request,
    context: { params: Promise<{ inquiryId: string }> },
) {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        const { inquiryId } = await context.params;
        if (isDemoMode()) {
            const snapshot = await getDemoBusinessRepository().read();
            const inquiry = snapshot.inquiries.find((item) => item.id === inquiryId && canSeeDemoInquiry(item, access.actor));
            if (!inquiry) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
            const existing = snapshot.leads.find((lead) => lead.inquiryId === inquiryId);
            if (existing) return NextResponse.json({ lead: existing, duplicate: true });
            const lead = { id: crypto.randomUUID(), inquiryId, ownerId: inquiry.assignedToId || access.actor.id, clientId: null, stage: "New", temperature: "Warm", expectedValue: null, currency: "PKR", notes: inquiry.description, createdAt: new Date().toISOString() };
            await getDemoBusinessRepository().update((draft) => { draft.leads.push(lead); const target = draft.inquiries.find((item) => item.id === inquiryId)!; target.status = "Converted"; target.convertedAt = new Date().toISOString(); draft.auditEvents.push({ id: crypto.randomUUID(), actorId: access.actor.id, targetType: "Inquiry", targetId: inquiryId, action: "converted_to_lead", createdAt: new Date().toISOString() }); });
            return NextResponse.json({ lead, duplicate: false }, { status: 201 });
        }
        const result = await prisma.$transaction(async (tx) => {
            const inquiry = await tx.crmInquiry.findFirst({
                where: { id: inquiryId, ...inquiryAccessWhere(access.actor) },
                include: { lead: true },
            });
            if (!inquiry)
                return { error: "Inquiry not found.", status: 404 as const };
            if (inquiry.lead) return { lead: inquiry.lead, duplicate: true };

            let organizationId: string | null = null;
            if (inquiry.companyName?.trim()) {
                const normalizedName = inquiry.companyName
                    .trim()
                    .replace(/\s+/g, " ")
                    .toLowerCase();
                const organization = await tx.clientOrganization.upsert({
                    where: { normalizedName },
                    create: {
                        name: inquiry.companyName.trim().replace(/\s+/g, " "),
                        normalizedName,
                    },
                    update: {},
                    select: { id: true },
                });
                organizationId = organization.id;
            }
            const ownerId = inquiry.assignedToId || access.actor.id;
            const lead = await tx.crmLead.create({
                data: {
                    inquiryId: inquiry.id,
                    organizationId,
                    ownerId,
                    source: inquiry.source,
                    estimatedBudget: inquiry.budget,
                    stage: "New",
                    temperature: "Warm",
                    notes: inquiry.description,
                },
            });
            await tx.crmInquiry.update({
                where: { id: inquiry.id },
                data: { status: "Converted", convertedAt: new Date() },
            });
            await tx.crmAuditEvent.create({
                data: {
                    actorId: access.actor.id,
                    targetType: "Inquiry",
                    targetId: inquiry.id,
                    action: "converted_to_lead",
                    summary:
                        "Inquiry qualified as a lead; original inquiry retained.",
                },
            });
            return { lead, duplicate: false };
        });
        if ("error" in result)
            return NextResponse.json(
                { error: result.error },
                { status: result.status },
            );
        return NextResponse.json(result, {
            status: result.duplicate ? 200 : 201,
        });
    } catch (error) {
        if (isUniqueConflict(error)) {
            const { inquiryId } = await context.params;
            const lead = await prisma.crmLead.findUnique({
                where: { inquiryId },
            });
            if (lead) return NextResponse.json({ lead, duplicate: true });
        }
        console.error("Unable to convert inquiry to lead:", error);
        return NextResponse.json(
            { error: "Inquiry could not be qualified as a lead." },
            { status: 500 },
        );
    }
}

function isUniqueConflict(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "P2002"
    );
}

