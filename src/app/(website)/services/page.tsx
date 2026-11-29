import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CTA, Layout } from "@/components/site";
import { samples } from "@/data/site-data";
import { InteractiveServiceExplorer } from "@/components/page-components/InteractiveServiceExplorer";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Services — Ceasiun",
    description:
        "Ten specialist practices, connected around the outcomes your business needs.",
};

export default function ServicesPage() {
    return (
        <Layout>
            {/* ── Hero ──────────────────────────────────────────────────────────── */}
            <section className="about-hero">
                <div className="shell about-hero-inner">
                    <p className="eyebrow">Services</p>
                    <h1 className="about-hero-title">
                        Capability without
                        <br />
                        <em>fragmentation.</em>
                    </h1>
                    <p className="about-hero-copy">
                        Ten specialist practices, connected around the outcomes
                        your business needs. Select a service to explore it.
                    </p>
                </div>
            </section>

            {/* ── Service explorer ──────────────────────────────────────────────── */}
            <section className="new-section">
                <div className="shell">
                    <InteractiveServiceExplorer />
                </div>
            </section>

            {/* ── Related work ──────────────────────────────────────────────────── */}
            <section className="new-section">
                <div className="shell">
                    <p className="eyebrow">Related work</p>
                    <h2>
                        See it in <em>practice.</em>
                    </h2>
                    <div className="mini-grid" style={{ marginTop: "2rem" }}>
                        {samples.map((sample) => (
                            <Link
                                key={sample.slug}
                                href={`/work/${sample.slug}`}
                            >
                                <span>{sample.category}</span>
                                <h3>{sample.title}</h3>
                                <span className="mini-arrow">
                                    View case study{" "}
                                    <ArrowUpRight
                                        size={13}
                                        aria-hidden="true"
                                    />
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <CTA />
        </Layout>
    );
}
