import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { CustomerOperationsProviders } from "./CustomerOperationsProviders";

const crmInter = Inter({
    variable: "--font-crm-inter",
    subsets: ["latin"],
    display: "swap",
});

export default function CustomerOperationsLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className={`${crmInter.variable} crm-integration min-h-full antialiased font-sans`}>
            <CustomerOperationsProviders>{children}</CustomerOperationsProviders>
        </div>
    );
}
