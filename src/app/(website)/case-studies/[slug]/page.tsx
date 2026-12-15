import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { caseStudies } from "@/data/case-studies";
import { getCaseStudyVisual } from "@/components/case-study-visuals/registry";

export async function generateStaticParams() {
    return caseStudies
        .filter((cs) => cs.is_visible)
        .map((cs) => ({ slug: cs.slug }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const cs = caseStudies.find((c) => c.slug === slug);
    if (!cs) return {};
    return {
        title: cs.seoTitle,
        description: cs.seoDescription,
        alternates: { canonical: `/case-studies/${cs.slug}` },
        openGraph: {
            title: cs.ogTitle,
            description: cs.ogDescription,
            url: `/case-studies/${cs.slug}`,
        },
    };
}

export default async function CaseStudyPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const cs = caseStudies.find((c) => c.slug === slug && c.is_visible);
    if (!cs) notFound();

    const nextCs = caseStudies.find((c) => c.id === cs.nextSlug || c.slug === cs.nextSlug);
    const Visual = getCaseStudyVisual(cs.id);

    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: "/" },
                    { "@type": "ListItem", position: 2, name: "Case Studies", item: "/case-studies" },
                    { "@type": "ListItem", position: 3, name: cs.shortTitle, item: `/case-studies/${cs.slug}` },
                ],
            },
            {
                "@type": "CreativeWork",
                name: cs.title,
                description: cs.seoDescription,
                url: `/case-studies/${cs.slug}`,
                keywords: cs.technologies.join(", "),
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Breadcrumb */}
            <nav className="cs-breadcrumb" aria-label="Breadcrumb">
                <Link href="/case-studies">Case Studies</Link>
                <span aria-hidden="true"> / </span>
                <span>{cs.shortTitle}</span>
            </nav>

            {/* Hero */}
            <section className="cs-hero">
                <div className="cs-hero-inner">
                    <div className="cs-hero-content">
                        <div className="cs-hero-meta">
                            <span className="cs-hero-industry">{cs.industry}</span>
                            <span className="cs-hero-type">{cs.projectType}</span>
                        </div>
                        <h1 className="cs-hero-title">{cs.title}</h1>
                        <p className="cs-hero-tagline">{cs.heroTagline}</p>
                        <div className="cs-services-tags" aria-label="Services">
                            {cs.services.map((s) => (
                                <span key={s} className="cs-service-tag">{s}</span>
                            ))}
                        </div>
                    </div>
                    {Visual && (
                        <div className="cs-hero-visual" aria-hidden="true">
                            <Visual />
                        </div>
                    )}
                </div>
            </section>

            {/* Overview + sidebar */}
            <section className="cs-overview">
                <div className="cs-overview-inner">
                    <div className="cs-lead">
                        <p>{cs.summary}</p>
                    </div>
                    <aside className="cs-sidebar">
                        <dl className="cs-sidebar-data">
                            <div>
                                <dt>Industry</dt>
                                <dd>{cs.industry}</dd>
                            </div>
                            <div>
                                <dt>Project Type</dt>
                                <dd>{cs.projectType}</dd>
                            </div>
                            <div>
                                <dt>Services</dt>
                                <dd>{cs.services.join(", ")}</dd>
                            </div>
                            <div>
                                <dt>Status</dt>
                                <dd>{cs.status === "concept" ? "Illustrative concept" : "Verified — confidential"}</dd>
                            </div>
                        </dl>
                    </aside>
                </div>
            </section>

            {/* Content sections */}
            <div className="cs-content">
                {cs.sections.map((section, i) => (
                    <section
                        key={section.id}
                        id={section.id}
                        className={`cs-section${i % 3 === 1 ? " cs-section--accent" : ""}`}
                    >
                        <div className="cs-section-inner">
                            <p className="cs-section-label">{section.label}</p>
                            <h2 className="cs-section-heading">{section.heading}</h2>
                            <div className="cs-section-body">
                                {section.body.map((para, pi) => (
                                    <p key={pi}>{para}</p>
                                ))}
                            </div>
                        </div>
                    </section>
                ))}
            </div>

            {/* Deliverables */}
            {cs.deliverables.length > 0 && (
                <section className="cs-deliverables-section">
                    <div className="cs-deliverables-inner">
                        <h2 className="cs-deliverables-heading">What was delivered</h2>
                        <ul className="cs-deliverables-list">
                            {cs.deliverables.map((d) => (
                                <li key={d}>{d}</li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {/* Technologies */}
            {cs.technologies.length > 0 && (
                <section className="cs-tech-section">
                    <div className="cs-tech-inner">
                        <h2 className="cs-tech-heading">Technologies & tools</h2>
                        <ul className="cs-tech-list" aria-label="Technologies used">
                            {cs.technologies.map((t) => (
                                <li key={t}>{t}</li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            {/* CTA */}
            <section className="cs-cta-section">
                <div className="cs-cta-inner">
                    <p className="cs-cta-label">Work with Ceasiun</p>
                    <h2 className="cs-cta-heading">Ready to solve a problem like this?</h2>
                    <Link href="/start-project" className="cs-cta-btn">Start a project</Link>
                </div>
            </section>

            {/* Next case study */}
            {nextCs && (
                <nav className="cs-next-section" aria-label="Next case study">
                    <div className="cs-next-inner">
                        <span className="cs-next-label">Next case study</span>
                        <Link href={`/case-studies/${nextCs.slug}`} className="cs-next-link">
                            <span className="cs-next-title">{nextCs.shortTitle}</span>
                            <span className="cs-next-industry">{nextCs.industry}</span>
                        </Link>
                    </div>
                </nav>
            )}
        </>
    );
}
