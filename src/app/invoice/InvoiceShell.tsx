import { Analytics } from "@vercel/analytics/react";
import { Toaster } from "@/invoify/components/ui/toaster";
import Providers from "@/invoify/contexts/Providers";
import { alexBrush, dancingScript, greatVibes, outfit, parisienne } from "@/invoify/lib/fonts";

export default function InvoiceShell({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <div className={`invoice-shell dark ${outfit.className} ${dancingScript.variable} ${parisienne.variable} ${greatVibes.variable} ${alexBrush.variable} min-h-dvh bg-background text-foreground`}>
            <Providers>
                <div className="flex flex-col">{children}</div>
                <Toaster />
                <Analytics />
            </Providers>
        </div>
    );
}
