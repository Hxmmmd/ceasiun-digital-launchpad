import type { Metadata } from "next";
export { default } from "./_view";

export const metadata: Metadata = {
    title: "Blog & Insights — Web Development, AI, Cyber Security | Ceasiun",
    description:
        "Practical articles on web development, mobile apps, AI automation, cybersecurity, branding, and managed IT from the Ceasiun team. Real knowledge for digital operators.",
    alternates: { canonical: "/blog" },
    openGraph: {
        title: "Blog & Insights — Ceasiun",
        description: "Practical perspectives on web development, AI automation, cybersecurity, and digital growth.",
        url: "/blog",
        type: "website",
    },
};
