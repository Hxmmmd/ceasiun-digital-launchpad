import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
    contacts: [] as Array<{ id: string; phoneNormalized: string | null }>,
    tagLinks: [] as Array<{ contactId: string }>,
    excludedLinks: [] as Array<{ contactId: string }>,
    consents: new Map<
        string,
        { channel: "whatsapp"; status: "granted" | "revoked"; occurredAt: Date }
    >(),
    contactQueryArgs: [] as unknown[],
    tagQueryArgs: [] as unknown[],
}));

vi.mock("@/lib/prisma", () => ({
    prisma: {
        wacrmContacts: {
            findMany: vi.fn(
                async (args: { where?: Record<string, unknown> }) => {
                    h.contactQueryArgs.push(args);
                    const where = args.where ?? {};
                    if (
                        where.phoneNormalized &&
                        typeof where.phoneNormalized === "object"
                    ) {
                        const keys = (where.phoneNormalized as { in: string[] })
                            .in;
                        return h.contacts.filter(
                            (contact) =>
                                contact.phoneNormalized &&
                                keys.includes(contact.phoneNormalized),
                        );
                    }
                    if (where.id && typeof where.id === "object") {
                        const ids = (where.id as { in: string[] }).in;
                        return h.contacts.filter((contact) =>
                            ids.includes(contact.id),
                        );
                    }
                    return h.contacts;
                },
            ),
        },
        wacrmContactTags: {
            findMany: vi.fn(
                async (args: { where?: { tagId?: { in?: string[] } } }) => {
                    h.tagQueryArgs.push(args);
                    return args.where?.tagId?.in?.includes("exclude-tag")
                        ? h.excludedLinks
                        : h.tagLinks;
                },
            ),
        },
        wacrmContactCustomValues: { findMany: vi.fn(async () => []) },
    },
}));

vi.mock("./consent", () => ({
    loadLatestMarketingConsents: vi.fn(async () => h.consents),
}));

import { previewBroadcastAudience } from "./broadcast-audience-preview";

describe("WhatsApp broadcast audience preview", () => {
    beforeEach(() => {
        h.contacts = [
            { id: "contact-1", phoneNormalized: "14155550101" },
            { id: "contact-2", phoneNormalized: "14155550102" },
            { id: "contact-3", phoneNormalized: null },
        ];
        h.tagLinks = [];
        h.excludedLinks = [];
        h.consents = new Map([
            [
                "contact-1:whatsapp",
                {
                    channel: "whatsapp",
                    status: "granted",
                    occurredAt: new Date(),
                },
            ],
            [
                "contact-2:whatsapp",
                {
                    channel: "whatsapp",
                    status: "granted",
                    occurredAt: new Date(),
                },
            ],
            [
                "contact-3:whatsapp",
                {
                    channel: "whatsapp",
                    status: "revoked",
                    occurredAt: new Date(),
                },
            ],
        ]);
        h.contactQueryArgs = [];
        h.tagQueryArgs = [];
    });

    it("excludes selected tags and requires both current consent and a valid phone", async () => {
        h.excludedLinks = [{ contactId: "contact-2" }];

        await expect(
            previewBroadcastAudience("account-1", {
                type: "all",
                excludeTagIds: ["exclude-tag"],
            }),
        ).resolves.toEqual({
            totalCount: 2,
            eligibleCount: 1,
            ineligibleCount: 1,
            unmatchedCount: 0,
        });
        expect(h.contactQueryArgs[0]).toMatchObject({
            where: { accountId: "account-1" },
        });
        expect(h.tagQueryArgs[0]).toMatchObject({
            where: { tagId: { in: ["exclude-tag"] } },
        });
    });

    it("counts CSV numbers with no existing account contact as ineligible without creating them", async () => {
        await expect(
            previewBroadcastAudience("account-1", {
                type: "csv",
                csvContacts: [
                    { phone: "+1 415 555 0101" },
                    { phone: "+1 415 555 0199" },
                ],
            }),
        ).resolves.toEqual({
            totalCount: 2,
            eligibleCount: 1,
            ineligibleCount: 1,
            unmatchedCount: 1,
        });
        expect(h.contactQueryArgs[0]).toMatchObject({
            where: {
                accountId: "account-1",
                phoneNormalized: { in: ["14155550101", "14155550199"] },
            },
        });
    });
});
