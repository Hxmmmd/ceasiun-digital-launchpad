import { notFound, redirect } from "next/navigation";
import { hasDashboardAccess } from "@/lib/dashboard-auth.server";
import { getUserManagementActor } from "@/lib/team-user-management";

export const dynamic = "force-dynamic";

export default async function UserManagementLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    if (!(await hasDashboardAccess())) redirect("/auth");

    const actor = await getUserManagementActor();
    if (!actor) notFound();
    return children;
}
