import type { Metadata } from "next";
import LandingContent from "@/app/(dashboards)/invoice/components/layout/LandingContent";
import InvoiceShell from "@/app/(dashboards)/invoice/InvoiceShell";

export const metadata: Metadata = {
    title: "Invoice Guide | Invoify",
    description: "Learn how to create, customize, and download an invoice with Invoify.",
    alternates: { canonical: "/guide" },
};

export default function GuidePage() {
    return <InvoiceShell><LandingContent variant="guide" /></InvoiceShell>;
}
