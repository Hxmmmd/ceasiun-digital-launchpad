import { InvoiceMain } from "@/app/(dashboards)/invoice/components";
import LandingContent from "@/app/(dashboards)/invoice/components/layout/LandingContent";
import { WizardProvider } from "@/invoify/contexts/WizardContext";
import InvoiceShell from "@/app/(dashboards)/invoice/InvoiceShell";

export default function Home() {
    return (
        <InvoiceShell>
            <main className="container py-6 pb-28 md:py-10 xl:pb-10 shell:max-w-none shell:px-0 shell:py-0 shell:pb-0">
                <WizardProvider><InvoiceMain /></WizardProvider>
            </main>
            {/* <LandingContent /> */}
        </InvoiceShell>
    );
}
