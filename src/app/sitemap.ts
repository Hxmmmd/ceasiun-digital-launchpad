import type { MetadataRoute } from "next";
import { blogPosts } from "@/data/blog-posts";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ceasiun.com";

export default function sitemap(): MetadataRoute.Sitemap {
    const staticPages: MetadataRoute.Sitemap = [
        { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
        { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${baseUrl}/services`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
        // Service pages
        { url: `${baseUrl}/services/web-development`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.85 },
        { url: `${baseUrl}/services/app-development`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.85 },
        { url: `${baseUrl}/services/app-development/ios-app-development`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
        { url: `${baseUrl}/services/app-development/android-development`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
        { url: `${baseUrl}/services/marketing`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${baseUrl}/services/social`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${baseUrl}/services/branding`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${baseUrl}/services/automation`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${baseUrl}/services/design`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
        { url: `${baseUrl}/services/security`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${baseUrl}/services/management`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
        { url: `${baseUrl}/services/managed`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${baseUrl}/services/web-development/shopify-ecommerce-development`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.75 },
        // Other pages
        { url: `${baseUrl}/products`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
        { url: `${baseUrl}/work`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
        { url: `${baseUrl}/blog`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.75 },
        { url: `${baseUrl}/process`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
        { url: `${baseUrl}/team`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
        { url: `${baseUrl}/careers`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.6 },
        { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
        { url: `${baseUrl}/start-project`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    ];

    const blogEntries: MetadataRoute.Sitemap = blogPosts
        .filter((p) => p.status === "published")
        .map((p) => ({
            url: `${baseUrl}/blog/${p.slug}`,
            lastModified: p.published_at ? new Date(p.published_at) : new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.65,
        }));

    return [...staticPages, ...blogEntries];
}
