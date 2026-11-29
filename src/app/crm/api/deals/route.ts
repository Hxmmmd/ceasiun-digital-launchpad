import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";
import { teamRoleCeiling } from "@wacrm/lib/auth/team-role-map";
import { runAutomationsForTrigger } from "@wacrm/lib/automations/engine";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  let identity: { accountId: string; userId: string };
  try {
    identity = await requireRole("agent");
  } catch (error) {
    return toErrorResponse(error);
  }

  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const pipelineId = typeof body?.pipeline_id === "string" ? body.pipeline_id : "";
  const stageId = typeof body?.stage_id === "string" ? body.stage_id : "";
  const contactId = body?.contact_id == null || body.contact_id === "" ? null : String(body.contact_id);
  const conversationId = body?.conversation_id == null || body.conversation_id === "" ? null : String(body.conversation_id);
  const assignedTo = body?.assigned_to == null || body.assigned_to === "" ? null : String(body.assigned_to);
  const value = Number(body?.value ?? 0);
  if (!body || !title || title.length > 500 || !UUID.test(pipelineId) || !UUID.test(stageId) || !Number.isFinite(value) || value < 0 || (contactId && !UUID.test(contactId)) || (conversationId && !UUID.test(conversationId))) {
    return NextResponse.json({ error: "Enter a title, valid pipeline and stage, and a non-negative value." }, { status: 400 });
  }
  if (conversationId && !contactId) return NextResponse.json({ error: "A linked conversation requires a contact." }, { status: 400 });

  try {
    const [pipeline, stage, contact, conversation, assignee] = await Promise.all([
      prisma.wacrmPipelines.findFirst({ where: { id: pipelineId, accountId: identity.accountId }, select: { id: true } }),
      prisma.wacrmPipelineStages.findFirst({ where: { id: stageId, pipelineId }, select: { id: true } }),
      contactId ? prisma.wacrmContacts.findFirst({ where: { id: contactId, accountId: identity.accountId }, select: { id: true } }) : null,
      conversationId && contactId ? prisma.wacrmConversations.findFirst({ where: { id: conversationId, accountId: identity.accountId, contactId }, select: { id: true } }) : null,
      assignedTo ? prisma.user.findFirst({ where: { id: assignedTo, isActive: true }, select: { id: true, role: true } }) : null,
    ]);
    if (!pipeline || !stage) return NextResponse.json({ error: "Choose a pipeline stage in this workspace." }, { status: 400 });
    if (contactId && !contact) return NextResponse.json({ error: "Contact was not found in this workspace." }, { status: 400 });
    if (conversationId && !conversation) return NextResponse.json({ error: "Conversation must belong to the selected contact and workspace." }, { status: 400 });
    if (assignedTo && (!assignee || !teamRoleCeiling(assignee.role))) return NextResponse.json({ error: "Choose an active Team member with Customer Operations access." }, { status: 400 });

    const closeDate = typeof body.expected_close_date === "string" && body.expected_close_date ? new Date(body.expected_close_date) : null;
    if (closeDate && Number.isNaN(closeDate.getTime())) return NextResponse.json({ error: "Expected close date is invalid." }, { status: 400 });

    const deal = await prisma.wacrmDeals.create({
      data: {
        userId: identity.userId,
        accountId: identity.accountId,
        title,
        value,
        currency: typeof body.currency === "string" ? body.currency : null,
        contactId,
        conversationId,
        pipelineId,
        stageId,
        assignedTo,
        notes: typeof body.notes === "string" ? body.notes : null,
        expectedCloseDate: closeDate,
        status: "open",
      },
      select: { id: true, accountId: true, contactId: true, pipelineId: true, stageId: true, status: true, updatedAt: true },
    });

    await runAutomationsForTrigger({
      accountId: identity.accountId,
      contactId: deal.contactId,
      triggerType: "deal_created",
      context: {
        deal_id: deal.id,
        deal_pipeline_id: deal.pipelineId,
        deal_stage_id: deal.stageId,
        deal_status: deal.status,
        dispatch_key: `deal_created:${deal.id}`,
      },
    });
    return NextResponse.json({ deal }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
