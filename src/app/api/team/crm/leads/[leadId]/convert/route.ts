import { NextResponse } from "next/server";
import { getCrmActor, leadAccessWhere } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";
import { canSeeDemoLead } from "@/lib/demo-crm";

export async function POST(
    _request: Request,
    context: { params: Promise<{ leadId: string }> },
) {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        const { leadId } = await context.params;
        if (isDemoMode()) {
            const snapshot = await getDemoBusinessRepository().read();
            const lead = snapshot.leads.find((item) => item.id === leadId && canSeeDemoLead(item, access.actor));
            if (!lead) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
            if (lead.clientId) return NextResponse.json({ clientAccount: snapshot.clients.find((item) => item.id === lead.clientId), duplicate: true });
            if (lead.stage !== "Won") return NextResponse.json({ error: "Move the lead to Won before converting it to a client." }, { status: 409 });
            const inquiry = snapshot.inquiries.find((item) => item.id === lead.inquiryId);
            const client = { id: crypto.randomUUID(), name: inquiry?.companyName || inquiry?.name || "New client", industry: "Digital services", status: "Onboarding", ownerId: lead.ownerId || access.actor.id, website: "", notes: `Created from lead ${lead.id}.`, originLeadId: lead.id };
            await getDemoBusinessRepository().update((draft) => { draft.clients.push(client); const target = draft.leads.find((item) => item.id === leadId)!; target.clientId = client.id; draft.contacts.push({ id: crypto.randomUUID(), clientId: client.id, name: inquiry?.name || "Primary contact", email: inquiry?.email || "", title: "Primary contact" }); draft.auditEvents.push({ id: crypto.randomUUID(), actorId: access.actor.id, targetType: "Lead", targetId: leadId, action: "converted_to_client", createdAt: new Date().toISOString() }); });
            return NextResponse.json({ clientAccount: client, duplicate: false }, { status: 201 });
        }
        const result = await prisma.$transaction(async (tx) => {
            const lead = await tx.crmLead.findFirst({
                where: { id: leadId, ...leadAccessWhere(access.actor) },
                include: {
                    inquiry: true,
                    clientAccount: true,
                    organization: true,
                },
            });
            if (!lead)
                return { error: "Lead not found.", status: 404 as const };
            if (lead.clientAccount)
                return { clientAccount: lead.clientAccount, duplicate: true };
            if (lead.stage !== "Won")
                return {
                    error: "Move the lead to Won before converting it to a client.",
                    status: 409 as const,
                };

            const companyName =
                lead.organization?.name ||
                lead.inquiry.companyName?.trim() ||
                lead.inquiry.name;
            const normalizedName = companyName
                .replace(/\s+/g, " ")
                .toLowerCase();
            const organization =
                lead.organization ||
                (await tx.clientOrganization.upsert({
                    where: { normalizedName },
                    create: {
                        name: companyName.replace(/\s+/g, " "),
                        normalizedName,
                    },
                    update: {},
                }));
            const email = lead.inquiry.email.toLowerCase();
            const contact =
                (await tx.crmContact.findFirst({
                    where: { organizationId: organization.id, email },
                })) ||
                (await tx.crmContact.create({
                    data: {
                        organizationId: organization.id,
                        name: lead.inquiry.name,
                        email,
                        phone: lead.inquiry.phone,
                        isPrimary: true,
                    },
                }));
            const clientAccount = await tx.crmClientAccount.create({
                data: {
                    organizationId: organization.id,
                    primaryContactId: contact.id,
                    ownerId: lead.ownerId || access.actor.id,
                    originLeadId: lead.id,
                    status: "Active",
                    notes: `Created from lead ${lead.id}. Source: ${lead.source}.`,
                },
            });
            await tx.crmAuditEvent.create({
                data: {
                    actorId: access.actor.id,
                    targetType: "Lead",
                    targetId: lead.id,
                    action: "converted_to_client",
                    summary:
                        "Won lead converted to a client account; lead history retained.",
                },
            });
            return { clientAccount, duplicate: false };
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
            const { leadId } = await context.params;
            const clientAccount = await prisma.crmClientAccount.findUnique({
                where: { originLeadId: leadId },
            });
            if (clientAccount)
                return NextResponse.json({ clientAccount, duplicate: true });
        }
        console.error("Unable to convert lead to client:", error);
        return NextResponse.json(
            { error: "Lead could not be converted to a client." },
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

