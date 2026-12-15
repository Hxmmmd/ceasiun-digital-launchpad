import { redirect } from "next/navigation";
import { getDashboardSession } from "@/lib/dashboard-auth.server";
import PasswordChangeForm from "./PasswordChangeForm";

export const dynamic = "force-dynamic";

export default async function ChangePasswordPage() {
    const session = await getDashboardSession();

    if (!session || !session.user.twoFactorEnabled) {
        redirect("/auth");
    }

    if (session.user.isBootstrapAdmin || !session.user.mustChangePassword) {
        redirect(
            session.user.role === "client" ? "/client-portal" : "/dashboard",
        );
    }

    return <PasswordChangeForm />;
}
