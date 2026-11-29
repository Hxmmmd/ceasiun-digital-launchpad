import "server-only";
import { prisma } from "@/lib/prisma";

export interface MoveOpenDealStageInput {
    accountId: string;
    pipelineId: string;
    stageId: string;
    contactId?: string | null;
    dealId?: string | null;
}

export interface MoveOpenDealStageResult {
    id: string;
    accountId: string;
    pipelineId: string;
    stageId: string;
    previousStageId: string;
    contactId: string | null;
    status: string | null;
    changed: boolean;
}

export async function moveOpenDealToStage(
    input: MoveOpenDealStageInput,
): Promise<MoveOpenDealStageResult> {
    return prisma.$transaction(async (tx) => {
        const pipeline = await tx.wacrmPipelines.findFirst({
            where: { id: input.pipelineId, accountId: input.accountId },
            select: { id: true },
        });
        if (!pipeline)
            throw new Error(
                "The selected pipeline is unavailable in this workspace.",
            );

        const stage = await tx.wacrmPipelineStages.findFirst({
            where: { id: input.stageId, pipelineId: input.pipelineId },
            select: { id: true },
        });
        if (!stage)
            throw new Error(
                "The destination stage does not belong to the selected pipeline.",
            );

        if (!input.dealId && !input.contactId) {
            throw new Error(
                "Move Deal to Stage needs a contact or a deal lifecycle trigger.",
            );
        }

        const candidates = await tx.wacrmDeals.findMany({
            where: {
                accountId: input.accountId,
                pipelineId: input.pipelineId,
                status: "open",
                ...(input.dealId
                    ? { id: input.dealId }
                    : { contactId: input.contactId }),
            },
            orderBy: { updatedAt: "desc" },
            take: 2,
            select: {
                id: true,
                accountId: true,
                pipelineId: true,
                stageId: true,
                contactId: true,
                status: true,
            },
        });
        if (candidates.length === 0) {
            throw new Error(
                "No open deal was found in the selected pipeline for this event.",
            );
        }
        if (candidates.length > 1) {
            throw new Error(
                "More than one open deal matches this contact and pipeline; use a deal lifecycle trigger.",
            );
        }

        const deal = candidates[0];
        if (deal.stageId === input.stageId) {
            return { ...deal, previousStageId: deal.stageId, changed: false };
        }

        // Compare the old stage in the write so concurrent stage changes cannot
        // silently overwrite one another. Keep both tenant and pipeline scope.
        const updated = await tx.wacrmDeals.updateMany({
            where: {
                id: deal.id,
                accountId: input.accountId,
                pipelineId: input.pipelineId,
                status: "open",
                stageId: deal.stageId,
            },
            data: { stageId: input.stageId, updatedAt: new Date() },
        });
        if (updated.count !== 1) {
            throw new Error(
                "The deal changed while this automation was running; retry the automation.",
            );
        }

        return {
            ...deal,
            stageId: input.stageId,
            previousStageId: deal.stageId,
            changed: true,
        };
    });
}
