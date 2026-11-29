import "server-only";

import { prisma } from "@/lib/prisma";
import { normalizeKey } from "@wacrm/lib/contacts/dedupe";
import { isValidE164 } from "@wacrm/lib/whatsapp/phone-utils";
import type { AudienceConfig } from "@wacrm/lib/broadcast-audience";
import { loadLatestMarketingConsents } from "./consent";

export interface BroadcastAudiencePreview {
    totalCount: number;
    eligibleCount: number;
    ineligibleCount: number;
    unmatchedCount: number;
}

async function resolveAudienceContactIds(
    accountId: string,
    audience: AudienceConfig,
): Promise<{ contactIds: string[]; unmatchedCount: number }> {
    let contactIds: string[];
    let unmatchedCount = 0;

    if (audience.type === "all") {
        const contacts = await prisma.wacrmContacts.findMany({
            where: { accountId },
            select: { id: true },
        });
        contactIds = contacts.map((contact) => contact.id);
    } else if (audience.type === "tags") {
        const tagIds = [...new Set(audience.tagIds ?? [])];
        if (!tagIds.length) return { contactIds: [], unmatchedCount };
        const links = await prisma.wacrmContactTags.findMany({
            where: {
                tagId: { in: tagIds },
                tags: { is: { accountId } },
                contacts: { is: { accountId } },
            },
            select: { contactId: true },
        });
        contactIds = [...new Set(links.map((link) => link.contactId))];
    } else if (audience.type === "custom_field") {
        const filter = audience.customField;
        if (!filter?.fieldId || !filter.value)
            return { contactIds: [], unmatchedCount };
        const value =
            filter.operator === "is"
                ? { equals: filter.value }
                : filter.operator === "is_not"
                  ? { not: filter.value }
                  : { contains: filter.value, mode: "insensitive" as const };
        const matches = await prisma.wacrmContactCustomValues.findMany({
            where: {
                customFieldId: filter.fieldId,
                custom_fields: { is: { accountId } },
                contacts: { is: { accountId } },
                value,
            },
            select: { contactId: true },
        });
        contactIds = [...new Set(matches.map((match) => match.contactId))];
    } else {
        const phoneByKey = new Map<string, string>();
        for (const row of audience.csvContacts ?? []) {
            const key = normalizeKey(row.phone);
            if (key && !phoneByKey.has(key)) phoneByKey.set(key, row.phone);
        }
        const keys = [...phoneByKey.keys()];
        if (!keys.length) return { contactIds: [], unmatchedCount };

        const contacts = await prisma.wacrmContacts.findMany({
            where: { accountId, phoneNormalized: { in: keys } },
            select: { id: true, phoneNormalized: true },
        });
        const foundKeys = new Set(
            contacts
                .map((contact) => contact.phoneNormalized)
                .filter((key): key is string => Boolean(key)),
        );
        contactIds = contacts.map((contact) => contact.id);
        unmatchedCount = keys.filter((key) => !foundKeys.has(key)).length;
    }

    const excludedTagIds = [...new Set(audience.excludeTagIds ?? [])];
    if (excludedTagIds.length) {
        const excludedLinks = await prisma.wacrmContactTags.findMany({
            where: {
                tagId: { in: excludedTagIds },
                tags: { is: { accountId } },
                contacts: { is: { accountId } },
            },
            select: { contactId: true },
        });
        const excludedIds = new Set(
            excludedLinks.map((link) => link.contactId),
        );
        contactIds = contactIds.filter((id) => !excludedIds.has(id));
    }

    return { contactIds: [...new Set(contactIds)], unmatchedCount };
}

export async function previewBroadcastAudience(
    accountId: string,
    audience: AudienceConfig,
): Promise<BroadcastAudiencePreview> {
    const { contactIds, unmatchedCount } = await resolveAudienceContactIds(
        accountId,
        audience,
    );
    const [consents, contacts] = await Promise.all([
        loadLatestMarketingConsents(accountId, contactIds),
        contactIds.length
            ? prisma.wacrmContacts.findMany({
                  where: { accountId, id: { in: contactIds } },
                  select: { id: true, phoneNormalized: true },
              })
            : Promise.resolve([]),
    ]);
    const phoneByContactId = new Map(
        contacts.map((contact) => [contact.id, contact.phoneNormalized]),
    );
    const eligibleCount = contactIds.filter(
        (contactId) =>
            consents.get(`${contactId}:whatsapp`)?.status === "granted" &&
            isValidE164(phoneByContactId.get(contactId) ?? ""),
    ).length;
    const totalCount = contactIds.length + unmatchedCount;

    return {
        totalCount,
        eligibleCount,
        ineligibleCount: totalCount - eligibleCount,
        unmatchedCount,
    };
}
