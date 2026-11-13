import { AUTHOR_WEBSITE, BASE_URL } from "@/invoify/lib/variables";

export const ROOTKEYWORDS = [
    "invoice", "invoice generator", "invoice generating", "invoice app",
    "invoice generator app", "free invoice generator", "invoice template", "pdf invoice",
];

export function buildJsonLd() {
    return {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "@id": `${BASE_URL}/#app`,
        name: "Invoify",
        url: BASE_URL,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        description: "Free invoice generator. Build an invoice from thirteen templates and download it as a PDF.",
        inLanguage: "en",
        keywords: ROOTKEYWORDS,
        image: `${BASE_URL}/opengraph-image`,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@type": "Person", name: "Ali Abbasov", url: AUTHOR_WEBSITE },
    };
}

export function buildFaqJsonLd(faqs: { q: string; a: string }[]) {
    return {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
        })),
    };
}
