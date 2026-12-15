import type { Metadata } from "next";
export { default } from "./_view";

export const metadata: Metadata = {
    title: "Contact Ceasiun — Start a Conversation",
    description:
        "Get in touch with Ceasiun. We work with businesses across Pakistan and globally on websites, apps, AI automation, marketing, and digital operations.",
    alternates: { canonical: "/contact" },
    openGraph: {
        title: "Contact Ceasiun",
        description: "Talk to us about your website, mobile app, automation, or IT project.",
        url: "/contact",
        type: "website",
    },
};
