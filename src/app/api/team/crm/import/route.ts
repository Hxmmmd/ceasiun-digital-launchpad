import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
    decryptPrivateBytes,
    encryptPrivateBytes,
} from "@/lib/private-user-data";
import { getCrmActor } from "@/lib/team-crm";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";

const recordSchema = z.record(z.string().max(100), z.unknown());
const importSchema = z.object({
    inquiries: z.array(recordSchema).max(200),
    clients: z.array(recordSchema).max(200),
    snapshot: z.unknown(),
});

function value(record: Record<string, unknown>, key: string, fallback = "") {
    return typeof record[key] === "string"
        ? String(record[key]).trim()
        : fallback;
}
function list(record: Record<string, unknown>, key: string) {
    return Array.isArray(record[key])
        ? record[key]
              .filter((item): item is string => typeof item === "string")
              .slice(0, 50)
        : [];
}

export async function GET() {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        if (!access.actor.canManageTeam)
            return NextResponse.json(
                {
                    error: "Only managers and administrators can access legacy archives.",
                },
                { status: 403 },
            );
        if (isDemoMode()) return NextResponse.json({ archives: [] }, { headers: { "Cache-Control": "private, no-store" } });
        const archives = await prisma.crmLegacyImport.findMany({
            where: { actorId: access.actor.id },
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(
            {
                archives: archives.map((archive) => ({
                    importedAt: archive.createdAt,
                    data: JSON.parse(
                        decryptPrivateBytes(archive.contents).toString("utf8"),
                    ) as unknown,
                })),
            },
            { headers: { "Cache-Control": "private, no-store" } },
        );
    } catch (error) {
        console.error("Unable to restore the encrypted CRM archive:", error);
        return NextResponse.json(
            { error: "The encrypted browser archive could not be opened." },
            { status: 500, headers: { "Cache-Control": "private, no-store" } },
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const access = await getCrmActor();
        if (access.response) return access.response;
        if (!access.actor.canManageTeam)
            return NextResponse.json(
                {
                    error: "Only managers and administrators can import legacy records.",
                },
                { status: 403 },
            );
        const rawBody = await request.text();
        if (Buffer.byteLength(rawBody, "utf8") > 3_000_000)
            return NextResponse.json(
                {
                    error: "This browser archive is too large to import (3 MB limit).",
                },
                { status: 413 },
            );
        let body: unknown = null;
        try {
            body = JSON.parse(rawBody);
        } catch {
            body = null;
        }
        const parsed = importSchema.safeParse(body);
        if (!parsed.success)
            return NextResponse.json(
                {
                    error:
                        parsed.error.issues[0]?.message ||
                        "Invalid legacy data.",
                },
                { status: 400 },
            );
        const data = parsed.data;
        const snapshot = JSON.stringify(data.snapshot);
        if (Buffer.byteLength(snapshot, "utf8") > 2_000_000)
            return NextResponse.json(
                {
                    error: "This browser archive is too large to import (2 MB limit).",
                },
                { status: 413 },
            );

        const importHash = createHash("sha256")
            .update(snapshot)
            .digest("hex")
            .slice(0, 24);
        const sourceKey = `legacy-browser-v1-${importHash}`;
        if (isDemoMode()) {
            const existing = await getDemoBusinessRepository().read();
            const knownKeys = new Set([...existing.inquiries.map((item) => item.legacyKey), ...existing.clients.map((item) => item.legacyKey)]);
            const incomingInquiries = data.inquiries.flatMap((record) => {
                const originalId = value(record, "id");
                const name = value(record, "name");
                const email = value(record, "email").toLowerCase();
                const legacyKey = `${access.actor.id}:inquiry:${originalId}`;
                if (!originalId || originalId.startsWith("demo-") || !name || !z.string().email().safeParse(email).success || knownKeys.has(legacyKey)) return [];
                knownKeys.add(legacyKey);
                return [{ id: crypto.randomUUID(), legacyKey, name, email, phone: value(record, "phone") || null, companyName: value(record, "company") || null, services: list(record, "services"), description: value(record, "notes", value(record, "projectType", "Legacy inquiry")) || "Legacy inquiry", status: ["New", "Under Review", "Contacted", "Quotation Sent", "Rejected"].includes(value(record, "status")) ? value(record, "status") : "New", assignedToId: null, createdAt: new Date(Date.parse(value(record, "created_at")) || Date.now()).toISOString() }];
            });
            const incomingClients = data.clients.flatMap((record) => {
                const originalId = value(record, "id");
                const name = value(record, "organizationName", value(record, "name"));
                const legacyKey = `${access.actor.id}:client:${originalId}`;
                if (!originalId || originalId.startsWith("cli-") || originalId.startsWith("demo-") || !name || knownKeys.has(legacyKey)) return [];
                knownKeys.add(legacyKey);
                const clientId = crypto.randomUUID();
                return [{ id: clientId, legacyKey, name, industry: value(record, "industry", "Digital services"), status: "Active", ownerId: access.actor.id, website: value(record, "website"), notes: value(record, "notes", "Imported browser client record."), contact: { id: crypto.randomUUID(), clientId, name: value(record, "contactPerson", value(record, "name", name)), email: value(record, "email"), phone: value(record, "phone"), title: value(record, "designation") } }];
            });
            await getDemoBusinessRepository().update((draft) => {
                draft.inquiries.push(...incomingInquiries);
                draft.clients.push(...incomingClients.map(({ contact: _contact, ...client }) => client));
                draft.contacts.push(...incomingClients.map((client) => client.contact));
            });
            return NextResponse.json({ importedInquiries: incomingInquiries.length, importedClients: incomingClients.length, duplicate: incomingInquiries.length + incomingClients.length === 0, archiveRetained: false, message: "The browser copy is unchanged. Export the demo workspace to keep a separate backup." }, { status: 201 });
        }
        const existingImport = await prisma.crmLegacyImport.findUnique({
            where: {
                actorId_sourceKey: { actorId: access.actor.id, sourceKey },
            },
            select: { id: true },
        });
        if (existingImport)
            return NextResponse.json(
                {
                    error: "These browser records were already imported.",
                    duplicate: true,
                },
                { status: 409 },
            );

        const encryptedSnapshot = encryptPrivateBytes(
            Buffer.from(snapshot, "utf8"),
        );
        const result = await prisma.$transaction(async (tx) => {
            let importedInquiries = 0;
            let importedClients = 0;
            for (const record of data.inquiries) {
                const originalId = value(record, "id");
                const name = value(record, "name");
                const email = value(record, "email").toLowerCase();
                if (
                    !originalId ||
                    originalId.startsWith("demo-") ||
                    !name ||
                    !z.string().email().safeParse(email).success
                )
                    continue;
                const legacyKey = `${access.actor.id}:inquiry:${originalId}`;
                const already = await tx.crmInquiry.findUnique({
                    where: { legacyKey },
                    select: { id: true },
                });
                if (already) continue;
                await tx.crmInquiry.create({
                    data: {
                        legacyKey,
                        name,
                        email,
                        phone: value(record, "phone") || null,
                        companyName: value(record, "company") || null,
                        source: "Legacy browser inquiry",
                        services: list(record, "services"),
                        serviceSelections: JSON.parse(
                            JSON.stringify(record.serviceSelections ?? {}),
                        ),
                        goals: list(record, "goals"),
                        situation: list(record, "situation"),
                        description:
                            value(
                                record,
                                "notes",
                                value(record, "projectType", "Legacy inquiry"),
                            ) || "Legacy inquiry",
                        timeline: value(record, "timeline") || null,
                        budget: value(record, "budget") || null,
                        projectType: value(record, "projectType") || null,
                        platforms: list(record, "platforms"),
                        contactMethod: value(record, "contactMethod") || null,
                        files: list(record, "files"),
                        status: [
                            "New",
                            "Under Review",
                            "Contacted",
                            "Quotation Sent",
                            "Rejected",
                        ].includes(value(record, "status"))
                            ? value(record, "status")
                            : "New",
                        internalNotes: value(record, "internalNotes") || null,
                        createdAt: Number.isNaN(
                            Date.parse(value(record, "created_at")),
                        )
                            ? new Date()
                            : new Date(value(record, "created_at")),
                    },
                });
                importedInquiries += 1;
            }
            for (const record of data.clients) {
                const originalId = value(record, "id");
                if (
                    !originalId ||
                    originalId.startsWith("cli-") ||
                    originalId.startsWith("demo-")
                )
                    continue;
                const legacyKey = `${access.actor.id}:client:${originalId}`;
                const already = await tx.crmClientAccount.findUnique({
                    where: { legacyKey },
                    select: { id: true },
                });
                if (already) continue;
                const name = value(
                    record,
                    "organizationName",
                    value(record, "name"),
                );
                if (!name) continue;
                const normalizedName = name.replace(/\s+/g, " ").toLowerCase();
                const organization = await tx.clientOrganization.upsert({
                    where: { normalizedName },
                    create: { name: name.replace(/\s+/g, " "), normalizedName },
                    update: {},
                });
                const email = value(record, "email").toLowerCase();
                let contactId: string | null = null;
                if (value(record, "contactPerson") || value(record, "name")) {
                    const contact = email
                        ? await tx.crmContact.findFirst({
                              where: { organizationId: organization.id, email },
                          })
                        : null;
                    const savedContact =
                        contact ||
                        (await tx.crmContact.create({
                            data: {
                                organizationId: organization.id,
                                name:
                                    value(
                                        record,
                                        "contactPerson",
                                        value(record, "name"),
                                    ) || name,
                                email: email || null,
                                phone: value(record, "phone") || null,
                                jobTitle: value(record, "designation") || null,
                                isPrimary: true,
                            },
                        }));
                    contactId = savedContact.id;
                }
                await tx.crmClientAccount.create({
                    data: {
                        legacyKey,
                        organizationId: organization.id,
                        primaryContactId: contactId,
                        ownerId: access.actor.id,
                        status:
                            value(record, "status") === "Completed"
                                ? "Completed"
                                : "Active",
                        clientSince: Number.isNaN(
                            Date.parse(value(record, "clientSince")),
                        )
                            ? new Date()
                            : new Date(value(record, "clientSince")),
                        notes: "Imported from this browser. Full encrypted source archive retained in CRM import history.",
                    },
                });
                importedClients += 1;
            }
            await tx.crmLegacyImport.create({
                data: {
                    actorId: access.actor.id,
                    sourceKey,
                    contents: encryptedSnapshot,
                },
            });
            await tx.crmAuditEvent.create({
                data: {
                    actorId: access.actor.id,
                    targetType: "LegacyImport",
                    targetId: sourceKey,
                    action: "legacy_records_imported",
                    summary: `Imported ${importedInquiries} inquiries and ${importedClients} client accounts; encrypted browser archive retained.`,
                },
            });
            return { importedInquiries, importedClients };
        });
        return NextResponse.json(
            { ...result, snapshotRetained: true },
            { status: 201 },
        );
    } catch (error) {
        console.error("Unable to import legacy CRM data:", error);
        return NextResponse.json(
            {
                error:
                    error instanceof Error &&
                    error.message.includes("Private account storage")
                        ? "Configure the private-data encryption key before importing this archive."
                        : "Legacy CRM data could not be imported.",
            },
            { status: 500 },
        );
    }
}

