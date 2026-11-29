import { services } from "@/data/site-data";
import { serviceById } from "@/invoify/lib/quotationServices";

const quotationServiceByProjectSlug: Record<string, string | undefined> = {
    "web-development": "website",
    marketing: undefined,
    design: undefined,
    social: "social",
    branding: "branding",
    automation: "ai_automation",
    security: "cybersecurity",
    management: undefined,
    managed: "devops",
};

export const PROJECT_SERVICES = services.map((service) => ({
    slug: service.slug,
    name: service.title,
    description: service.short,
    quotationCatalogId: quotationServiceByProjectSlug[service.slug],
}));

export const quotationServiceForProject = (slug: string) => {
    const catalogId = quotationServiceByProjectSlug[slug];
    return catalogId ? serviceById(catalogId) : undefined;
};
