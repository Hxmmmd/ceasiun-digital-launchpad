import { beforeEach, describe, expect, it, vi } from "vitest";

const { prismaMock } = vi.hoisted(() => ({
    prismaMock: {
        _runtimeDataModel: {
            models: {
                WacrmMessages: {
                    fields: [
                        { name: "id", kind: "scalar", type: "String" },
                        {
                            name: "conversationId",
                            kind: "scalar",
                            type: "String",
                        },
                    ],
                },
                WacrmBroadcastRecipients: {
                    fields: [
                        { name: "id", kind: "scalar", type: "String" },
                        { name: "broadcastId", kind: "scalar", type: "String" },
                    ],
                },
                WacrmContacts: {
                    fields: [
                        { name: "id", kind: "scalar", type: "String" },
                        { name: "accountId", kind: "scalar", type: "String" },
                    ],
                },
            },
        },
        wacrmContacts: { findMany: vi.fn() },
        wacrmConversations: { findMany: vi.fn() },
        wacrmBroadcasts: { findMany: vi.fn() },
        wacrmPipelineStages: { findMany: vi.fn() },
        wacrmContactTags: { findMany: vi.fn() },
        wacrmTags: { findMany: vi.fn() },
        wacrmAutomations: { findMany: vi.fn() },
        user: { findMany: vi.fn() },
    },
}));

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));

import {
    attachSelectedRelations,
    prepareTenantQuery,
} from "@/lib/wacrm-prisma-data.server";
import type { PrismaQueryRequest } from "@wacrm/lib/prisma-data/query";

const accountIdentity = {
    accountId: "account-a",
    teamUserId: "user-a",
    teamRole: "owner",
    accountRole: "owner" as const,
    system: false,
};

describe("Prisma-backed embedded CRM relations", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        prismaMock.wacrmContacts.findMany.mockResolvedValue([]);
        prismaMock.wacrmConversations.findMany.mockResolvedValue([]);
        prismaMock.wacrmBroadcasts.findMany.mockResolvedValue([]);
        prismaMock.wacrmPipelineStages.findMany.mockResolvedValue([]);
        prismaMock.wacrmContactTags.findMany.mockResolvedValue([]);
        prismaMock.wacrmTags.findMany.mockResolvedValue([]);
        prismaMock.wacrmAutomations.findMany.mockResolvedValue([]);
        prismaMock.user.findMany.mockResolvedValue([]);
    });

    it("loads message conversation and contact embeds inside the current account and projects requested fields", async () => {
        prismaMock.wacrmConversations.findMany.mockResolvedValue([
            { id: "conversation-1", contactId: "contact-1" },
        ]);
        prismaMock.wacrmContacts.findMany.mockResolvedValue([
            {
                id: "contact-1",
                name: "Ayesha",
                phone: "+15550000001",
                email: "private@example.test",
            },
        ]);

        const result = await attachSelectedRelations(
            "messages",
            "id, conversation_id, conversations(contact_id, contacts(name, phone))",
            [{ id: "message-1", conversation_id: "conversation-1" }],
            accountIdentity,
        );

        expect(prismaMock.wacrmConversations.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    id: { in: ["conversation-1"] },
                    accountId: "account-a",
                },
            }),
        );
        expect(prismaMock.wacrmContacts.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: { in: ["contact-1"] }, accountId: "account-a" },
            }),
        );
        expect(result[0].conversations).toEqual({
            contact_id: "contact-1",
            contacts: { name: "Ayesha", phone: "+15550000001" },
        });
        expect(JSON.stringify(result)).not.toContain("private@example.test");
    });

    it("attaches only account-owned deal stages and embedded stage fields", async () => {
        prismaMock.wacrmPipelineStages.findMany.mockResolvedValue([
            {
                id: "stage-1",
                name: "Qualified",
                color: "#123456",
                pipelineId: "pipeline-1",
            },
        ]);

        const result = await attachSelectedRelations(
            "deals",
            "id, stage:pipeline_stages(name)",
            [{ id: "deal-1", stage_id: "stage-1" }],
            accountIdentity,
        );

        expect(prismaMock.wacrmPipelineStages.findMany).toHaveBeenCalledWith({
            where: {
                id: { in: ["stage-1"] },
                pipelines: { accountId: "account-a" },
            },
        });
        expect(result[0].stage).toEqual({ name: "Qualified" });
    });

    it("attaches contact tag embeds without returning unrequested tag fields", async () => {
        prismaMock.wacrmContactTags.findMany.mockResolvedValue([
            { contactId: "contact-1", tagId: "tag-1" },
        ]);
        prismaMock.wacrmTags.findMany.mockResolvedValue([
            {
                id: "tag-1",
                name: "VIP",
                color: "#abcdef",
                accountId: "account-a",
            },
        ]);

        const result = await attachSelectedRelations(
            "contacts",
            "id, contact_tags(tag_id, tags(name))",
            [{ id: "contact-1" }],
            accountIdentity,
        );

        expect(prismaMock.wacrmContactTags.findMany).toHaveBeenCalledWith({
            where: {
                contactId: { in: ["contact-1"] },
                contacts: { accountId: "account-a" },
            },
        });
        expect(prismaMock.wacrmTags.findMany).toHaveBeenCalledWith({
            where: { id: { in: ["tag-1"] }, accountId: "account-a" },
        });
        expect(result[0].contact_tags).toEqual([{ tags: { name: "VIP" } }]);
    });

    it("attaches automation log relations with workspace scoping", async () => {
        prismaMock.wacrmAutomations.findMany.mockResolvedValue([
            { id: "automation-1", name: "Welcome", accountId: "account-a" },
        ]);
        prismaMock.wacrmContacts.findMany.mockResolvedValue([
            { id: "contact-1", name: "Ayesha", phone: "+15550000001" },
        ]);

        const result = await attachSelectedRelations(
            "automation_logs",
            "id, automation:automations(name), contact:contacts(name, phone)",
            [
                {
                    id: "log-1",
                    automation_id: "automation-1",
                    contact_id: "contact-1",
                },
            ],
            accountIdentity,
        );

        expect(prismaMock.wacrmAutomations.findMany).toHaveBeenCalledWith(
            expect.objectContaining({
                where: { id: { in: ["automation-1"] }, accountId: "account-a" },
            }),
        );
        expect(result[0].automation).toEqual({ name: "Welcome" });
        expect(result[0].contact).toEqual({
            name: "Ayesha",
            phone: "+15550000001",
        });
    });

    it("resolves relation filters through account-owned conversations and broadcasts", async () => {
        prismaMock.wacrmConversations.findMany.mockResolvedValue([
            { id: "conversation-1" },
        ]);
        prismaMock.wacrmBroadcasts.findMany.mockResolvedValue([
            { id: "broadcast-1" },
        ]);
        const messagesRequest: PrismaQueryRequest = {
            table: "messages",
            action: "select",
            filters: [
                {
                    column: "conversations.account_id",
                    operator: "eq",
                    value: "account-a",
                },
            ],
            orders: [],
        };
        const recipientsRequest: PrismaQueryRequest = {
            table: "broadcast_recipients",
            action: "select",
            filters: [
                {
                    column: "broadcasts.account_id",
                    operator: "eq",
                    value: "account-a",
                },
            ],
            orders: [],
        };

        const messages = await prepareTenantQuery(
            messagesRequest,
            accountIdentity,
        );
        const recipients = await prepareTenantQuery(
            recipientsRequest,
            accountIdentity,
        );

        expect(messages.filters).toContainEqual({
            column: "conversationId",
            operator: "in",
            value: ["conversation-1"],
        });
        expect(recipients.filters).toContainEqual({
            column: "broadcastId",
            operator: "in",
            value: ["broadcast-1"],
        });
        expect(prismaMock.wacrmConversations.findMany).toHaveBeenCalledWith({
            where: { accountId: "account-a" },
            select: { id: true },
        });
        expect(prismaMock.wacrmBroadcasts.findMany).toHaveBeenCalledWith({
            where: { accountId: "account-a" },
            select: { id: true },
        });
    });

    it("scopes contact tag filters through account-owned contacts", async () => {
        prismaMock.wacrmContactTags.findMany.mockResolvedValue([
            { contactId: "contact-1" },
        ]);
        const request: PrismaQueryRequest = {
            table: "contacts",
            action: "select",
            filters: [
                { column: "tag_filter.tag_id", operator: "eq", value: "tag-1" },
            ],
            orders: [],
        };

        const prepared = await prepareTenantQuery(request, accountIdentity);

        expect(prismaMock.wacrmContactTags.findMany).toHaveBeenCalledWith({
            where: { tagId: "tag-1", contacts: { accountId: "account-a" } },
            select: { contactId: true },
        });
        expect(prepared.filters).toEqual([
            { column: "id", operator: "in", value: ["contact-1"] },
        ]);
    });
});
