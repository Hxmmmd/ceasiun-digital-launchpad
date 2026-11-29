"use client";

import { useEffect, useState } from "react";
import {
    countAudience,
    type AudienceConfig,
} from "@wacrm/lib/broadcast-audience";
import { createClient } from "@wacrm/lib/supabase/client";
import { MessageTemplate } from "@wacrm/types";
import { Button } from "@wacrm/components/ui/button";
import { Input } from "@wacrm/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@wacrm/components/ui/dialog";
import { ArrowLeft, Send, Loader2, Users, Save } from "lucide-react";
import { getEnglish } from "@wacrm/lib/i18n/translate";

interface Step4Props {
    name: string;
    onNameChange: (name: string) => void;
    marketingMessages: boolean;
    onMarketingMessagesChange: (enabled: boolean) => void;
    template: MessageTemplate;
    audience: AudienceConfig;
    onSend: () => void;
    onSchedule: (scheduledAt: string) => void;
    onSaveDraft?: () => void;
    onBack: () => void;
    isProcessing: boolean;
    progress: number;
}

export function Step4ScheduleSend({
    name,
    onNameChange,
    marketingMessages,
    onMarketingMessagesChange,
    template,
    audience,
    onSend,
    onSchedule,
    onSaveDraft,
    onBack,
    isProcessing,
    progress,
}: Step4Props) {
    const t = getEnglish("Broadcasts.wizard");
    const [showConfirm, setShowConfirm] = useState(false);
    const [estimatedReach, setEstimatedReach] = useState<number>(0);
    const [loadingReach, setLoadingReach] = useState(true);
    const [scheduledAt, setScheduledAt] = useState("");

    useEffect(() => {
        async function calculateReach() {
            setLoadingReach(true);
            try {
                setEstimatedReach(
                    (await countAudience(createClient(), audience)) ?? 0,
                );
            } catch {
                setEstimatedReach(0);
            } finally {
                setLoadingReach(false);
            }
        }

        calculateReach();
    }, [audience]);

    const audienceLabel =
        audience.type === "all"
            ? t("scheduleSend.audienceAll")
            : audience.type === "tags"
              ? t("scheduleSend.audienceTags")
              : audience.type === "csv"
                ? t("scheduleSend.audienceCsv")
                : t("scheduleSend.audienceField");

    const minScheduleTime = new Date(Date.now() + 60_000);
    const minScheduleValue = new Date(
        minScheduleTime.getTime() -
            minScheduleTime.getTimezoneOffset() * 60_000,
    )
        .toISOString()
        .slice(0, 16);

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-lg font-semibold text-foreground">
                    {t("scheduleSend.title")}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("scheduleSend.subtitle")}
                </p>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-border bg-card/50 p-4">
                <input
                    type="checkbox"
                    checked={marketingMessages}
                    onChange={(event) => onMarketingMessagesChange(event.target.checked)}
                    className="mt-1"
                />
                <span>
                    <span className="block text-sm font-medium text-foreground">{t("scheduleSend.useMarketingMessages")}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{t("scheduleSend.marketingMessagesNote")}</span>
                </span>
            </label>

            {/* Broadcast Name */}
            <div>
                <label className="mb-1.5 block text-sm font-medium text-foreground">
                    {t("scheduleSend.broadcastName")}
                </label>
                <Input
                    value={name}
                    onChange={(e) => onNameChange(e.target.value)}
                    placeholder={t("scheduleSend.broadcastNamePlaceholder")}
                    className="border-border bg-muted text-foreground placeholder:text-muted-foreground"
                />
            </div>

            <div className="rounded-xl border border-border bg-card/50 p-4">
                <label
                    className="mb-1.5 block text-sm font-medium text-foreground"
                    htmlFor="broadcast-scheduled-at"
                >
                    {t("scheduleSend.scheduleFor")}
                </label>
                <div className="flex flex-wrap items-center gap-3">
                    <Input
                        id="broadcast-scheduled-at"
                        type="datetime-local"
                        min={minScheduleValue}
                        value={scheduledAt}
                        onChange={(event) => setScheduledAt(event.target.value)}
                        className="max-w-sm border-border bg-muted text-foreground"
                    />
                    <Button
                        type="button"
                        onClick={() => onSchedule(scheduledAt)}
                        disabled={
                            !name.trim() ||
                            !scheduledAt ||
                            scheduledAt < minScheduleValue ||
                            isProcessing
                        }
                        className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                    >
                        <Send className="h-4 w-4" />
                        {t("scheduleSend.scheduleCampaign")}
                    </Button>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                    {t("scheduleSend.scheduleTimezoneNote")}
                </p>
            </div>

            {/* Summary Card */}
            <div className="rounded-xl border border-border bg-card/50 p-4 space-y-3">
                <p className="text-sm font-medium text-foreground">
                    {t("scheduleSend.summary")}
                </p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                        <p className="text-xs text-muted-foreground">
                            {t("scheduleSend.template")}
                        </p>
                        <p className="text-foreground">{template.name}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">
                            {t("scheduleSend.audience")}
                        </p>
                        <p className="text-foreground">{audienceLabel}</p>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">
                            {t("scheduleSend.estimatedReach")}
                        </p>
                        <div className="flex items-center gap-1.5">
                            {loadingReach ? (
                                <Loader2 className="h-3 w-3 animate-spin text-primary" />
                            ) : (
                                <>
                                    <Users className="h-3.5 w-3.5 text-primary" />
                                    <p className="font-medium text-foreground">
                                        {estimatedReach.toLocaleString()}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground">
                            {t("scheduleSend.language")}
                        </p>
                        <p className="text-foreground">
                            {template.language ?? "en_US"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Processing overlay */}
            {isProcessing && (
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                    <div className="mb-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                            <p className="text-sm font-medium text-foreground">
                                {t("scheduleSend.sending")}
                            </p>
                        </div>
                        <span className="text-xs font-medium text-primary">
                            {progress}%
                        </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-muted">
                        <div
                            className="h-1.5 rounded-full bg-primary transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <Button
                    variant="outline"
                    onClick={onBack}
                    disabled={isProcessing}
                    className="border-border text-muted-foreground"
                >
                    <ArrowLeft className="h-4 w-4" />
                    {t("back")}
                </Button>

                <div className="flex items-center gap-2">
                    {onSaveDraft && (
                        <Button
                            variant="outline"
                            onClick={onSaveDraft}
                            disabled={!name.trim() || isProcessing}
                            className="border-border text-muted-foreground hover:bg-muted disabled:opacity-50"
                        >
                            <Save className="h-4 w-4" />
                            {t("scheduleSend.saveDraft")}
                        </Button>
                    )}

                    <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
                        <DialogTrigger
                            render={
                                <Button
                                    disabled={!name.trim() || isProcessing}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                />
                            }
                        >
                            <Send className="h-4 w-4" />
                            {t("scheduleSend.sendNow")}
                        </DialogTrigger>
                        <DialogContent className="border-border bg-popover sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle className="text-popover-foreground">
                                    {t("scheduleSend.confirmTitle")}
                                </DialogTitle>
                                <DialogDescription className="text-muted-foreground">
                                    {t.rich("scheduleSend.confirmDesc", {
                                        count: estimatedReach,
                                        template: template.name,
                                        b: (chunks) => (
                                            <span className="font-medium text-popover-foreground">
                                                {chunks}
                                            </span>
                                        ),
                                    })}
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowConfirm(false)}
                                    className="border-border text-muted-foreground"
                                >
                                    {t("cancel")}
                                </Button>
                                <Button
                                    onClick={() => {
                                        setShowConfirm(false);
                                        onSend();
                                    }}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                    <Send className="h-4 w-4" />
                                    {t("scheduleSend.sendNow")}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
        </div>
    );
}
