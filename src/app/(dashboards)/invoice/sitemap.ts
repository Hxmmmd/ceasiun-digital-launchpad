import type { MetadataRoute } from "next";

import { BASE_URL } from "@/invoify/lib/variables";

/** Sitemap for the homepage and its English guide. */
export default function sitemap(): MetadataRoute.Sitemap {
    const lastModified = new Date();
    const entry = (path: string, priority: number) => ({
        url: `${BASE_URL}${path}`,
        lastModified,
        changeFrequency: "weekly" as const,
        priority,
    });
    return [entry("/", 1), entry("/guide", 0.7)];
}
