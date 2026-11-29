import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    tx: {
        wacrmPipelines: { findFirst: vi.fn() },
        wacrmPipelineStages: { findFirst: vi.fn() },
        wacrmDeals: { findMany: vi.fn(), updateMany: vi.fn() },
    },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({
    prisma: {
        $transaction: (callback: (tx: typeof h.tx) => unknown) =>
            callback(h.tx),
    },
}));

import { moveOpenDealToStage } from "./move-open-deal-stage";

const input = {
    accountId: "account-1",
    pipelineId: "pipeline-1",
    stageId: "stage-next",
    contactId: "contact-1",
};

const deal = {
    id: "deal-1",
    accountId: input.accountId,
    pipelineId: input.pipelineId,
    stageId: "stage-old",
    contactId: input.contactId,
    status: "open",
};

beforeEach(() => {
    vi.clearAllMocks();
    h.tx.wacrmPipelines.findFirst.mockResolvedValue({ id: input.pipelineId });
    h.tx.wacrmPipelineStages.findFirst.mockResolvedValue({ id: input.stageId });
    h.tx.wacrmDeals.findMany.mockResolvedValue([deal]);
    h.tx.wacrmDeals.updateMany.mockResolvedValue({ count: 1 });
});

describe("moveOpenDealToStage", () => {
    it("validates account/pipeline scope and uses a compare-and-set stage update", async () => {
        const result = await moveOpenDealToStage(input);

        expect(h.tx.wacrmPipelines.findFirst).toHaveBeenCalledWith({
            where: { id: input.pipelineId, accountId: input.accountId },
            select: { id: true },
        });
        expect(h.tx.wacrmPipelineStages.findFirst).toHaveBeenCalledWith({
            where: { id: input.stageId, pipelineId: input.pipelineId },
            select: { id: true },
        });
        expect(h.tx.wacrmDeals.updateMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    id: deal.id,
                    accountId: input.accountId,
                    pipelineId: input.pipelineId,
                    status: "open",
                    stageId: deal.stageId,
                }),
                data: expect.objectContaining({ stageId: input.stageId }),
            }),
        );
        expect(result).toMatchObject({
            id: deal.id,
            previousStageId: "stage-old",
            stageId: "stage-next",
            changed: true,
        });
    });

    it("refuses ambiguous open deals for a contact without changing either", async () => {
        h.tx.wacrmDeals.findMany.mockResolvedValue([
            deal,
            { ...deal, id: "deal-2" },
        ]);

        await expect(moveOpenDealToStage(input)).rejects.toThrow(
            "More than one open deal",
        );
        expect(h.tx.wacrmDeals.updateMany).not.toHaveBeenCalled();
    });

    it("refuses a stage from another pipeline", async () => {
        h.tx.wacrmPipelineStages.findFirst.mockResolvedValue(null);

        await expect(moveOpenDealToStage(input)).rejects.toThrow(
            "does not belong to the selected pipeline",
        );
        expect(h.tx.wacrmDeals.findMany).not.toHaveBeenCalled();
    });

    it("reports concurrent changes instead of overwriting them", async () => {
        h.tx.wacrmDeals.updateMany.mockResolvedValue({ count: 0 });

        await expect(moveOpenDealToStage(input)).rejects.toThrow(
            "changed while this automation was running",
        );
    });

    it("uses the deal ID supplied by a deal lifecycle event", async () => {
        await moveOpenDealToStage({ ...input, dealId: "deal-exact" });

        expect(h.tx.wacrmDeals.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    id: "deal-exact",
                    accountId: input.accountId,
                }),
            }),
        );
    });
});
