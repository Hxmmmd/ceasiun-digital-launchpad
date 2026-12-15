import { CTA, Layout } from "@/components/site";
import Link from "next/link";
import type { Metadata } from "next";
import {
    Bot,
    Briefcase,
    Brush,
    ChartNoAxesCombined,
    CloudCog,
    Code2,
    Palette,
    ShieldCheck,
    Sparkles,
    ArrowUpRight,
} from "lucide-react";

export const metadata: Metadata = {
    title: "Our Team — Ceasiun",
    description:
        "The specialists behind Ceasiun — 21 people across 9 connected digital practices.",
    alternates: { canonical: "/team" },
};


const practices = [
    {
        icon: Code2,
        label: "Software Engineering",
        desc: "Full-stack web and mobile development. MERN, Next.js, React Native, Shopify, WordPress, and custom SaaS architecture.",
    },
    {
        icon: ChartNoAxesCombined,
        label: "Growth Marketing",
        desc: "Search, paid media, content strategy, and performance analytics. Campaigns are structured around measurable business outcomes.",
    },
    {
        icon: Palette,
        label: "Visual Design",
        desc: "UI/UX design, brand identity, and digital collateral. Work spans Figma-first product design through to marketing systems.",
    },
    {
        icon: Bot,
        label: "AI & Automation",
        desc: "Custom AI agents, workflow automation, chatbot development, CRM automation, and LLM-based visibility strategies.",
    },
    {
        icon: ShieldCheck,
        label: "Cybersecurity",
        desc: "Penetration testing, vulnerability assessments, WAF configuration, SSL infrastructure, and ongoing security monitoring.",
    },
    {
        icon: CloudCog,
        label: "Managed Infrastructure",
        desc: "DevOps, cloud infrastructure, CI/CD pipelines, server administration, and network management.",
    },
    {
        icon: Sparkles,
        label: "Social Media Management",
        desc: "Account management, content calendars, community engagement, and outreach across all major platforms.",
    },
    {
        icon: Brush,
        label: "Brand Strategy",
        desc: "Brand positioning, voice guidelines, visual identity systems, and brand consultancy.",
    },
    {
        icon: Briefcase,
        label: "Client Operations",
        desc: "Project management, QA, documentation, and post-launch support coordination.",
    },
];

const teamStats = [
    { value: "21", label: "Team members" },
    { value: "9", label: "Practice areas" },
    { value: "5+", label: "Years operating" },
    { value: "50+", label: "Clients served" },
];

export default function TeamPage() {
    return (
        <Layout>
            {/* ── Hero ──────────────────────────────────────────────────────────── */}
            <section className="team-hero">
                <div className="shell team-hero-inner">
                    <p className="eyebrow">Our Team</p>
                    <h1 className="team-hero-title">
                        Specialists,
                        <br />
                        <em>not generalists.</em>
                    </h1>
                    <p className="team-hero-copy">
                        21 people across 9 connected digital practices. Every
                        discipline operates to the same delivery standard.
                    </p>
                    <div className="team-stats-row">
                        {teamStats.map((s) => (
                            <div key={s.label} className="team-stat">
                                <strong>{s.value}</strong>
                                <span>{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Who we are ────────────────────────────────────────────────────── */}
            <section className="new-section">
                <div className="shell split story">
                    <div>
                        <p className="eyebrow">Who we are</p>
                        <h2>
                            Built discipline <em>by discipline.</em>
                        </h2>
                    </div>
                    <div>
                        <p>
                            Ceasiun is not a one-person agency with outsourced
                            execution. Our team was built discipline by
                            discipline, adding capabilities only when we could
                            staff them with people who already knew what they
                            were doing.
                        </p>
                        <p>
                            That means when you engage Ceasiun for website
                            development, the work is handled by engineers. When
                            you engage for marketing, it is handled by people
                            who have run campaigns. When you need both, we
                            coordinate them as a connected system — not as
                            separate vendors who have never spoken.
                        </p>
                        <p>
                            As of 2024, we are 21 people. We grow slowly and by
                            design.
                        </p>
                    </div>
                </div>
            </section>

            {/* ── Practices grid ────────────────────────────────────────────────── */}
            <section className="new-section">
                <div className="shell">
                    <div
                        className="section-intro compact"
                        style={{ marginBottom: "3rem" }}
                    >
                        <p className="eyebrow">9 practices</p>
                        <h2>
                            What our team <em>covers.</em>
                        </h2>
                    </div>
                    <div className="practices-grid">
                        {practices.map((p) => {
                            const Icon = p.icon;
                            return (
                                <article
                                    key={p.label}
                                    className="practice-card"
                                >
                                    <span
                                        className="practice-icon"
                                        aria-hidden="true"
                                    >
                                        <Icon size={22} strokeWidth={1.6} />
                                    </span>
                                    <h3>{p.label}</h3>
                                    <p>{p.desc}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── Culture section ───────────────────────────────────────────────── */}
            <section className="new-section team-culture-section">
                <div className="shell split story">
                    <div>
                        <p className="eyebrow">How we work</p>
                        <h2>
                            Coordination, <em>not chaos.</em>
                        </h2>
                    </div>
                    <div>
                        <p>
                            Disciplines that share delivery standards and
                            communication patterns can work as a system rather
                            than a collection of contractors. When a designer
                            hands off to a developer here, the brief has not
                            changed three times and the specs are written in a
                            language the developer can use.
                        </p>
                        <p>
                            We run transparent project management: every client
                            can see what is in progress, what is in review, and
                            what is next. Decisions are documented. Scope
                            changes are caught early. Post-launch support is
                            part of the engagement, not an afterthought.
                        </p>
                    </div>
                </div>
            </section>

            {/* ── Transparency band ─────────────────────────────────────────────── */}
            <section className="team-band">
                <div className="shell">
                    <p className="eyebrow">Transparency</p>
                    <h2>On team profiles.</h2>
                    <p
                        className="muted-note"
                        style={{
                            maxWidth: "56ch",
                            marginTop: "1.25rem",
                            lineHeight: 1.75,
                        }}
                    >
                        Detailed individual profiles and photography will be
                        published as they are verified and approved. Ceasiun
                        does not display placeholder staff, stock photography,
                        or unverified claims. If you would like to know who
                        would be working on your project, ask in a discovery
                        call and we will introduce the relevant people directly.
                    </p>
                    <div
                        style={{
                            marginTop: "2rem",
                            display: "flex",
                            gap: "1.25rem",
                            flexWrap: "wrap",
                        }}
                    >
                        <Link
                            href="/start-project"
                            className="button button-primary"
                        >
                            Start a conversation <ArrowUpRight size={16} />
                        </Link>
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

            <CTA />
        </Layout>
    );
}
