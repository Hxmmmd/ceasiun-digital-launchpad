"use client";
import Link from "next/link";
import { useState } from "react";
import { CTA, Layout, meta } from "@/components/site";
import { caseStudies } from "@/data/case-studies";

const FILTER_GROUPS: Record<string, string[]> = {
    "Web & E-commerce": ["Website Development", "E-commerce Development"],
    "Mobile Apps": [
        "React Native Development",
        "iOS App Development",
        "Android App Development",
    ],
    "AI & Automation": ["AI Automation", "Business Process Automation"],
    "Branding & Marketing": [
        "Branding & Brand Identity",
        "Social Media Management",
        "Digital Marketing",
        "SEO",
    ],
    "DevOps & Security": [
        "DevOps",
        "Cyber Security",
        "Managed Technology Services",
        "System & Network Administration",
    ],
    "CRM & SaaS": ["Custom Software Development", "SaaS Development"],
};

function getFilterGroup(services: string[]): string {
    for (const [group, groupServices] of Object.entries(FILTER_GROUPS)) {
        if (services.some((s) => groupServices.includes(s))) return group;
    }
    return "Other";
}

export default function CaseStudiesPage() {
    const [selectedFilter, setSelectedFilter] = useState("All");

    const cases = caseStudies.filter((item) => item.is_visible);
    const filters = ["All", ...Object.keys(FILTER_GROUPS)];
    const filteredCases =
        selectedFilter === "All"
            ? cases
            : cases.filter(
                  (item) => getFilterGroup(item.services) === selectedFilter,
              );

    return (
        <Layout>
            <section className="about-hero">
                <div className="shell about-hero-inner">
                    <p className="eyebrow">Case Studies</p>
                    <h1 className="about-hero-title">
                        Technology projects,
                        <br />
                        <em>examined in depth.</em>
                    </h1>
                    <p className="about-hero-copy">
                        Selected scenarios across e-commerce infrastructure, AI
                        automation, mobile development, DevOps, branding, and
                        enterprise software. Each case study examines a real
                        business problem and the technical approach to solving
                        it. Illustrative scenarios are clearly labelled.
                    </p>
                </div>
            </section>

            <section className="section shell">
                <div
                    className="filters"
                    role="group"
                    aria-label="Filter case studies by category"
                >
                    {filters.map((filter) => (
                        <button
                            className={
                                selectedFilter === filter ? "selected" : ""
                            }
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
                    {filteredCases.map((item) => (
                        <Link
                            href={`/case-studies/${item.slug}`}
                            key={item.id}
                            className="work-card"
                        >
                            <div className="work-card-visual-placeholder" aria-hidden="true">
                                <span className="work-card-industry-icon">{item.industry.charAt(0)}</span>
                            </div>
                            <div>
                                <span>{item.industry}</span>
                                <h2>{item.title}</h2>
                                <p>{item.summary}</p>
                                <span className="work-card-badge">
                                    {item.projectType}
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <CTA />
        </Layout>
    );
}

export { meta };
