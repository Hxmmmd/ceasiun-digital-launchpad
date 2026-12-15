import type { Metadata } from "next";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowUpRight,
    CheckCircle2,
    Layers,
    Sparkles,
} from "lucide-react";
import { Layout, CTA, meta } from "@/components/site";
import { Button } from "@/components/ui/button";
import { services } from "@/data/site-data";

type Props = { params: Promise<{ slug: string; subslug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug, subslug } = await params;
    const service = services.find((s) => s.slug === slug);
    const item = service?.items.find(
        (i) => i.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") === subslug,
    );
    if (!service || !item) return { title: "Service — Ceasiun" };
    return {
        title: `${item} — ${service.title} | Ceasiun`,
        description: `${item} by Ceasiun. ${service.description}`,
        alternates: { canonical: `/services/${slug}/${subslug}` },
    };
}

const slugify = (value: string) =>
    value
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

const subserviceCopy: Record<
    string,
    { intro: string; outcomes: string[]; deliverables: string[] }
> = {
    "wordpress-development": {
        intro: "A fast, flexible WordPress experience shaped around your content, customers, and long-term growth.",
        outcomes: [
            "A maintainable editor experience for your team.",
            "A polished responsive interface across every device.",
            "Technical SEO, performance, and security foundations built in.",
        ],
        deliverables: [
            "Custom page and component system",
            "CMS configuration and content migration",
            "Performance and launch QA",
        ],
    },
    "woocommerce-development": {
        intro: "A focused WooCommerce storefront that makes browsing, buying, and managing products feel effortless.",
        outcomes: [
            "Clear product discovery and checkout journeys.",
            "Reliable payment, shipping, and order workflows.",
            "A store structure ready for campaigns and new products.",
        ],
        deliverables: [
            "Custom storefront and product templates",
            "Checkout and payment integrations",
            "Analytics and conversion tracking",
        ],
    },
    "shopify-development": {
        intro: "A distinctive Shopify storefront that keeps the platform simple for your team while making the customer experience unmistakably yours.",
        outcomes: [
            "A branded theme without sacrificing Shopify reliability.",
            "A clean mobile-first purchase path.",
            "Flexible merchandising and campaign sections.",
        ],
        deliverables: [
            "Custom Shopify theme sections",
            "Store setup and catalog structure",
            "Conversion and launch optimization",
        ],
    },
    "seo-search-engine-optimization": {
        intro: "Search visibility built from technical clarity, useful content, and a realistic growth plan tied to the way your customers search.",
        outcomes: [
            "A clearer opportunity map for priority searches.",
            "Technical improvements that help pages get discovered.",
            "Content direction grounded in intent and business value.",
        ],
        deliverables: [
            "Technical SEO audit",
            "Keyword and competitor research",
            "Content and measurement roadmap",
        ],
    },
    "ai-strategy-consulting": {
        intro: "A practical AI adoption roadmap built around your operations, existing tools, and realistic business goals — not vendor hype.",
        outcomes: [
            "Clarity on where AI creates genuine value in your workflows.",
            "A phased adoption plan that fits your budget and team.",
            "Avoided risk from deploying AI where it creates more problems than it solves.",
        ],
        deliverables: [
            "AI opportunity and readiness assessment",
            "Prioritized use-case roadmap",
            "Vendor-neutral tooling and architecture recommendations",
        ],
    },
    "ai-automation": {
        intro: "Workflow automation that removes the manual steps your team repeats every day — connected to the tools you already use.",
        outcomes: [
            "Reduced time spent on repetitive, low-value tasks.",
            "Consistent process execution without human error.",
            "More capacity for work that actually requires judgment.",
        ],
        deliverables: [
            "Workflow audit and automation blueprint",
            "Automation build and integration",
            "Testing, handoff, and monitoring setup",
        ],
    },
    "custom-ai-agents": {
        intro: "Agents built for your specific operations — trained on your data, connected to your tools, and designed to act, not just respond.",
        outcomes: [
            "An agent that handles defined tasks end-to-end without human intervention.",
            "Integration with your existing systems and data sources.",
            "Clear handoff logic for tasks that do require human review.",
        ],
        deliverables: [
            "Agent design and architecture",
            "Custom agent build and system integrations",
            "Deployment, testing, and operations documentation",
        ],
    },
    "ai-integration-services": {
        intro: "AI capabilities wired into the systems your business already relies on — without replacing your stack or rebuilding from scratch.",
        outcomes: [
            "AI features that feel native to your existing product or platform.",
            "Reliable API and data layer integrations.",
            "Minimal disruption to your current operations during rollout.",
        ],
        deliverables: [
            "Integration scope and architecture plan",
            "API and data connector build",
            "Monitoring, error handling, and rollout support",
        ],
    },
    "rag-and-ai-powered-search": {
        intro: "A retrieval-augmented generation system that lets AI answer questions using your actual documents, knowledge base, or business data.",
        outcomes: [
            "Accurate AI responses grounded in your internal knowledge.",
            "Reduced hallucination risk through controlled retrieval.",
            "A searchable knowledge layer your team and customers can query.",
        ],
        deliverables: [
            "Document ingestion and chunking pipeline",
            "Vector store setup and retrieval configuration",
            "Query interface and response testing",
        ],
    },
    "local-and-private-llm-deployment": {
        intro: "LLM deployment on your own infrastructure — keeping sensitive data entirely within your environment with no external API calls.",
        outcomes: [
            "Complete data sovereignty with no third-party data exposure.",
            "Predictable cost model without per-token API pricing.",
            "AI capability that works in air-gapped or compliance-sensitive environments.",
        ],
        deliverables: [
            "Model selection and infrastructure planning",
            "On-premise or private cloud deployment",
            "API layer, access controls, and monitoring setup",
        ],
    },
};

const fallbackCopy = {
    intro: "A focused Ceasiun practice designed around your goals, your audience, and the practical work required to create measurable progress.",
    outcomes: [
        "A clearer plan from discovery to delivery.",
        "A responsive experience aligned to your brand system.",
        "A documented foundation your team can build on.",
    ],
    deliverables: [
        "Discovery and implementation plan",
        "Responsive production-ready delivery",
        "QA, handoff, and next-step guidance",
    ],
};

export default async function RoutePage({ params }: Props) {
    const { slug, subslug } = await params;
    const service = services.find((entry) => entry.slug === slug);
    const item = service?.items.find((entry) => slugify(entry) === subslug);
    if (!service || !item) return null;

    const copy = subserviceCopy[subslug] ?? fallbackCopy;
    const Icon = service.icon;
    return (
        <Layout>
            <main>
                <section className="subservice-hero grid-bg shell">
                    <Link
                        href={`/services/${service.slug}`}
                        className="back-link"
                    >
                        <ArrowLeft /> Back to {service.title}
                    </Link>
                    <div className="subservice-hero-content">
                        <div className="service-icon-wrapper">
                            <Icon />
                        </div>
                        <p className="eyebrow">{service.title} / Practice</p>
                        <h1>{item}</h1>
                        <p className="lede">{copy.intro}</p>
                        <div className="service-hero-actions">
                            <Button asChild size="lg">
                                <Link href="/start-project">
                                    Discuss this practice <ArrowUpRight />
                                </Link>
                            </Button>
                            <Button asChild variant="outline" size="lg">
                                <a href="#details">
                                    See the details <ArrowUpRight />
                                </a>
                            </Button>
                        </div>
                    </div>
                </section>

                <section
                    id="details"
                    className="section shell subservice-detail-grid"
                >
                    <div className="section-head">
                        <p className="eyebrow">What this unlocks</p>
                        <h2>Practical work with a clear reason behind it.</h2>
                        <p>
                            Every engagement stays connected to the broader{" "}
                            {service.title.toLowerCase()} strategy, so the
                            output is useful beyond launch day.
                        </p>
                    </div>
                    <div className="subservice-outcomes">
                        {copy.outcomes.map((outcome) => (
                            <div className="subservice-outcome" key={outcome}>
                                <CheckCircle2 />
                                <p>{outcome}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="section shell subservice-deliverables">
                    <div className="section-head">
                        <p className="eyebrow">Included in scope</p>
                        <h2>What you can expect from Ceasiun.</h2>
                    </div>
                    <div className="deliverables-grid">
                        {copy.deliverables.map((deliverable) => (
                            <div className="deliverable-card" key={deliverable}>
                                <Layers />
                                <h3>{deliverable}</h3>
                            </div>
                        ))}
                    </div>
                </section>
                <section className="section shell subservice-next">
                    <div className="subservice-next-card">
                        <Sparkles />
                        <div>
                            <p className="eyebrow">Next step</p>
                            <h2>
                                Let&apos;s shape the right version of {item} for
                                your business.
                            </h2>
                            <p>
                                We&apos;ll start with your goals, constraints,
                                and current setup, then recommend the clearest
                                path forward.
                            </p>
                        </div>
                        <Button asChild>
                            <Link href="/start-project">
                                Start a conversation <ArrowUpRight />
                            </Link>
                        </Button>
                    </div>
                </section>
            </main>
            <CTA />
        </Layout>
    );
}

export { meta };
