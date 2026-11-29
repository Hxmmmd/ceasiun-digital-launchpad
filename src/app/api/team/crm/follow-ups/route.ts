import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
    getCrmActor,
    inquiryAccessWhere,
    leadAccessWhere,
} from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";
import { canSeeDemoInquiry, canSeeDemoLead, demoFollowUpView } from "@/lib/demo-crm";
import { randomUUID } from "node:crypto";

const createSchema = z
    .object({
        inquiryId: z.string().uuid().optional(),
        leadId: z.string().uuid().optional(),
        assignedToId: z.string().uuid().optional(),
        title: z.string().trim().min(1).max(200),
        dueAt: z.string().datetime(),
        notes: z.string().max(2_000).optional(),
    })
    .refine((value) => Boolean(value.inquiryId) !== Boolean(value.leadId), {
        message: "Choose exactly one inquiry or lead.",
    });

export async function GET() {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        if (isDemoMode()) {
            const data = await getDemoBusinessRepository().read();
            const allowed = (item: (typeof data.followUps)[number]) => {
                const inquiry = data.inquiries.find((record) => record.id === item.inquiryId);
                const lead = data.leads.find((record) => record.id === item.leadId);
                return access.actor.canManageTeam || item.assignedToId === access.actor.id || Boolean(inquiry && canSeeDemoInquiry(inquiry, access.actor)) || Boolean(lead && canSeeDemoLead(lead, access.actor));
            };
            const followUps = data.followUps.filter(allowed).sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt))).map((item) => demoFollowUpView(data, item));
            return NextResponse.json({ followUps });
        }
        const where = access.actor.canManageTeam
            ? {}
            : {
                  OR: [
                      { assignedToId: access.actor.id },
                      { inquiry: { is: inquiryAccessWhere(access.actor) } },
                      { lead: { is: leadAccessWhere(access.actor) } },
                  ],
              };
        const followUps = await prisma.crmFollowUp.findMany({
            where,
            include: {
                assignedTo: { select: { id: true, name: true } },
                inquiry: {
                    select: { id: true, name: true, companyName: true },
                },
                lead: {
                    select: {
                        id: true,
                        stage: true,
                        inquiry: { select: { name: true, companyName: true } },
                    },
                },
            },
            orderBy: [{ status: "asc" }, { dueAt: "asc" }],
        });
        return NextResponse.json({ followUps });
    } catch (error) {
        console.error("Unable to load CRM follow-ups:", error);
        return NextResponse.json(
            { error: "Follow-ups could not be loaded." },
            { status: 500 },
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        const parsed = createSchema.safeParse(
            await request.json().catch(() => null),
        );
        if (!parsed.success)
            return NextResponse.json(
                {
                    error:
                        parsed.error.issues[0]?.message || "Invalid follow-up.",
                },
                { status: 400 },
            );
        const data = parsed.data;
        if (isDemoMode()) {
            const demo = await getDemoBusinessRepository().read();
            const lead = data.leadId ? demo.leads.find((item) => item.id === data.leadId) : null;
            const inquiry = data.inquiryId ? demo.inquiries.find((item) => item.id === data.inquiryId) : lead ? demo.inquiries.find((item) => item.id === lead.inquiryId) : null;
            if ((data.leadId && (!lead || !canSeeDemoLead(lead, access.actor))) || (data.inquiryId && (!inquiry || !canSeeDemoInquiry(inquiry, access.actor)))) return NextResponse.json({ error: "CRM record not found." }, { status: 404 });
            const followUp = { id: randomUUID(), ...data, assignedToId: data.assignedToId || access.actor.id, status: "Open" };
            await getDemoBusinessRepository().update((draft) => { draft.followUps.push(followUp); });
            return NextResponse.json({ followUp }, { status: 201 });
        }
        if (
            data.assignedToId &&
            data.assignedToId !== access.actor.id &&
            !access.actor.canManageAssignments
        )
            return NextResponse.json(
                { error: "You can assign follow-ups only to yourself." },
                { status: 403 },
            );
        if (data.inquiryId) {
            const inquiry = await prisma.crmInquiry.findFirst({
                where: {
                    id: data.inquiryId,
                    ...inquiryAccessWhere(access.actor),
                },
                select: { id: true },
            });
            if (!inquiry)
                return NextResponse.json(
                    { error: "Inquiry not found." },
                    { status: 404 },
                );
        }
        if (data.leadId) {
            const lead = await prisma.crmLead.findFirst({
                where: { id: data.leadId, ...leadAccessWhere(access.actor) },
                select: { id: true },
            });
            if (!lead)
                return NextResponse.json(
                    { error: "Lead not found." },
                    { status: 404 },
                );
        }
        const followUp = await prisma.crmFollowUp.create({
            data: {
                inquiryId: data.inquiryId,
                leadId: data.leadId,
                assignedToId: data.assignedToId || access.actor.id,
                title: data.title,
                dueAt: new Date(data.dueAt),
                notes: data.notes?.trim() || null,
            },
        });
        return NextResponse.json({ followUp }, { status: 201 });
    } catch (error) {
        console.error("Unable to create CRM follow-up:", error);
        return NextResponse.json(
            { error: "Follow-up could not be created." },
            { status: 500 },
        );
    }
}


