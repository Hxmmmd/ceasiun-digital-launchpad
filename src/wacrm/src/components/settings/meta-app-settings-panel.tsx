"use client";

import { useCallback, useEffect, useState } from "react";
import { getEnglish } from "@wacrm/lib/i18n/translate";

interface MetaSettings {
    appId: string;
    instagramAppId: string;
    publicAppOrigin: string;
    hasAppSecret: boolean;
    hasInstagramAppSecret: boolean;
    hasWebhookVerifyToken: boolean;
    encryptionReady: boolean;
    callbackUrl: string;
    webhookUrl: string;
    appSecretSource: "settings" | "environment" | "missing";
    instagramSecretSource: "settings" | "environment" | "shared" | "missing";
    webhookTokenSource: "settings" | "environment" | "missing";
}

const EMPTY_SETTINGS: MetaSettings = {
    appId: "",
    instagramAppId: "",
    publicAppOrigin: "",
    hasAppSecret: false,
    hasInstagramAppSecret: false,
    hasWebhookVerifyToken: false,
    encryptionReady: false,
    callbackUrl: "",
    webhookUrl: "",
    appSecretSource: "missing",
    instagramSecretSource: "missing",
    webhookTokenSource: "missing",
};

export function MetaAppSettingsPanel() {
    const t = getEnglish("Settings.channels");
    const [config, setConfig] = useState<MetaSettings>(EMPTY_SETTINGS);
    const [appId, setAppId] = useState("");
    const [appSecret, setAppSecret] = useState("");
    const [instagramAppId, setInstagramAppId] = useState("");
    const [instagramAppSecret, setInstagramAppSecret] = useState("");
    const [publicAppOrigin, setPublicAppOrigin] = useState("");
    const [webhookVerifyToken, setWebhookVerifyToken] = useState("");
    const [generatedWebhookToken, setGeneratedWebhookToken] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const loadConfig = useCallback(async () => {
        const response = await fetch("/crm/api/meta/app-config", {
            cache: "no-store",
        });
        const body = (await response.json()) as {
            config?: MetaSettings;
            error?: string;
        };
        if (!response.ok || !body.config)
            throw new Error(body.error || t("settingsLoadFailed"));
        setConfig(body.config);
        setAppId(body.config.appId);
        setInstagramAppId(body.config.instagramAppId);
        setPublicAppOrigin(body.config.publicAppOrigin);
    }, [t]);

    useEffect(() => {
        let active = true;
        void loadConfig()
            .catch((reason: unknown) => {
                if (active)
                    setError(
                        reason instanceof Error
                            ? reason.message
                            : t("settingsLoadFailed"),
                    );
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [loadConfig, t]);

    async function saveSettings(generateToken = false) {
        setSaving(true);
        setError("");
        setSuccess(false);
        setGeneratedWebhookToken("");
        try {
            const response = await fetch("/crm/api/meta/app-config", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    appId,
                    appSecret,
                    instagramAppId,
                    instagramAppSecret,
                    publicAppOrigin,
                    webhookVerifyToken,
                    ...(generateToken
                        ? { generateWebhookVerifyToken: true }
                        : {}),
                }),
            });
            const body = (await response.json()) as {
                error?: string;
                generatedWebhookVerifyToken?: string;
            };
            if (!response.ok)
                throw new Error(body.error || t("settingsSaveFailed"));
            setAppSecret("");
            setInstagramAppSecret("");
            setWebhookVerifyToken("");
            setGeneratedWebhookToken(body.generatedWebhookVerifyToken ?? "");
            await loadConfig();
            setSuccess(true);
        } catch (reason) {
            setError(
                reason instanceof Error
                    ? reason.message
                    : t("settingsSaveFailed"),
            );
        } finally {
            setSaving(false);
        }
    }

    const inputClass =
        "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30";
    const secretHint = (configured: boolean, source: string) =>
        configured
            ? t("secretSaved", {
                  source: t(
                      source === "settings"
                          ? "secretSourceSettings"
                          : source === "shared"
                            ? "secretSourceShared"
                            : "secretSourceEnvironment",
                  ),
              })
            : t("secretNotSet");

    return (
        <details className="rounded-2xl border border-border bg-card p-5">
            <summary className="cursor-pointer list-none text-base font-semibold text-foreground">
                {t("developerSettingsTitle")}
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {t("developerSettingsSummary")}
                </span>
            </summary>
            <p className="mt-3 max-w-3xl text-sm text-muted-foreground">
                {t("developerSettingsDescription")}
            </p>
            {!loading && !config.encryptionReady ? (
                <p
                    role="alert"
                    className="mt-4 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
                >
                    {t("encryptionNotReady")}
                </p>
            ) : null}
            <div className="mt-5 grid gap-4 md:grid-cols-2">
                <label className="text-sm font-medium text-foreground">
                    {t("metaAppId")}
                    <input
                        className={inputClass}
                        autoComplete="off"
                        maxLength={128}
                        value={appId}
                        onChange={(event) => setAppId(event.target.value)}
                    />
                </label>
                <label className="text-sm font-medium text-foreground">
                    {t("metaAppSecret")}
                    <input
                        className={inputClass}
                        type="password"
                        autoComplete="new-password"
                        maxLength={2048}
                        placeholder={
                            config.hasAppSecret
                                ? t("secretLeaveBlank")
                                : t("metaAppSecretPlaceholder")
                        }
                        value={appSecret}
                        onChange={(event) => setAppSecret(event.target.value)}
                    />
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                        {secretHint(
                            config.hasAppSecret,
                            config.appSecretSource,
                        )}
                    </span>
                </label>
                <label className="text-sm font-medium text-foreground">
                    {t("instagramAppIdOptional")}
                    <input
                        className={inputClass}
                        autoComplete="off"
                        maxLength={128}
                        value={instagramAppId}
                        onChange={(event) =>
                            setInstagramAppId(event.target.value)
                        }
                    />
                </label>
                <label className="text-sm font-medium text-foreground">
                    {t("instagramAppSecretOptional")}
                    <input
                        className={inputClass}
                        type="password"
                        autoComplete="new-password"
                        maxLength={2048}
                        placeholder={
                            config.hasInstagramAppSecret
                                ? t("secretLeaveBlank")
                                : t("metaAppSecretPlaceholder")
                        }
                        value={instagramAppSecret}
                        onChange={(event) =>
                            setInstagramAppSecret(event.target.value)
                        }
                    />
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                        {secretHint(
                            config.hasInstagramAppSecret,
                            config.instagramSecretSource,
                        )}
                    </span>
                </label>
                <label className="text-sm font-medium text-foreground md:col-span-2">
                    {t("publicAppOrigin")}
                    <input
                        className={inputClass}
                        type="url"
                        autoComplete="url"
                        placeholder="https://crm.yourcompany.com"
                        maxLength={255}
                        value={publicAppOrigin}
                        onChange={(event) =>
                            setPublicAppOrigin(event.target.value)
                        }
                    />
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                        {t("publicAppOriginHint")}
                    </span>
                </label>
                <label className="text-sm font-medium text-foreground md:col-span-2">
                    {t("webhookVerifyToken")}
                    <input
                        className={inputClass}
                        type="password"
                        autoComplete="new-password"
                        maxLength={512}
                        placeholder={
                            config.hasWebhookVerifyToken
                                ? t("secretLeaveBlank")
                                : t("webhookTokenGenerateHint")
                        }
                        value={webhookVerifyToken}
                        onChange={(event) =>
                            setWebhookVerifyToken(event.target.value)
                        }
                    />
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">
                        {secretHint(
                            config.hasWebhookVerifyToken,
                            config.webhookTokenSource,
                        )}
                    </span>
                </label>
            </div>
            {config.callbackUrl ? (
                <dl className="mt-5 grid gap-3 rounded-xl bg-muted/40 p-4 text-sm md:grid-cols-2">
                    <div>
                        <dt className="font-medium text-foreground">
                            {t("oauthCallbackUrl")}
                        </dt>
                        <dd className="mt-1 break-all font-mono text-xs text-muted-foreground">
                            {config.callbackUrl}
                        </dd>
                    </div>
                    <div>
                        <dt className="font-medium text-foreground">
                            {t("metaWebhookUrl")}
                        </dt>
                        <dd className="mt-1 break-all font-mono text-xs text-muted-foreground">
                            {config.webhookUrl}
                        </dd>
                    </div>
                </dl>
            ) : null}
            {generatedWebhookToken ? (
                <div
                    role="status"
                    className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm"
                >
                    <p className="font-medium text-foreground">
                        {t("generatedWebhookTokenTitle")}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {t("generatedWebhookTokenHint")}
                    </p>
                    <code className="mt-2 block select-all break-all rounded-lg bg-background p-3 font-mono text-xs">
                        {generatedWebhookToken}
                    </code>
                </div>
            ) : null}
            {error ? (
                <p role="alert" className="mt-4 text-sm text-destructive">
                    {error}
                </p>
            ) : null}
            {success ? (
                <p role="status" className="mt-4 text-sm text-foreground">
                    {t("settingsSaved")}
                </p>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-3">
                <button
                    type="button"
                    disabled={loading || saving || !config.encryptionReady}
                    onClick={() => void saveSettings()}
                    className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? t("settingsSaving") : t("saveMetaSettings")}
                </button>
                <button
                    type="button"
                    disabled={loading || saving || !config.encryptionReady}
                    onClick={() => void saveSettings(true)}
                    className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {t("generateWebhookToken")}
                </button>
            </div>
        </details>
    );
}
