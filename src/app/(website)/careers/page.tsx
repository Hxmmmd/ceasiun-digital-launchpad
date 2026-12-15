import type { Metadata } from "next";
import Link from "next/link";
import {
    ArrowUpRight,
    BookOpen,
    CheckCircle2,
    Layers,
    MessageSquare,
    Search,
    Send,
} from "lucide-react";
import { Layout, CTA, meta } from "@/components/site";
import { careerOpenings } from "@/data/careers";

export const metadata: Metadata = {
    title: "Careers — Ceasiun",
    description:
        "Join the Ceasiun team. We're building a connected digital agency where specialists do serious work with people who care about details.",
    alternates: { canonical: "/careers" },
};


const values = [
    {
        icon: CheckCircle2,
        label: "Own the outcome",
        desc: "We work in outcomes, not outputs. If the goal shifts, you shift with it — nobody waits for a manager to notice.",
    },
    {
        icon: BookOpen,
        label: "Stay curious",
        desc: "Every discipline here overlaps. The best people learn across boundaries and bring that breadth into their work.",
    },
    {
        icon: MessageSquare,
        label: "Communicate clearly",
        desc: "Ambiguity costs everyone time. We write clearly, raise blockers early, and prefer a short call over a long email thread.",
    },
    {
        icon: Layers,
        label: "Make it maintainable",
        desc: "Build as if someone else will own it tomorrow. Clear code, documented decisions, and no shortcuts that create a future emergency.",
    },
];

const hiringSteps = [
    {
        icon: Send,
        step: "01",
        label: "Apply",
        desc: "Send us your background and what interests you.",
    },
    {
        icon: MessageSquare,
        step: "02",
        label: "Conversation",
        desc: "A short call to understand fit — ours and yours.",
    },
    {
        icon: Layers,
        step: "03",
        label: "Assessment",
        desc: "A short, relevant task or discussion based on the role you're applying for.",
    },
    {
        icon: CheckCircle2,
        step: "04",
        label: "Offer",
        desc: "If the fit is clear, we move quickly.",
    },
];

export default function CareersPage() {
    const jobs = careerOpenings.filter((c) => c.is_visible);

    return (
        <Layout>
            {/* ── Hero ──────────────────────────────────────────────────────────── */}
            <section className="careers-hero">
                <div className="shell careers-hero-inner">
                    <p className="eyebrow">Careers</p>
                    <h1 className="careers-hero-title">
                        Do serious work with
                        <br />
                        <em>people who care.</em>
                    </h1>
                    <p className="careers-hero-copy">
                        We value clear thinking, ownership, honest
                        communication, and the discipline to keep improving. If
                        those sound like your defaults, we should talk.
                    </p>
                    <div className="careers-hero-actions">
                        <a href="#positions" className="button button-primary">
                            View open positions <ArrowUpRight size={16} />
                        </a>
                        <Link
                            href="/about"
                            className="button"
                            style={{ border: "1px solid var(--border)" }}
                        >
                            About Ceasiun
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── Culture values ────────────────────────────────────────────────── */}
            <section className="new-section">
                <div className="shell">
                    <div
                        className="section-intro compact"
                        style={{ marginBottom: "3rem" }}
                    >
                        <p className="eyebrow">What we value</p>
                        <h2>
                            How we work, <em>every day.</em>
                        </h2>
                    </div>
                    <div className="careers-values-grid">
                        {values.map((v) => {
                            const Icon = v.icon;
                            return (
                                <article
                                    key={v.label}
                                    className="careers-value-card"
                                >
                                    <span
                                        className="careers-value-icon"
                                        aria-hidden="true"
                                    >
                                        <Icon size={20} strokeWidth={1.7} />
                                    </span>
                                    <h3>{v.label}</h3>
                                    <p>{v.desc}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── Hiring process ────────────────────────────────────────────────── */}
            <section className="new-section careers-process-section">
                <div className="shell">
                    <div
                        className="section-intro compact"
                        style={{ marginBottom: "3rem" }}
                    >
                        <p className="eyebrow">How we hire</p>
                        <h2>
                            A clear process, <em>no surprises.</em>
                        </h2>
                    </div>
                    <div className="careers-process-steps">
                        {hiringSteps.map((s) => {
                            const Icon = s.icon;
                            return (
                                <div
                                    key={s.step}
                                    className="careers-process-step"
                                >
                                    <div className="careers-step-top">
                                        <span className="careers-step-num">
                                            {s.step}
                                        </span>
                                        <span
                                            className="careers-step-icon"
                                            aria-hidden="true"
                                        >
                                            <Icon size={18} strokeWidth={1.7} />
                                        </span>
                                    </div>
                                    <h3>{s.label}</h3>
                                    <p>{s.desc}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── Open positions ────────────────────────────────────────────────── */}
            <section id="positions" className="new-section">
                <div className="shell">
                    <div
                        className="section-intro compact"
                        style={{ marginBottom: "3rem" }}
                    >
                        <p className="eyebrow">Open positions</p>
                        <h2>
                            Join the <em>team.</em>
                        </h2>
                    </div>

                    {jobs.length > 0 ? (
                        <div className="careers-jobs-list">
                            {jobs.map((job) => (
                                <article
                                    key={job.id}
                                    className="careers-job-card"
                                >
                                    <div className="careers-job-info">
                                        <h3>{job.title}</h3>
                                        <div className="careers-job-meta">
                                            <span className="careers-job-tag">
                                                {job.location}
                                            </span>
                                            <span className="careers-job-tag">
                                                {job.type}
                                            </span>
                                        </div>
                                        <p>{job.description}</p>
                                    </div>
                                    <Link
                                        href={`/careers/apply/${job.id}`}
                                        className="button button-primary careers-apply-btn"
                                    >
                                        Apply Now <ArrowUpRight size={15} />
                                    </Link>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="careers-empty-state">
                            <span
                                className="careers-empty-icon"
                                aria-hidden="true"
                            >
                                <Search size={32} strokeWidth={1.3} />
                            </span>
                            <h3>No open roles right now.</h3>
                            <p>
                                We hire for specific needs, not to fill seats.
                                When the right role opens, we announce it on
                                LinkedIn and our social channels. Follow us to
                                stay informed.
                            </p>
                            <div className="careers-empty-actions">
                                <Link
                                    href="/contact"
                                    className="button button-primary"
                                >
                                    Send a general inquiry{" "}
                                    <ArrowUpRight size={15} />
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            <CTA />
        </Layout>
    );
}

export { meta };
