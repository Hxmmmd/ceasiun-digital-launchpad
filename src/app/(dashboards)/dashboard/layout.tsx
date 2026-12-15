export const dynamic = "force-dynamic";
import "./styles.css";
import "@/app/(dashboards)/crm/embedded-theme.css";
import { AppDashboardShell } from "./DashboardShell";
import { getUserManagementActor } from "@/lib/team-user-management";
import { ClientManagementProvider } from "./clients/ClientManagementProvider";
import { redirect } from "next/navigation";
import {
    getDashboardSession,
    hasInternalDashboardRole,
} from "@/lib/dashboard-auth.server";
import { resolvePrimaryRole } from "@/lib/application-roles";

export const metadata = {
    title: "Dashboard | Ceasiun",
    description: "Ceasiun business dashboard and workspace",
};

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getDashboardSession();
    if (!session) redirect("/auth");
    if (session.user.mustChangePassword && !session.user.isBootstrapAdmin)
        redirect("/auth/change-password");
    if (!session.user.twoFactorEnabled) redirect("/auth");
    const primaryRole = resolvePrimaryRole(session.user);
    if (primaryRole === "CLIENT" || session.user.role === "client")
        redirect("/client-portal");
    if (primaryRole === "AFFILIATE_MARKETER") redirect("/affiliate-dashboard");
    if (
        primaryRole !== "SUPER_ADMIN" &&
        primaryRole !== "TEAM" &&
        !hasInternalDashboardRole(session.user.role)
    )
        redirect("/auth");
    const userManagementActor = await getUserManagementActor();

    return (
        <div className="h-screen w-full bg-[var(--bjork-bg,#111111)] text-[color:var(--bjork-text,#ededed)]">
            <ClientManagementProvider>
                <AppDashboardShell
                    showUserManagement={Boolean(userManagementActor)}
                >
                    {children}
                </AppDashboardShell>
            </ClientManagementProvider>
        </div>
    );
}
