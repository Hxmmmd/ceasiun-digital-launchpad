"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AuthProvider } from "@wacrm/hooks/use-auth";
import { AccountAccessAlert } from "@wacrm/components/layout/account-access-alert";
import { PresenceHeartbeat } from "@wacrm/components/presence/presence-heartbeat";
import { BrowserNotificationsListener } from "@wacrm/components/notifications/browser-notifications-listener";
import { ThemeProvider } from "@wacrm/hooks/use-theme";
import { ThemedToaster } from "@wacrm/components/themed-toaster";
import { LoaderCircle } from "lucide-react";

/** Mount WACRM's account context and headless integrations inside the host shell. */
export function CustomerOperationsProviders({
    children,
}: {
    children: ReactNode;
}) {
    const pathname = usePathname();
    const isInvitationRoute = pathname.includes("/join/");
    const [status, setStatus] = useState<"linking" | "ready" | "error">("linking");
    const [message, setMessage] = useState("");

    useEffect(() => {
        if (isInvitationRoute) return;
        let active = true;
        let lastConnectAt = 0;
        const connect = async (establishSession = false, force = false) => {
            if (!force && Date.now() - lastConnectAt < 60_000) return;
            lastConnectAt = Date.now();
            try {
                const response = await fetch(
                    establishSession ? "/api/team/wacrm/session" : "/api/team/wacrm/authorize",
                    {
                    method: "POST",
                    cache: "no-store",
                    },
                );
                const result = (await response.json()) as { error?: string };
                if (!response.ok) throw new Error(result.error || "CRM access could not be verified.");
                if (active) setStatus("ready");
            } catch (error: unknown) {
                if (!active) return;
                setMessage(error instanceof Error ? error.message : "CRM access could not be verified.");
                setStatus("error");
            }
        };
        void connect(true, true);
        const timer = window.setInterval(() => {
            if (document.visibilityState === "visible") void connect();
        }, 4 * 60_000);
        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") void connect();
        };
        document.addEventListener("visibilitychange", onVisibilityChange);
        return () => {
            active = false;
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", onVisibilityChange);
        };
    }, [isInvitationRoute]);

    if (isInvitationRoute) return children;

    if (status === "linking") {
        return (
            <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                Connecting your Team account to Customer Operations…
            </div>
        );
    }

    if (status === "error") {
        return (
            <section className="mx-auto mt-10 max-w-xl rounded-xl border border-amber-500/30 bg-amber-500/5 p-6 text-sm">
                <h1 className="text-base font-semibold">Customer Operations access unavailable</h1>
                <p className="mt-2 text-muted-foreground">{message}</p>
                <p className="mt-2 text-muted-foreground">
                    Access requires an active Team account linked to a confirmed WhatsApp CRM email and an account role within your Team role.
                </p>
            </section>
        );
    }

    return (
        <ThemeProvider>
            <AuthProvider>
                <PresenceHeartbeat />
                <BrowserNotificationsListener />
                <AccountAccessAlert />
                {children}
                <ThemedToaster />
            </AuthProvider>
        </ThemeProvider>
    );
}
