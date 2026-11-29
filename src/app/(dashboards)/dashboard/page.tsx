export * from "./DashboardShell";

import DemoDashboard from "./DemoDashboard";
import WhatsAppDashboardSection from "./WhatsAppDashboardSection";

export default function DashboardPage() {
  return (
    <>
      <DemoDashboard />
      <WhatsAppDashboardSection />
    </>
  );
}
