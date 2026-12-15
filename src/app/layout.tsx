import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import "./styles.css";
import { RouteProgress } from "@/components/route-progress";
import { ScrollReveal } from "@/components/scroll-reveal";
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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ceasiun.com";
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: "Ceasiun — Digital Agency & Technology Partner",
        template: "%s — Ceasiun",
    },
    description:
        "Ceasiun is a full-service digital agency helping businesses build websites, mobile apps, AI automation systems, and digital growth infrastructure. Serving clients internationally.",
    authors: [{ name: "Ceasiun", url: SITE_URL }],
    keywords: [
        "digital agency",
        "web development",
        "mobile app development",
        "AI automation",
        "cyber security",
        "managed IT services",
        "branding",
        "social media management",
        "DevOps",
        "React Native development",
    ],
    openGraph: {
        title: "Ceasiun — Digital Agency & Technology Partner",
        description:
            "Full-service digital agency for websites, mobile apps, AI automation, branding, and managed IT. Helping businesses build, grow, and operate online.",
        type: "website",
        url: SITE_URL,
        siteName: "Ceasiun",
        locale: "en_US",
    },
    twitter: {
        card: "summary_large_image",
        site: "@ceasiun",
        title: "Ceasiun — Digital Agency & Technology Partner",
        description:
            "Full-service digital agency for websites, mobile apps, AI automation, branding, and managed IT.",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1,
        },
    },
    alternates: { canonical: "/" },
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
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify([
                            {
                                "@context": "https://schema.org",
                                "@type": "Organization",
                                "@id": `${SITE_URL}/#org`,
                                name: "Ceasiun",
                                url: SITE_URL,
                                logo: {
                                    "@type": "ImageObject",
                                    url: `${SITE_URL}/favicon.png`,
                                    contentUrl: `${SITE_URL}/favicon.png`,
                                },
                                description:
                                    "Ceasiun is a full-service digital agency helping businesses build websites, mobile apps, AI automation systems, and digital growth infrastructure.",
                                knowsAbout: [
                                    "Web Development",
                                    "Mobile App Development",
                                    "React Native",
                                    "AI Automation",
                                    "Cyber Security",
                                    "DevOps",
                                    "Managed IT Services",
                                    "Branding",
                                    "Social Media Management",
                                    "Digital Marketing",
                                ],
                                hasOfferCatalog: {
                                    "@type": "OfferCatalog",
                                    name: "Digital Agency Services",
                                    itemListElement: [
                                        {
                                            "@type": "Offer",
                                            itemOffered: {
                                                "@type": "Service",
                                                name: "Website Development",
                                                url: `${SITE_URL}/services/web-development`,
                                            },
                                        },
                                        {
                                            "@type": "Offer",
                                            itemOffered: {
                                                "@type": "Service",
                                                name: "Mobile App Development",
                                                url: `${SITE_URL}/services/app-development`,
                                            },
                                        },
                                        {
                                            "@type": "Offer",
                                            itemOffered: {
                                                "@type": "Service",
                                                name: "AI Automation",
                                                url: `${SITE_URL}/services/automation`,
                                            },
                                        },
                                        {
                                            "@type": "Offer",
                                            itemOffered: {
                                                "@type": "Service",
                                                name: "Cyber Security",
                                                url: `${SITE_URL}/services/security`,
                                            },
                                        },
                                        {
                                            "@type": "Offer",
                                            itemOffered: {
                                                "@type": "Service",
                                                name: "Managed IT Services",
                                                url: `${SITE_URL}/services/managed`,
                                            },
                                        },
                                        {
                                            "@type": "Offer",
                                            itemOffered: {
                                                "@type": "Service",
                                                name: "Branding",
                                                url: `${SITE_URL}/services/branding`,
                                            },
                                        },
                                    ],
                                },
                            },
                            {
                                "@context": "https://schema.org",
                                "@type": "WebSite",
                                "@id": `${SITE_URL}/#website`,
                                url: SITE_URL,
                                name: "Ceasiun",
                                description:
                                    "Digital agency and technology partner for ambitious businesses.",
                                publisher: { "@id": `${SITE_URL}/#org` },
                                potentialAction: {
                                    "@type": "SearchAction",
                                    target: {
                                        "@type": "EntryPoint",
                                        urlTemplate: `${SITE_URL}/blog?q={search_term_string}`,
                                    },
                                    "query-input":
                                        "required name=search_term_string",
                                },
                            },
                        ]).replace(/</g, "\\u003c"),
                    }}
                />
                <RouteProgress />
                <ScrollReveal />
                {children}
                {GA_ID && (
                    <>
                        <Script
                            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
                            strategy="afterInteractive"
                        />
                        <Script id="ga4-init" strategy="afterInteractive">
                            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{page_path:window.location.pathname});`}
                        </Script>
                    </>
                )}
            </body>
        </html>
    );
}
