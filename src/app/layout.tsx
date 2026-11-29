import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import "./styles.css";
import { RouteProgress } from "@/components/route-progress";
import { ScrollReveal } from "@/components/scroll-reveal";
import { WhatsAppContactWidget } from "@/components/whatsapp-contact-widget";
import { buildJsonLd } from "@/invoify/lib/seo";
import {
    DEFAULT_MODE,
    DEFAULT_THEME,
    MODE_STORAGE_KEY,
    MODES,
    STORAGE_KEY,
    THEME_IDS,
} from "@wacrm/lib/themes";

const CRM_THEME_BOOT_SCRIPT = `
(function(){
  var d = document.documentElement;
  try {
    var THEME_KEY = ${JSON.stringify(STORAGE_KEY)};
    var THEME_DEFAULT = ${JSON.stringify(DEFAULT_THEME)};
    var THEMES = ${JSON.stringify(THEME_IDS)};
    var savedTheme = localStorage.getItem(THEME_KEY);
    d.dataset.theme = THEMES.indexOf(savedTheme) !== -1 ? savedTheme : THEME_DEFAULT;

    var MODE_KEY = ${JSON.stringify(MODE_STORAGE_KEY)};
    var MODE_DEFAULT = ${JSON.stringify(DEFAULT_MODE)};
    var MODES = ${JSON.stringify(MODES)};
    var savedMode = localStorage.getItem(MODE_KEY);
    d.dataset.mode = MODES.indexOf(savedMode) !== -1 ? savedMode : MODE_DEFAULT;
  } catch (_e) {
    d.dataset.theme = ${JSON.stringify(DEFAULT_THEME)};
    d.dataset.mode = ${JSON.stringify(DEFAULT_MODE)};
  }
})();
`;

const manrope = Manrope({
    subsets: ["latin"],
    variable: "--font-manrope",
    display: "swap",
});

const spaceGrotesk = Space_Grotesk({
    subsets: ["latin"],
    variable: "--font-space-grotesk",
    display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-ibm-plex-mono",
    display: "swap",
});

export const metadata: Metadata = {
    title: "Ceasiun — Digital Growth Partner",
    description:
        "Ceasiun builds digital products and growth systems for ambitious businesses.",
    authors: [{ name: "Ceasiun" }],
    openGraph: {
        title: "Ceasiun — Digital Growth Partner",
        description: "Digital solutions and support for business growth.",
        type: "website",
    },
    twitter: { card: "summary_large_image", site: "@ceasiun" },
    icons: { icon: "/favicon.png" },
    verification: {
        google: "3Be8a7HHWWiGPIsTK8ZHSaGTTzbxnIgEt5KkeBy-H1A",
    },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: "#08090b",
};

export default function RootLayout({
    children,
}: Readonly<{ children: React.ReactNode }>) {
    return (
        <html
            lang="en"
            className={`${manrope.variable} ${spaceGrotesk.variable} ${ibmPlexMono.variable}`}
            suppressHydrationWarning
        >
            <body suppressHydrationWarning>
                <Script
                    id="crm-theme-boot"
                    strategy="beforeInteractive"
                    dangerouslySetInnerHTML={{ __html: CRM_THEME_BOOT_SCRIPT }}
                />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(buildJsonLd()).replace(
                            /</g,
                            "\\u003c",
                        ),
                    }}
                />
                <RouteProgress />
                <ScrollReveal />
                {children}
                <WhatsAppContactWidget />
            </body>
        </html>
    );
}

export const dynamic = "force-dynamic";
