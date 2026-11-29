"use client";

import { InvoiceMain } from "@/app/(dashboards)/invoice/components";
import { WizardProvider } from "@/invoify/contexts/WizardContext";
import { Toaster } from "@/invoify/components/ui/toaster";
import Providers from "@/invoify/contexts/Providers";
import {
  outfit,
  dancingScript,
  parisienne,
  greatVibes,
  alexBrush,
} from "@/invoify/lib/fonts";
import "./invoice.css";

export default function TeamInvoiceClient() {
  return (
    <div
      className={`invoice-shell dark ${outfit.className} ${dancingScript.variable} ${parisienne.variable} ${greatVibes.variable} ${alexBrush.variable} team-invoice-container`}
    >
      <Providers>
        <main className="container py-6 pb-28 md:py-10 xl:pb-10 shell:max-w-none shell:px-0 shell:py-0 shell:pb-0">
          <WizardProvider>
            <InvoiceMain />
          </WizardProvider>
        </main>
        <Toaster />
      </Providers>
    </div>
  );
}

