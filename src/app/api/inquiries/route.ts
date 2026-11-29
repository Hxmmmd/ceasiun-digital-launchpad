import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "../../../../generated/prisma/client";
import { getClientKey, rateLimit } from "@/invoify/lib/server/rateLimit";
import { prisma } from "@/lib/prisma";
import { isDemoMode } from "@/lib/business-data-mode";
import { getDemoBusinessRepository } from "@/lib/business-repository";
import { randomUUID } from "node:crypto";

const inquiryInput = z.object({
    submissionKey: z.string().uuid(),
    name: z.string().trim().min(1).max(160),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().max(50).optional().default(""),
    company: z.string().trim().max(200).optional().default(""),
    country: z.string().trim().max(120).optional().default(""),
    services: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
    serviceSelections: z.record(z.string().max(120), z.unknown()).default({}),
    goals: z.array(z.string().trim().max(200)).max(50).default([]),
    situation: z.array(z.string().trim().max(200)).max(50).default([]),
    timeline: z.string().trim().max(200).optional().default(""),
    budget: z.string().trim().max(200).optional().default(""),
    projectType: z.string().trim().max(500).optional().default(""),
    platforms: z.array(z.string().trim().max(120)).max(30).default([]),
    notes: z.string().trim().min(1).max(10_000),
    contactMethod: z.string().trim().max(80).optional().default("Email"),
    files: z.array(z.string().trim().max(250)).max(20).default([]),
});

export async function POST(request: NextRequest) {
    const limit = rateLimit(
        `public-inquiry:${getClientKey(request)}`,
        8,
        10 * 60_000,
    );
    if (!limit.allowed) {
        return NextResponse.json(
            { error: "Too many submissions. Please try again shortly." },
            {
                status: 429,
                headers: { "Retry-After": String(limit.retryAfterSeconds) },
            },
        );
    }
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > 100_000)
        return NextResponse.json(
            { error: "The inquiry is too large to submit." },
            { status: 413 },
        );
    const parsed = inquiryInput.safeParse(parseJson(rawBody));
    if (!parsed.success) {
        return NextResponse.json(
            {
                error:
                    parsed.error.issues[0]?.message ||
                    "Check the inquiry details.",
            },
            { status: 400 },
        );
    }
    const data = parsed.data;
    if (isDemoMode()) {
        const existing = (await getDemoBusinessRepository().read()).inquiries.find((item) => item.submissionKey === data.submissionKey);
        if (existing) return NextResponse.json({ inquiry: { id: existing.id, status: existing.status, createdAt: existing.createdAt }, duplicate: true });
        const inquiry = { id: randomUUID(), submissionKey: data.submissionKey, name: data.name, email: data.email.toLowerCase(), phone: data.phone || null, companyName: data.company || null, country: data.country || null, services: data.services, serviceSelections: data.serviceSelections, goals: data.goals, situation: data.situation, description: data.notes, timeline: data.timeline || null, budget: data.budget || null, projectType: data.projectType || null, platforms: data.platforms, contactMethod: data.contactMethod || null, files: data.files, status: "New", internalNotes: "", assignedToId: null, createdAt: new Date().toISOString() };
        await getDemoBusinessRepository().update((draft) => { draft.inquiries.push(inquiry); draft.auditEvents.push({ id: randomUUID(), actorId: "public", action: "inquiry.submitted", targetType: "Inquiry", targetId: inquiry.id, createdAt: new Date().toISOString() }); });
        return NextResponse.json({ inquiry: { id: inquiry.id, status: inquiry.status, createdAt: inquiry.createdAt }, duplicate: false }, { status: 201 });
    }
    const existing = await prisma.crmInquiry.findUnique({
        where: { submissionKey: data.submissionKey },
        select: { id: true, status: true, createdAt: true },
    });
    if (existing) {
        return NextResponse.json({
            inquiry: {
                id: existing.id,
                status: existing.status,
                createdAt: existing.createdAt,
            },
            duplicate: true,
        });
    }
    try {
        const inquiry = await prisma.crmInquiry.create({
            data: {
                submissionKey: data.submissionKey,
                name: data.name,
                email: data.email.toLowerCase(),
                phone: data.phone || null,
                companyName: data.company || null,
                country: data.country || null,
                services: data.services,
                serviceSelections: JSON.parse(
                    JSON.stringify(data.serviceSelections),
                ) as Prisma.InputJsonValue,
                goals: data.goals,
                situation: data.situation,
                description: data.notes,
                timeline: data.timeline || null,
                budget: data.budget || null,
                projectType: data.projectType || null,
                platforms: data.platforms,
                contactMethod: data.contactMethod || null,
                files: data.files,
            },
            select: { id: true, status: true, createdAt: true },
        });
        return NextResponse.json(
            { inquiry, duplicate: false },
            { status: 201 },
        );
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            const duplicate = await prisma.crmInquiry.findUnique({
                where: { submissionKey: data.submissionKey },
                select: { id: true, status: true, createdAt: true },
            });
            if (duplicate)
                return NextResponse.json({
                    inquiry: duplicate,
                    duplicate: true,
                });
        }
        console.error("Unable to save public inquiry:", error);
        return NextResponse.json(
            { error: "Your inquiry could not be saved. Please try again." },
            { status: 500 },
        );
    }
}

function parseJson(value: string) {
    try {
        return JSON.parse(value) as unknown;
    } catch {
        return null;
    }
}

