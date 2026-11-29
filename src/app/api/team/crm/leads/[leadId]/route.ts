import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "../../../../../../../generated/prisma/client";
import { z } from "zod";
import { getCrmActor, leadAccessWhere } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";
import { canSeeDemoLead } from "@/lib/demo-crm";

const schema = z.object({
    stage: z
        .enum([
            "New",
            "Contacted",
            "Qualified",
            "Discovery",
            "Proposal Sent",
            "Negotiation",
            "Won",
            "Lost",
            "On Hold",
        ])
        .optional(),
    temperature: z.enum(["Cold", "Warm", "Hot"]).optional(),
    ownerId: z.string().uuid().nullable().optional(),
    estimatedBudget: z.string().max(200).nullable().optional(),
    expectedValue: z.number().finite().nonnegative().nullable().optional(),
    currency: z.string().trim().length(3).optional(),
    expectedCloseDate: z.string().datetime().nullable().optional(),
    notes: z.string().max(10_000).nullable().optional(),
    lostReason: z.string().max(1_000).nullable().optional(),
});

export async function PATCH(
    request: NextRequest,
    context: { params: Promise<{ leadId: string }> },
) {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        const { leadId } = await context.params;
        if (isDemoMode()) {
            const parsed = schema.safeParse(await request.json().catch(() => null));
            if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid lead update." }, { status: 400 });
            const data = parsed.data;
            if (data.ownerId !== undefined && !access.actor.canManageAssignments) return NextResponse.json({ error: "Only managers and administrators can assign leads." }, { status: 403 });
            const snapshot = await getDemoBusinessRepository().read();
            const existing = snapshot.leads.find((item) => item.id === leadId && canSeeDemoLead(item, access.actor));
            if (!existing) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
            if (data.ownerId && !snapshot.employees.some((person) => person.id === data.ownerId && ["Sales Representative", "Manager", "Admin", "Super Admin"].includes(String(person.role)))) return NextResponse.json({ error: "Choose an active CRM user." }, { status: 400 });
            const lead = await getDemoBusinessRepository().update((draft) => {
                const target = draft.leads.find((item) => item.id === leadId)!;
                Object.assign(target, data, data.expectedValue !== undefined ? { estimatedBudget: data.expectedValue === null ? null : String(data.expectedValue) } : {}, data.expectedCloseDate !== undefined ? { expectedCloseDate: data.expectedCloseDate } : {});
                if (data.ownerId !== undefined && data.ownerId !== existing.ownerId) draft.auditEvents.push({ id: crypto.randomUUID(), actorId: access.actor.id, targetType: "Lead", targetId: leadId, action: "assignment_changed", createdAt: new Date().toISOString() });
                if (data.stage !== undefined || data.temperature !== undefined) draft.auditEvents.push({ id: crypto.randomUUID(), actorId: access.actor.id, targetType: "Lead", targetId: leadId, action: "pipeline_updated", createdAt: new Date().toISOString() });
                return target;
            });
            return NextResponse.json({ lead });
        }
        const lead = await prisma.crmLead.findFirst({
            where: { id: leadId, ...leadAccessWhere(access.actor) },
            select: { id: true, ownerId: true },
        });
        if (!lead)
            return NextResponse.json(
                { error: "Lead not found." },
                { status: 404 },
            );
        const parsed = schema.safeParse(await request.json().catch(() => null));
        if (!parsed.success)
            return NextResponse.json(
                {
                    error:
                        parsed.error.issues[0]?.message ||
                        "Invalid lead update.",
                },
                { status: 400 },
            );
        const data = parsed.data;
        if (data.ownerId !== undefined && !access.actor.canManageAssignments)
            return NextResponse.json(
                { error: "Only managers and administrators can assign leads." },
                { status: 403 },
            );
        if (data.ownerId) {
            const owner = await prisma.user.findUnique({
                where: { id: data.ownerId },
                select: { role: true, isActive: true },
            });
            if (
                !owner?.isActive ||
                ![
                    "Sales Representative",
                    "Manager",
                    "Admin",
                    "Super Admin",
                ].includes(owner.role || "")
            )
                return NextResponse.json(
                    { error: "Choose an active CRM user." },
                    { status: 400 },
                );
        }
        const { expectedValue, expectedCloseDate, ...rest } = data;
        const updated = await prisma.$transaction(async (tx) => {
            const next = await tx.crmLead.update({
                where: { id: lead.id },
                data: {
                    ...rest,
                    ...(expectedValue !== undefined
                        ? {
                              expectedValue:
                                  expectedValue === null
                                      ? null
                                      : new Prisma.Decimal(expectedValue),
                          }
                        : {}),
                    ...(expectedCloseDate !== undefined
                        ? {
                              expectedCloseDate: expectedCloseDate
                                  ? new Date(expectedCloseDate)
                                  : null,
                          }
                        : {}),
                    ...(data.stage === "Won"
                        ? { wonAt: new Date() }
                        : data.stage
                          ? { wonAt: null }
                          : {}),
                },
            });
            if (data.ownerId !== undefined && data.ownerId !== lead.ownerId) {
                await tx.crmAuditEvent.create({
                    data: {
                        actorId: access.actor.id,
                        targetType: "Lead",
                        targetId: lead.id,
                        action: "assignment_changed",
                        summary: data.ownerId
                            ? "Lead assigned to a team member."
                            : "Lead assignment cleared.",
                    },
                });
            }
            if (data.stage !== undefined || data.temperature !== undefined) {
                await tx.crmAuditEvent.create({
                    data: {
                        actorId: access.actor.id,
                        targetType: "Lead",
                        targetId: lead.id,
                        action: "pipeline_updated",
                        summary: "Lead pipeline details updated.",
                    },
                });
            }
            return next;
        });
        return NextResponse.json({ lead: updated });
    } catch (error) {
        console.error("Unable to update CRM lead:", error);
        return NextResponse.json(
            { error: "Lead could not be updated." },
            { status: 500 },
        );
    }
}

