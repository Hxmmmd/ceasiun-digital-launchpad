import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCrmActor, inquiryAccessWhere } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";
import { canSeeDemoInquiry } from "@/lib/demo-crm";

const updateSchema = z.object({
    status: z
        .enum([
            "New",
            "Under Review",
            "Contacted",
            "Quotation Sent",
            "Converted",
            "Rejected",
        ])
        .optional(),
    internalNotes: z.string().max(10_000).optional(),
    assignedToId: z.string().uuid().nullable().optional(),
});

export async function PATCH(
    request: NextRequest,
    context: { params: Promise<{ inquiryId: string }> },
) {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        const { inquiryId } = await context.params;
        if (isDemoMode()) {
            const parsed = updateSchema.safeParse(await request.json().catch(() => null));
            if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid inquiry update." }, { status: 400 });
            const data = parsed.data;
            if (data.assignedToId !== undefined && !access.actor.canManageAssignments) return NextResponse.json({ error: "Only administrators can change inquiry assignments." }, { status: 403 });
            const snapshot = await getDemoBusinessRepository().read();
            const existing = snapshot.inquiries.find((item) => item.id === inquiryId && canSeeDemoInquiry(item, access.actor));
            if (!existing) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
            if (data.status === "Converted" && !snapshot.leads.some((lead) => lead.inquiryId === inquiryId)) return NextResponse.json({ error: "Qualify the inquiry as a lead before marking it converted." }, { status: 409 });
            if (data.assignedToId && !snapshot.employees.some((person) => person.id === data.assignedToId && ["Sales Representative", "Manager", "Admin", "Super Admin"].includes(String(person.role)))) return NextResponse.json({ error: "Choose an active CRM user." }, { status: 400 });
            const { assignedToId, ...updates } = data;
            const inquiry = await getDemoBusinessRepository().update((draft) => {
                const record = draft.inquiries.find((item) => item.id === inquiryId)!;
                Object.assign(record, updates, assignedToId !== undefined ? { assignedToId } : {});
                if (assignedToId !== undefined) draft.leads.filter((lead) => lead.inquiryId === inquiryId).forEach((lead) => { lead.ownerId = assignedToId; });
                if (assignedToId !== undefined && assignedToId !== existing.assignedToId) draft.auditEvents.push({ id: crypto.randomUUID(), actorId: access.actor.id, targetType: "Inquiry", targetId: inquiryId, action: "assignment_changed", createdAt: new Date().toISOString() });
                return record;
            });
            return NextResponse.json({ inquiry });
        }
        const existing = await prisma.crmInquiry.findFirst({
            where: { id: inquiryId, ...inquiryAccessWhere(access.actor) },
            select: {
                id: true,
                assignedToId: true,
                lead: { select: { id: true } },
            },
        });
        if (!existing)
            return NextResponse.json(
                { error: "Inquiry not found." },
                { status: 404 },
            );
        const parsed = updateSchema.safeParse(
            await request.json().catch(() => null),
        );
        if (!parsed.success)
            return NextResponse.json(
                {
                    error:
                        parsed.error.issues[0]?.message ||
                        "Invalid inquiry update.",
                },
                { status: 400 },
            );
        if (
            parsed.data.assignedToId !== undefined &&
            !access.actor.canManageAssignments
        )
            return NextResponse.json(
                {
                    error: "Only administrators can change inquiry assignments.",
                },
                { status: 403 },
            );
        if (parsed.data.status === "Converted" && !existing.lead)
            return NextResponse.json(
                {
                    error: "Qualify the inquiry as a lead before marking it converted.",
                },
                { status: 409 },
            );
        if (parsed.data.assignedToId) {
            const assignee = await prisma.user.findUnique({
                where: { id: parsed.data.assignedToId },
                select: { role: true, isActive: true },
            });
            if (
                !assignee?.isActive ||
                ![
                    "Sales Representative",
                    "Manager",
                    "Admin",
                    "Super Admin",
                ].includes(assignee.role || "")
            )
                return NextResponse.json(
                    { error: "Choose an active CRM user." },
                    { status: 400 },
                );
        }
        const { assignedToId, ...updates } = parsed.data;
        const next = await prisma.$transaction(async (tx) => {
            const inquiry = await tx.crmInquiry.update({
                where: { id: inquiryId },
                data: {
                    ...updates,
                    ...(assignedToId !== undefined ? { assignedToId } : {}),
                    ...(assignedToId !== undefined && existing.lead
                        ? { lead: { update: { ownerId: assignedToId } } }
                        : {}),
                },
            });
            if (
                assignedToId !== undefined &&
                assignedToId !== existing.assignedToId
            ) {
                await tx.crmAuditEvent.create({
                    data: {
                        actorId: access.actor.id,
                        targetType: "Inquiry",
                        targetId: inquiry.id,
                        action: "assignment_changed",
                        summary: assignedToId
                            ? "Inquiry assigned to a team member."
                            : "Inquiry assignment cleared.",
                    },
                });
            }
            return inquiry;
        });
        return NextResponse.json({ inquiry: next });
    } catch (error) {
        console.error("Unable to update CRM inquiry:", error);
        return NextResponse.json(
            { error: "Inquiry could not be updated." },
            { status: 500 },
        );
    }
}

