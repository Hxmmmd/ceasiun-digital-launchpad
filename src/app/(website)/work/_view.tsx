"use client";
import Link from "next/link";
import { useState } from "react";
import { CTA, Layout, meta } from "@/components/site";
import { caseStudies } from "@/data/case-studies";
import { getCaseStudyVisual } from "@/components/case-study-visuals/registry";

const FILTER_GROUPS: Record<string, string[]> = {
    "Web & E-commerce": ["Website Development", "E-commerce Development"],
    "Mobile Apps": ["React Native Development", "iOS App Development", "Android App Development"],
    "AI & Automation": ["AI Automation", "Business Process Automation"],
    "Branding & Marketing": ["Branding & Brand Identity", "Social Media Management", "Digital Marketing", "SEO"],
    "DevOps & Security": ["DevOps", "Cyber Security", "Managed Technology Services", "System & Network Administration"],
    "CRM & SaaS": ["Custom Software Development", "SaaS Development"],
};

function getFilterGroup(services: string[]): string {
    for (const [group, groupServices] of Object.entries(FILTER_GROUPS)) {
        if (services.some((s) => groupServices.includes(s))) return group;
    }
    return "Other";
}

export default function WorkPage() {
    const [selectedFilter, setSelectedFilter] = useState("All");

    const cases = caseStudies.filter((item) => item.is_visible);
    const filters = ["All", ...Object.keys(FILTER_GROUPS)];
    const filteredCases =
        selectedFilter === "All"
            ? cases
            : cases.filter((item) => getFilterGroup(item.services) === selectedFilter);

    return (
        <Layout>
            <section className="about-hero">
                <div className="shell about-hero-inner">
                    <p className="eyebrow">Work &amp; Portfolio</p>
                    <h1 className="about-hero-title">
                        A record of deliberate
                        <br />
                        <em>problem solving.</em>
                    </h1>
                    <p className="about-hero-copy">
                        Selected work studies documenting how Ceasiun approaches
                        technology challenges across e-commerce, mobile, AI, branding,
                        DevOps, and enterprise software. Concept scenarios and
                        illustrative engagements are clearly labelled.
                    </p>
                </div>
            </section>

            <section className="section shell">
                <div className="filters" role="group" aria-label="Filter work by category">
                    {filters.map((filter) => (
                        <button
                            className={selectedFilter === filter ? "selected" : ""}
                            onClick={() => setSelectedFilter(filter)}
                            key={filter}
                            type="button"
                            aria-pressed={selectedFilter === filter}
                        >
                            {filter}
                        </button>
                    ))}
                </div>

                <div className="work-grid">
                    {filteredCases.map((item) => {
                        const Visual = getCaseStudyVisual(item.id);
                        return (
                            <Link
                                href={`/work/${item.slug}`}
                                key={item.id}
                                className="work-card"
                            >
                                <div className="work-card-visual" aria-hidden="true">
                                    {Visual && <Visual />}
                                </div>
                                <div>
                                    <h2>{item.title}</h2>
                                    <p>{item.summary}</p>
                                    <div className="work-card-tags">
                                        <span className="work-card-tag work-card-tag--service">
                                            {item.serviceCategory}
                                        </span>
                                        <span className="work-card-tag work-card-tag--industry">
                                            {item.clientIndustry}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            <CTA />
        </Layout>
    );
}

export { meta };
