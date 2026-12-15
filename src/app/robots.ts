import type { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ceasiun.com";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            // General crawlers — allow all public content, disallow internal apps
            {
                userAgent: "*",
                allow: "/",
                disallow: ["/api/", "/dashboard/", "/crm/", "/auth/", "/invoice/", "/chat/"],
            },
            // Google
            { userAgent: "Googlebot", allow: "/" },
            { userAgent: "Googlebot-Image", allow: "/" },
            // Bing
            { userAgent: "Bingbot", allow: "/" },
            // OpenAI — OAI-SearchBot is the ChatGPT Search crawler (distinct from GPTBot training)
            { userAgent: "OAI-SearchBot", allow: "/" },
            { userAgent: "ChatGPT-User", allow: "/" },
            // GPTBot: OpenAI training crawler — allowed (business pages are public content)
            { userAgent: "GPTBot", allow: "/" },
            // Perplexity
            { userAgent: "PerplexityBot", allow: "/" },
            // Anthropic
            { userAgent: "ClaudeBot", allow: "/" },
            { userAgent: "anthropic-ai", allow: "/" },
            // Meta AI
            { userAgent: "Meta-ExternalAgent", allow: "/" },
            // Apple
            { userAgent: "Applebot", allow: "/" },
            // TechBehemoths verification crawler
            { userAgent: "TechBehemoths-VerificationBot", allow: "/" },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
        host: baseUrl,
    };
}
