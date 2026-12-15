"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, KeyRound } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useAuth } from "@wacrm/hooks/use-auth";
import { Button } from "@wacrm/components/ui/button";
import { Input } from "@wacrm/components/ui/input";
import { Label } from "@wacrm/components/ui/label";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@wacrm/components/ui/card";
import { getEnglish } from "@wacrm/lib/i18n/translate";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import {
    isPasswordPolicySatisfied,
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    PASSWORD_POLICY_ERROR,
} from "@/lib/password-policy";

export function PasswordForm() {
    const t = getEnglish("Settings.profile");
    const { profile } = useAuth();

    const [current, setCurrent] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [saving, setSaving] = useState(false);
    const [confirmError, setConfirmError] = useState<string | null>(null);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!profile?.email) {
            toast.error(t("cannotChangeNoEmail"));
            return;
        }
        if (!isPasswordPolicySatisfied(next)) {
            setConfirmError(PASSWORD_POLICY_ERROR);
            return;
        }
        if (next !== confirm) {
            setConfirmError(t("passwordMismatch"));
            return;
        }
        setConfirmError(null);
        setSaving(true);

        try {
            const { error } = await authClient.changePassword({
                currentPassword: current,
                newPassword: next,
                revokeOtherSessions: true,
            });
            if (error) {
                toast.error(
                    t("passwordUpdateFailed", { message: error.message }),
                );
                return;
            }

            setCurrent("");
            setNext("");
            setConfirm("");
            toast.success(t("passwordUpdated"));
        } catch (err) {
            const msg = err instanceof Error ? err.message : t("unknownError");
            toast.error(msg);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                    <KeyRound className="size-4 text-primary" />
                    {t("passwordTitle")}
                </CardTitle>
                <CardDescription className="text-muted-foreground">
                    {t("passwordDesc", { min: PASSWORD_MIN_LENGTH })}
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label
                            htmlFor="current-password"
                            className="text-foreground"
                        >
                            {t("currentPassword")}
                        </Label>
                        <Input
                            id="current-password"
                            type="password"
                            value={current}
                            onChange={(e) => setCurrent(e.target.value)}
                            autoComplete="current-password"
                            disabled={saving}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label
                                htmlFor="new-password"
                                className="text-foreground"
                            >
                                {t("newPassword")}
                            </Label>
                            <Input
                                id="new-password"
                                type="password"
                                value={next}
                                onChange={(e) => setNext(e.target.value)}
                                autoComplete="new-password"
                                minLength={PASSWORD_MIN_LENGTH}
                                maxLength={PASSWORD_MAX_LENGTH}
                                disabled={saving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label
                                htmlFor="confirm-password"
                                className="text-foreground"
                            >
                                {t("confirmPassword")}
                            </Label>
                            <Input
                                id="confirm-password"
                                type="password"
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                autoComplete="new-password"
                                minLength={PASSWORD_MIN_LENGTH}
                                maxLength={PASSWORD_MAX_LENGTH}
                                disabled={saving}
                                required
                            />
                        </div>
                    </div>

                    <PasswordRequirements password={next} />
                    <p className="text-xs text-muted-foreground">
                        You cannot reuse one of your last 10 passwords when
                        changing it.
                    </p>

                    {confirmError && (
                        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                            {confirmError}
                        </p>
                    )}

                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            disabled={
                                saving ||
                                !current ||
                                !next ||
                                !confirm ||
                                !isPasswordPolicySatisfied(next) ||
                                next !== confirm
                            }
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    {t("updating")}
                                </>
                            ) : (
                                t("updatePassword")
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
