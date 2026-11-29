import { NextResponse } from "next/server";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";
import {
    checkRateLimit,
    rateLimitResponse,
    RATE_LIMITS,
} from "@wacrm/lib/rate-limit";
import { previewBroadcastAudience } from "@wacrm/lib/marketing/broadcast-audience-preview";
import type { AudienceConfig } from "@wacrm/lib/broadcast-audience";

const UUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_FILTER_IDS = 500;
const MAX_CSV_ROWS = 20_000;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseAudience(value: unknown): AudienceConfig | null {
    if (!isRecord(value)) return null;
    const type = value.type;
    if (
        type !== "all" &&
        type !== "tags" &&
        type !== "custom_field" &&
        type !== "csv"
    )
        return null;

    const tagIds = value.tagIds;
    const excludeTagIds = value.excludeTagIds;
    if (
        tagIds !== undefined &&
        (!Array.isArray(tagIds) ||
            tagIds.length > MAX_FILTER_IDS ||
            !tagIds.every((id) => typeof id === "string" && UUID.test(id)))
    )
        return null;
    if (
        excludeTagIds !== undefined &&
        (!Array.isArray(excludeTagIds) ||
            excludeTagIds.length > MAX_FILTER_IDS ||
            !excludeTagIds.every(
                (id) => typeof id === "string" && UUID.test(id),
            ))
    )
        return null;
    if (type === "tags" && (!Array.isArray(tagIds) || tagIds.length === 0))
        return null;

    let customField: AudienceConfig["customField"];
    if (type === "custom_field") {
        if (!isRecord(value.customField)) return null;
        const field = value.customField;
        if (typeof field.fieldId !== "string" || !UUID.test(field.fieldId))
            return null;
        if (
            field.operator !== "is" &&
            field.operator !== "is_not" &&
            field.operator !== "contains"
        )
            return null;
        if (
            typeof field.value !== "string" ||
            field.value.length === 0 ||
            field.value.length > 500
        )
            return null;
        customField = {
            fieldId: field.fieldId,
            operator: field.operator,
            value: field.value,
        };
    }

    let csvContacts: AudienceConfig["csvContacts"];
    if (type === "csv") {
        if (
            !Array.isArray(value.csvContacts) ||
            value.csvContacts.length === 0 ||
            value.csvContacts.length > MAX_CSV_ROWS
        )
            return null;
        if (
            !value.csvContacts.every(
                (row) =>
                    isRecord(row) &&
                    typeof row.phone === "string" &&
                    row.phone.length <= 64,
            )
        )
            return null;
        csvContacts = value.csvContacts.map((row) => ({
            phone: (row as { phone: string }).phone,
        }));
    }

    return {
        type,
        ...(Array.isArray(tagIds) ? { tagIds: tagIds as string[] } : {}),
        ...(Array.isArray(excludeTagIds)
            ? { excludeTagIds: excludeTagIds as string[] }
            : {}),
        ...(customField ? { customField } : {}),
        ...(csvContacts ? { csvContacts } : {}),
    };
}

export async function POST(request: Request) {
    try {
        const { accountId, userId } = await requireRole("agent");
        const limit = checkRateLimit(
            `broadcast-preview:${userId}`,
            RATE_LIMITS.audiencePreview,
        );
        if (!limit.success) return rateLimitResponse(limit);

        const body: unknown = await request.json().catch(() => null);
        const audience = isRecord(body) ? parseAudience(body.audience) : null;
        if (!audience) {
            return NextResponse.json(
                { error: "Choose a valid broadcast audience." },
                { status: 400 },
            );
        }

        const preview = await previewBroadcastAudience(accountId, audience);
        return NextResponse.json(preview, {
            headers: { "Cache-Control": "private, no-store" },
        });
    } catch (error) {
        return toErrorResponse(error);
    }
}
