import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { requireRole, toErrorResponse } from "@wacrm/lib/auth/account";
import {
    encrypt,
    isEncryptionKeyConfigured,
} from "@wacrm/lib/whatsapp/encryption";
import { MetaOAuthConfigurationError } from "@wacrm/lib/meta/oauth-config";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
    "Cache-Control": "private, no-store",
    "Referrer-Policy": "no-referrer",
};

const FIELD_NAMES = [
    "appId",
    "appSecret",
    "instagramAppId",
    "instagramAppSecret",
    "publicAppOrigin",
    "webhookVerifyToken",
] as const;

type ConfigField = (typeof FIELD_NAMES)[number];

function json(body: unknown, status = 200) {
    return NextResponse.json(body, { status, headers: PRIVATE_HEADERS });
}

function normalizedString(
    value: unknown,
    field: string,
    maxLength: number,
): string | null | undefined {
    if (value === undefined) return undefined;
    if (value === null || value === "") return null;
    if (typeof value !== "string")
        throw new MetaOAuthConfigurationError(`${field} must be text.`);
    const normalized = value.trim();
    if (normalized.length > maxLength || /[\r\n\0]/.test(normalized)) {
        throw new MetaOAuthConfigurationError(
            `${field} is too long or contains invalid characters.`,
        );
    }
    return normalized || null;
}

function normalizedOrigin(value: unknown): string | null | undefined {
    const normalized = normalizedString(value, "Public CRM origin", 255);
    if (!normalized) return normalized;
    let url: URL;
    try {
        url = new URL(normalized);
    } catch {
        throw new MetaOAuthConfigurationError(
            "Public CRM origin must be a complete HTTPS origin, such as https://crm.yourcompany.com.",
        );
    }
    const localHttp =
        url.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(url.hostname);
    if (
        (url.protocol !== "https:" && !localHttp) ||
        url.username ||
        url.password ||
        url.pathname !== "/" ||
        url.search ||
        url.hash
    ) {
        throw new MetaOAuthConfigurationError(
            "Public CRM origin must contain only an HTTPS origin. Localhost HTTP is allowed for development.",
        );
    }
    return url.origin;
}

function assertPlainObject(
    value: unknown,
): asserts value is Record<string, unknown> {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new MetaOAuthConfigurationError(
            "Settings payload must be an object.",
        );
    }
}

function publicOriginFromEnvironment() {
    try {
        const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
        if (!value) return null;
        const url = new URL(value);
        if (/(^|\.)example\.com$/i.test(url.hostname)) return null;
        if (
            url.protocol !== "https:" &&
            !(
                url.protocol === "http:" &&
                ["localhost", "127.0.0.1"].includes(url.hostname)
            )
        )
            return null;
        return url.origin;
    } catch {
        return null;
    }
}

export async function GET() {
    try {
        const { accountId } = await requireRole("admin");
        const config = await prisma.wacrmMetaAppConfig.findUnique({
            where: { accountId },
        });
        const publicAppOrigin =
            config?.publicAppOrigin ?? publicOriginFromEnvironment();
        return json({
            config: {
                appId: config?.appId ?? process.env.META_APP_ID?.trim() ?? "",
                instagramAppId:
                    config?.instagramAppId ??
                    process.env.META_INSTAGRAM_APP_ID?.trim() ??
                    "",
                publicAppOrigin: publicAppOrigin ?? "",
                hasAppSecret:
                    !!config?.appSecretEncrypted ||
                    !!process.env.META_APP_SECRET?.trim(),
                hasInstagramAppSecret:
                    !!config?.instagramAppSecretEncrypted ||
                    !!process.env.META_INSTAGRAM_APP_SECRET?.trim(),
                hasWebhookVerifyToken:
                    !!config?.webhookVerifyTokenEncrypted ||
                    !!process.env.META_WEBHOOK_VERIFY_TOKEN?.trim(),
                encryptionReady: isEncryptionKeyConfigured(),
                callbackUrl:
                    process.env.META_OAUTH_REDIRECT_URI?.trim() ||
                    (publicAppOrigin
                        ? new URL(
                              "/crm/api/meta/oauth/callback",
                              publicAppOrigin,
                          ).toString()
                        : ""),
                webhookUrl: publicAppOrigin
                    ? new URL(
                          "/crm/api/meta/webhooks",
                          publicAppOrigin,
                      ).toString()
                    : "",
                appSecretSource: config?.appSecretEncrypted
                    ? "settings"
                    : process.env.META_APP_SECRET?.trim()
                      ? "environment"
                      : "missing",
                instagramSecretSource: config?.instagramAppSecretEncrypted
                    ? "settings"
                    : process.env.META_INSTAGRAM_APP_SECRET?.trim()
                      ? "environment"
                      : process.env.META_APP_SECRET?.trim()
                        ? "shared"
                        : "missing",
                webhookTokenSource: config?.webhookVerifyTokenEncrypted
                    ? "settings"
                    : process.env.META_WEBHOOK_VERIFY_TOKEN?.trim()
                      ? "environment"
                      : "missing",
            },
        });
    } catch (error) {
        if (error instanceof MetaOAuthConfigurationError)
            return json({ error: error.message }, 400);
        const response = toErrorResponse(error);
        response.headers.set("Cache-Control", PRIVATE_HEADERS["Cache-Control"]);
        response.headers.set(
            "Referrer-Policy",
            PRIVATE_HEADERS["Referrer-Policy"],
        );
        return response;
    }
}

export async function PUT(request: Request) {
    try {
        const { accountId } = await requireRole("admin");
        let body: unknown;
        try {
            body = await request.json();
        } catch {
            return json({ error: "Settings payload must be valid JSON." }, 400);
        }
        assertPlainObject(body);
        if (
            Object.keys(body).some(
                (key) =>
                    ![...FIELD_NAMES, "generateWebhookVerifyToken"].includes(
                        key as ConfigField | "generateWebhookVerifyToken",
                    ),
            )
        ) {
            return json(
                { error: "Settings payload contains an unsupported field." },
                400,
            );
        }
        if (!isEncryptionKeyConfigured()) {
            return json(
                {
                    error: "Server token encryption is not configured. Set a valid 64-character hexadecimal ENCRYPTION_KEY first.",
                },
                503,
            );
        }

        const appId = normalizedString(body.appId, "Meta App ID", 128);
        const instagramAppId = normalizedString(
            body.instagramAppId,
            "Instagram App ID",
            128,
        );
        const publicAppOrigin = normalizedOrigin(body.publicAppOrigin);
        const appSecret = normalizedString(
            body.appSecret,
            "Meta App Secret",
            2048,
        );
        const instagramAppSecret = normalizedString(
            body.instagramAppSecret,
            "Instagram App Secret",
            2048,
        );
        let webhookVerifyToken = normalizedString(
            body.webhookVerifyToken,
            "Webhook verify token",
            512,
        );
        if (body.generateWebhookVerifyToken === true) {
            webhookVerifyToken = randomBytes(32).toString("base64url");
        } else if (
            body.generateWebhookVerifyToken !== undefined &&
            body.generateWebhookVerifyToken !== false
        ) {
            throw new MetaOAuthConfigurationError(
                "Generate webhook verify token must be a boolean.",
            );
        }
        if (appId && !/^[A-Za-z0-9._-]+$/.test(appId))
            throw new MetaOAuthConfigurationError(
                "Meta App ID contains unsupported characters.",
            );
        if (instagramAppId && !/^[A-Za-z0-9._-]+$/.test(instagramAppId))
            throw new MetaOAuthConfigurationError(
                "Instagram App ID contains unsupported characters.",
            );

        const create: Record<string, unknown> = { accountId };
        const update: Record<string, unknown> = {};
        const assign = (field: string, value: unknown) => {
            if (value !== undefined) {
                create[field] = value;
                update[field] = value;
            }
        };
        assign("appId", appId);
        assign("instagramAppId", instagramAppId);
        assign("publicAppOrigin", publicAppOrigin);
        if (appSecret) assign("appSecretEncrypted", encrypt(appSecret));
        if (instagramAppSecret)
            assign("instagramAppSecretEncrypted", encrypt(instagramAppSecret));
        if (webhookVerifyToken) {
            assign(
                "webhookVerifyTokenHash",
                createHash("sha256").update(webhookVerifyToken).digest("hex"),
            );
            assign("webhookVerifyTokenEncrypted", encrypt(webhookVerifyToken));
        }

        await prisma.wacrmMetaAppConfig.upsert({
            where: { accountId },
            create: create as never,
            update: update as never,
        });
        return json({
            saved: true,
            generatedWebhookVerifyToken:
                body.generateWebhookVerifyToken === true
                    ? webhookVerifyToken
                    : undefined,
        });
    } catch (error) {
        if (error instanceof MetaOAuthConfigurationError)
            return json({ error: error.message }, 400);
        const response = toErrorResponse(error);
        response.headers.set("Cache-Control", PRIVATE_HEADERS["Cache-Control"]);
        response.headers.set(
            "Referrer-Policy",
            PRIVATE_HEADERS["Referrer-Policy"],
        );
        return response;
    }
}
