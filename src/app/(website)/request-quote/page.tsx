import type { Metadata } from "next";
export { default } from "./_view";

export const metadata: Metadata = {
    title: "Request a Quote — Ceasiun",
    description:
        "Tell us about your project and we'll prepare a detailed written quotation within 48 hours.",
    alternates: { canonical: "/request-quote" },
    openGraph: {
        title: "Request a Quote — Ceasiun",
        description:
            "Get a detailed written quotation for your project within 48 hours.",
        url: "/request-quote",
        type: "website",
    },
};
