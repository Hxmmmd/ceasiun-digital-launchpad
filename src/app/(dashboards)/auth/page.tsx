import { isAuthEnabled } from "@/lib/auth-maintenance";
import AuthFormClient from "./AuthFormClient";
import AuthMaintenanceScreen from "./AuthMaintenanceScreen";

export default function AuthPage() {
    if (!isAuthEnabled) return <AuthMaintenanceScreen />;
    return <AuthFormClient />;
}
