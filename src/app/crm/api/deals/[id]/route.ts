import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";
import { teamRoleCeiling } from "@wacrm/lib/auth/team-role-map";
import { runAutomationsForTrigger } from "@wacrm/lib/automations/engine";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const STATUSES = new Set(["open", "won", "lost"]);

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  let identity: { accountId: string; userId: string };
  try {
    identity = await requireRole("agent");
  } catch (error) {
    return toErrorResponse(error);
  }
  const { id } = await context.params;
  if (!UUID.test(id)) return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || Object.keys(body).length === 0) return NextResponse.json({ error: "No deal changes were provided." }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if ("title" in body) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title || title.length > 500) return NextResponse.json({ error: "Enter a deal title up to 500 characters." }, { status: 400 });
    patch.title = title;
  }
  if ("value" in body) {
    const value = Number(body.value);
    if (!Number.isFinite(value) || value < 0) return NextResponse.json({ error: "Deal value must be a non-negative number." }, { status: 400 });
    patch.value = value;
  }
  if ("currency" in body) patch.currency = typeof body.currency === "string" ? body.currency : null;
  if ("notes" in body) patch.notes = typeof body.notes === "string" ? body.notes : null;
  if ("status" in body) {
    if (typeof body.status !== "string" || !STATUSES.has(body.status)) return NextResponse.json({ error: "Choose a valid deal status." }, { status: 400 });
    patch.status = body.status;
  }
  if ("pipeline_id" in body) {
    if (typeof body.pipeline_id !== "string" || !UUID.test(body.pipeline_id)) return NextResponse.json({ error: "Pipeline is invalid." }, { status: 400 });
    patch.pipelineId = body.pipeline_id;
  }
  if ("stage_id" in body) {
    if (typeof body.stage_id !== "string" || !UUID.test(body.stage_id)) return NextResponse.json({ error: "Pipeline stage is invalid." }, { status: 400 });
    patch.stageId = body.stage_id;
  }
  if ("contact_id" in body) {
    if (body.contact_id !== null && body.contact_id !== "" && (typeof body.contact_id !== "string" || !UUID.test(body.contact_id))) return NextResponse.json({ error: "Contact is invalid." }, { status: 400 });
    patch.contactId = body.contact_id || null;
  }
  if ("conversation_id" in body) {
    if (body.conversation_id !== null && body.conversation_id !== "" && (typeof body.conversation_id !== "string" || !UUID.test(body.conversation_id))) return NextResponse.json({ error: "Conversation is invalid." }, { status: 400 });
    patch.conversationId = body.conversation_id || null;
  }
  if ("assigned_to" in body) patch.assignedTo = typeof body.assigned_to === "string" && body.assigned_to ? body.assigned_to : null;
  if ("expected_close_date" in body) {
    if (body.expected_close_date == null || body.expected_close_date === "") patch.expectedCloseDate = null;
    else if (typeof body.expected_close_date === "string" && !Number.isNaN(Date.parse(body.expected_close_date))) patch.expectedCloseDate = new Date(body.expected_close_date);
    else return NextResponse.json({ error: "Expected close date is invalid." }, { status: 400 });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<Array<{ id: string; pipeline_id: string; stage_id: string; contact_id: string | null; conversation_id: string | null }>>`
        SELECT id, pipeline_id, stage_id, contact_id, conversation_id
        FROM deals
        WHERE id = ${id}::uuid AND account_id = ${identity.accountId}::uuid
        FOR UPDATE
      `;
      const current = rows[0];
      if (!current) return null;
      const pipelineId = String(patch.pipelineId ?? current.pipeline_id);
      const stageId = String(patch.stageId ?? current.stage_id);
      const contactId = (Object.hasOwn(patch, "contactId") ? patch.contactId : current.contact_id) as string | null;
      const conversationId = (Object.hasOwn(patch, "conversationId") ? patch.conversationId : current.conversation_id) as string | null;
      const [pipeline, stage, contact, conversation, assignee] = await Promise.all([
        tx.wacrmPipelines.findFirst({ where: { id: pipelineId, accountId: identity.accountId }, select: { id: true } }),
        tx.wacrmPipelineStages.findFirst({ where: { id: stageId, pipelineId }, select: { id: true } }),
        contactId ? tx.wacrmContacts.findFirst({ where: { id: contactId, accountId: identity.accountId }, select: { id: true } }) : null,
        conversationId && contactId ? tx.wacrmConversations.findFirst({ where: { id: conversationId, accountId: identity.accountId, contactId }, select: { id: true } }) : null,
        typeof patch.assignedTo === "string" ? tx.user.findFirst({ where: { id: patch.assignedTo, isActive: true }, select: { id: true, role: true } }) : null,
      ]);
      if (!pipeline || !stage) throw new Error("Choose a pipeline stage in this workspace.");
      if (contactId && !contact) throw new Error("Contact was not found in this workspace.");
      if (conversationId && (!contactId || !conversation)) throw new Error("Conversation must belong to the selected contact and workspace.");
      if (typeof patch.assignedTo === "string" && (!assignee || !teamRoleCeiling(assignee.role))) throw new Error("Choose an active Team member with Customer Operations access.");

      const deal = await tx.wacrmDeals.update({
        where: { id },
        data: { ...patch, updatedAt: new Date() },
        select: { id: true, accountId: true, contactId: true, pipelineId: true, stageId: true, status: true, updatedAt: true },
      });
      return { deal, previousStageId: current.stage_id };
    });

    if (!result) return NextResponse.json({ error: "Deal not found." }, { status: 404 });
    const { deal, previousStageId } = result;
    if (previousStageId !== deal.stageId) {
      await runAutomationsForTrigger({
        accountId: identity.accountId,
        contactId: deal.contactId,
        triggerType: "deal_stage_changed",
        context: {
          deal_id: deal.id,
          deal_pipeline_id: deal.pipelineId,
          deal_previous_stage_id: previousStageId,
          deal_stage_id: deal.stageId,
          deal_status: deal.status,
          dispatch_key: `deal_stage_changed:${deal.id}:${previousStageId}:${deal.stageId}:${deal.updatedAt?.getTime() ?? Date.now()}`,
        },
      });
    }
    return NextResponse.json({ deal });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update deal.";
    const status = ["Choose a pipeline stage in this workspace.", "Contact was not found in this workspace.", "Conversation must belong to the selected contact and workspace.", "Choose an active Team member with Customer Operations access."].includes(message) ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
