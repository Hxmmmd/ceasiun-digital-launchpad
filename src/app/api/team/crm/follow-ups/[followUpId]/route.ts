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
import { canSeeDemoInquiry, canSeeDemoLead } from "@/lib/demo-crm";

const updateSchema = z.object({
    status: z.enum(["Open", "Completed"]),
    dueAt: z.string().datetime().optional(),
});

export async function PATCH(
    request: NextRequest,
    context: { params: Promise<{ followUpId: string }> },
) {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        const { followUpId } = await context.params;
        if (isDemoMode()) {
            const parsed = updateSchema.safeParse(await request.json().catch(() => null));
            if (!parsed.success) return NextResponse.json({ error: "Invalid follow-up update." }, { status: 400 });
            const snapshot = await getDemoBusinessRepository().read();
            const existing = snapshot.followUps.find((item) => item.id === followUpId);
            const inquiry = existing && snapshot.inquiries.find((item) => item.id === existing.inquiryId);
            const lead = existing && snapshot.leads.find((item) => item.id === existing.leadId);
            if (!existing || (!access.actor.canManageTeam && existing.assignedToId !== access.actor.id && !(inquiry && canSeeDemoInquiry(inquiry, access.actor)) && !(lead && canSeeDemoLead(lead, access.actor)))) return NextResponse.json({ error: "Follow-up not found." }, { status: 404 });
            const followUp = await getDemoBusinessRepository().update((draft) => { const target = draft.followUps.find((item) => item.id === followUpId)!; Object.assign(target, parsed.data, parsed.data.status === "Completed" ? { completedAt: new Date().toISOString() } : { completedAt: null }); return target; });
            return NextResponse.json({ followUp });
        }
        const followUp = await prisma.crmFollowUp.findFirst({
            where: {
                id: followUpId,
                ...(access.actor.canManageTeam
                    ? {}
                    : {
                          OR: [
                              { assignedToId: access.actor.id },
                              {
                                  inquiry: {
                                      is: inquiryAccessWhere(access.actor),
                                  },
                              },
                              { lead: { is: leadAccessWhere(access.actor) } },
                          ],
                      }),
            },
            select: { id: true },
        });
        if (!followUp)
            return NextResponse.json(
                { error: "Follow-up not found." },
                { status: 404 },
            );
        const parsed = updateSchema.safeParse(
            await request.json().catch(() => null),
        );
        if (!parsed.success)
            return NextResponse.json(
                { error: "Invalid follow-up update." },
                { status: 400 },
            );
        const updated = await prisma.crmFollowUp.update({
            where: { id: followUp.id },
            data: {
                status: parsed.data.status,
                ...(parsed.data.dueAt
                    ? { dueAt: new Date(parsed.data.dueAt) }
                    : {}),
                completedAt:
                    parsed.data.status === "Completed" ? new Date() : null,
            },
        });
        return NextResponse.json({ followUp: updated });
    } catch (error) {
        console.error("Unable to update CRM follow-up:", error);
        return NextResponse.json(
            { error: "Follow-up could not be updated." },
            { status: 500 },
        );
    }
}

