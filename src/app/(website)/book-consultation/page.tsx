import type { Metadata } from "next";
export { default } from "./_view";

export const metadata: Metadata = {
    title: "Book a Consultation — Ceasiun",
    description:
        "Request a focused consultation with the Ceasiun team. We'll review your situation and give you clear direction — no commitment required.",
    alternates: { canonical: "/book-consultation" },
    openGraph: {
        title: "Book a Consultation — Ceasiun",
        description:
            "Request a focused consultation with the Ceasiun team. No commitment required.",
        url: "/book-consultation",
        type: "website",
    },
};
