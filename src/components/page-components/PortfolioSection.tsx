"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { caseStudies } from "@/data/case-studies";
import { getCaseStudyVisual } from "@/components/case-study-visuals/registry";
import { RotatingBrandTile } from "@/components/page-components/RotatingBrandTile";

const FEATURED_ID = "cs-02";
const SUPPORTING_IDS = ["cs-07", "cs-09", "cs-10"];
const WORK_HEADING_WORDS = ["design.", "strategy.", "technology.", "innovation."];

export function PortfolioSection() {
    const featured = caseStudies.find((cs) => cs.id === FEATURED_ID)!;
    const supporting = SUPPORTING_IDS.map((id) => caseStudies.find((cs) => cs.id === id)!);
    return (
        <section id="work" className="new-section work-section">
            <div className="shell">
                <div className="work-header work-header--centered">
                    <p className="eyebrow">Selected Work</p>
                    <h2>
                        Problems we solve through{" "}
                        <RotatingBrandTile words={WORK_HEADING_WORDS} />
                    </h2>
                    <p className="work-header-sub">
                        Selected case studies across our core capabilities.
                    </p>
                </div>

                <div className="work-case-grid" aria-label="Selected case studies">
                    {[featured, ...supporting].map((cs, i) => {
                        const Visual = getCaseStudyVisual(cs.id);
                        return (
                            <motion.article
                                key={cs.id}
                                className="work-case-card"
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.35, delay: i * 0.06 }}
                                viewport={{ once: true }}
                            >
                                <Link
                                    href={`/work/${cs.slug}`}
                                    className="work-case-link"
                                    aria-label={`Read the ${cs.shortTitle} case study`}
                                >
                                    <span className="work-case-preview" aria-hidden="true">
                                        {Visual && <Visual />}
                                    </span>
                                    <span className="work-case-copy">
                                        <span className="work-case-category">{cs.serviceCategory}</span>
                                        <span className="work-case-title">{cs.shortTitle}</span>
                                        <span className="work-case-result">{cs.result}</span>
                                        <span className="work-case-cta">
                                            View case study <ArrowUpRight size={13} />
                                        </span>
                                    </span>
                                </Link>
                            </motion.article>
                        );
                    })}
                </div>

                <div className="work-cta-row">
                    <Link href="/work" className="work-cta-btn">
                        Explore all case studies <ArrowUpRight size={16} />
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default PortfolioSection;
