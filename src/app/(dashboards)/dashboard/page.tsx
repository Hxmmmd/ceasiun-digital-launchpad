export * from "./DashboardShell";

import WhatsAppDashboardSection from "./WhatsAppDashboardSection";
import DemoDashboard from "./DemoDashboard";

export default function DashboardPage() {
    return (
        <>
            <DemoDashboard />
            <WhatsAppDashboardSection />
        </>
    );
}
