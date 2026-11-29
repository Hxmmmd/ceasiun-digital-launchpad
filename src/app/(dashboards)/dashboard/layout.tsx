import "./styles.css";
import "@/app/(dashboards)/crm/embedded-theme.css";
import { AppDashboardShell } from "./DashboardShell";
import { getUserManagementActor } from "@/lib/team-user-management";
import { ClientManagementProvider } from "./clients/ClientManagementProvider";
import { isDemoMode } from "@/lib/business-data-mode";
import { redirect } from "next/navigation";
import { hasDashboardAccess } from "@/lib/dashboard-auth.server";
import { demoAuthConfig } from "@/lib/demo-auth-config";

export const metadata = {
    title: "Dashboard | Ceasiun",
    description: "Ceasiun business dashboard and workspace",
};

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    if (!(await hasDashboardAccess())) redirect("/auth");
    const userManagementActor = await getUserManagementActor();

    return (
        <div className="h-screen w-full bg-[var(--bjork-bg,#111111)] text-[color:var(--bjork-text,#ededed)]">
            <ClientManagementProvider>
                <AppDashboardShell
                    user={
                        demoAuthConfig.enabled
                            ? {
                                  name: "Ceasiun Demo User",
                                  email: demoAuthConfig.email,
                              }
                            : undefined
                    }
                    showUserManagement={Boolean(userManagementActor)}
                    showDemoTools={isDemoMode()}
                >
                    {children}
                </AppDashboardShell>
            </ClientManagementProvider>
        </div>
    );
}
