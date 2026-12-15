import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CTA, Layout, meta } from "@/components/site";
import { caseStudies } from "@/data/case-studies";
import { getCaseStudyVisual } from "@/components/case-study-visuals/registry";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
    return caseStudies
        .filter((s) => s.is_visible)
        .map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const study = caseStudies.find((s) => s.slug === slug && s.is_visible);
    if (!study) return { title: "Work Study Not Found — Ceasiun" };
    return {
        title: study.seoTitle,
        description: study.seoDescription,
        alternates: { canonical: `/work/${study.slug}` },
        openGraph: {
            title: study.ogTitle,
            description: study.ogDescription,
            url: `/work/${study.slug}`,
        },
    };
}

export default async function WorkStudyPage({ params }: Props) {
    const { slug } = await params;
    const study = caseStudies.find((s) => s.slug === slug && s.is_visible);
    if (!study) notFound();

    const Visual = getCaseStudyVisual(study.id);

    const nextStudy = study.nextSlug
        ? caseStudies.find((s) => s.slug === study.nextSlug && s.is_visible)
        : null;

    const related = study.relatedSlugs
        .map((s) => caseStudies.find((c) => c.slug === s && c.is_visible))
        .filter(Boolean) as typeof caseStudies;

    return (
        <Layout>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "BreadcrumbList",
                        itemListElement: [
                            { "@type": "ListItem", position: 1, name: "Home", item: "https://ceasiun.com" },
                            { "@type": "ListItem", position: 2, name: "Work", item: "https://ceasiun.com/work" },
                            { "@type": "ListItem", position: 3, name: study.shortTitle, item: `https://ceasiun.com/work/${study.slug}` },
                        ],
                    }).replace(/</g, "\\u003c"),
                }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "CreativeWork",
                        name: study.title,
                        description: study.seoDescription,
                        author: { "@type": "Organization", name: "Ceasiun", url: "https://ceasiun.com" },
                        url: `https://ceasiun.com/work/${study.slug}`,
                        keywords: study.services.join(", "),
                    }).replace(/</g, "\\u003c"),
                }}
            />

            {/* Hero */}
            <section className="cs-hero">
                <div className="shell cs-hero-inner">
                    <div className="cs-hero-content">
                        <nav className="case-breadcrumb" aria-label="Breadcrumb">
                            <Link href="/work">
                                <ArrowLeft size={12} /> Work
                            </Link>
                            <span aria-hidden="true">/</span>
                            <span>{study.shortTitle}</span>
                        </nav>
                        <span className="case-badge">Work Study</span>
                        <p className="eyebrow">{study.industry}</p>
                        <h1 className="cs-hero-title">{study.title}</h1>
                        <p className="cs-hero-tagline">{study.heroTagline}</p>
                        <ul className="cs-services-tags" aria-label="Services delivered">
                            {study.services.map((s) => (
                                <li key={s}>{s}</li>
                            ))}
                        </ul>
                    </div>
                    {Visual && (
                        <div className="cs-hero-visual" aria-hidden="true">
                            <Visual />
                        </div>
                    )}
                </div>
            </section>

            {/* Overview sidebar */}
            <section className="cs-overview section">
                <div className="shell cs-overview-inner">
                    <div className="cs-overview-text">
                        <span className="eyebrow">Project Overview</span>
                        <p className="cs-lead">{study.summary}</p>
                    </div>
                    <aside className="cs-sidebar">
                        <dl className="cs-sidebar-data">
                            <div>
                                <dt>Industry</dt>
                                <dd>{study.industry}</dd>
                            </div>
                            <div>
                                <dt>Project Type</dt>
                                <dd>{study.projectType}</dd>
                            </div>
                            <div>
                                <dt>Primary Service</dt>
                                <dd>{study.serviceCategory}</dd>
                            </div>
                            <div>
                                <dt>All Services</dt>
                                <dd>
                                    <ul>
                                        {study.services.map((s) => (
                                            <li key={s}>{s}</li>
                                        ))}
                                    </ul>
                                </dd>
                            </div>
                        </dl>
                    </aside>
                </div>
            </section>

            {/* Content sections */}
            <div className="cs-content shell">
                {study.sections.map((section, i) => (
                    <section
                        key={section.id}
                        className={`cs-section ${i % 2 !== 0 ? "cs-section--accent" : ""}`}
                    >
                        <span className="eyebrow cs-section-label">{section.label}</span>
                        <h2 className="cs-section-heading">{section.heading}</h2>
                        <div className="cs-section-body">
                            {section.body.map((para, j) => (
                                <p key={j}>{para}</p>
                            ))}
                        </div>
                    </section>
                ))}
            </div>

            {/* Deliverables */}
            {study.deliverables.length > 0 && (
                <section className="cs-deliverables-section section shell">
                    <span className="eyebrow">What Was Built</span>
                    <h2>Project Deliverables</h2>
                    <ul className="cs-deliverables-list">
                        {study.deliverables.map((d) => (
                            <li key={d}>{d}</li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Technologies */}
            {study.technologies.length > 0 && (
                <section className="cs-tech-section shell">
                    <span className="eyebrow">Technologies &amp; Tools</span>
                    <ul className="case-tech-list" aria-label="Technologies used">
                        {study.technologies.map((t) => (
                            <li key={t} className="case-tech-tag">
                                {t}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Related studies */}
            {related.length > 0 && (
                <section className="case-related shell" aria-label="Related work studies">
                    <p className="eyebrow">Related Work Studies</p>
                    <div className="case-related-grid">
                        {related.map((r) => (
                            <Link key={r.slug} href={`/work/${r.slug}`} className="case-related-card">
                                <span className="eyebrow">{r.industry}</span>
                                <strong>{r.shortTitle}</strong>
                                <p>{r.summary}</p>
                                <span className="case-related-link">
                                    View work study <ArrowRight size={12} />
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Next study */}
            {nextStudy && (
                <section className="cs-next-section">
                    <div className="shell cs-next-inner">
                        <span className="eyebrow">Next Work Study</span>
                        <Link
                            href={`/work/${nextStudy.slug}`}
                            className="cs-next-link"
                        >
                            <div className="cs-next-content">
                                <p className="cs-next-label">{nextStudy.clientIndustry}</p>
                                <h2 className="cs-next-title">{nextStudy.shortTitle}</h2>
                                <p className="cs-next-summary">{nextStudy.summary}</p>
                            </div>
                            <span className="cs-next-arrow" aria-hidden="true">
                                <ArrowRight size={24} />
                            </span>
                        </Link>
                    </div>
                </section>
            )}

            <CTA />
        </Layout>
    );
}

export { meta };
