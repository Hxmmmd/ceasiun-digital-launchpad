import { CTA, Layout, meta } from "@/components/site";
import Link from "next/link";
import AboutMap from "@/components/AboutMap";
import {
    ArrowUpRight,
    CheckCircle2,
    Layers,
    MessageSquare,
    Target,
} from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "About Ceasiun",
    description:
        "Ceasiun helps businesses go digital and grow through connected engineering, marketing, automation, and managed operations.",
};

const values = [
    {
        icon: Target,
        label: "Requirements before recommendations",
        body: "We start with the problem to solve, not a package to sell. Every service recommendation follows a clear understanding of the client's actual challenge and goal.",
    },
    {
        icon: Layers,
        label: "Connected across disciplines",
        body: "Brand, software, marketing, automation, and infrastructure can operate as one coordinated system. We work across all of them so nothing falls between the gaps.",
    },
    {
        icon: CheckCircle2,
        label: "Transparency at every milestone",
        body: "You always know what is being built, what is being reviewed, and what comes next. Scope, timeline, and decisions are documented and shared throughout.",
    },
    {
        icon: MessageSquare,
        label: "Accountability through delivery",
        body: "Ceasiun does not hand off and disappear. Post-launch support, performance monitoring, and ongoing managed services are part of how we work.",
    },
];

export default function AboutPage() {
    return (
        <Layout>
            {/* ── Hero ──────────────────────────────────────────────────────────── */}
            <section className="about-hero">
                <div className="shell about-hero-inner">
                    <p className="eyebrow">About Ceasiun</p>
                    <h1 className="about-hero-title">
                        A digital partner built for
                        <br />
                        <em>long-term accountability.</em>
                    </h1>
                    <p className="about-hero-copy">
                        Ceasiun helps businesses go digital and grow through
                        connected engineering, marketing, automation, and
                        managed operations.
                    </p>
                    <div className="about-hero-actions">
                        <Link
                            href="/start-project"
                            className="button button-primary"
                        >
                            Work with us <ArrowUpRight size={16} />
                        </Link>
                        <Link
                            href="/team"
                            className="button"
                            style={{ border: "1px solid var(--border)" }}
                        >
                            Meet the team
                        </Link>
                    </div>
                </div>
            </section>

            {/* ── Our Story ─────────────────────────────────────────────────────── */}
            <section className="new-section">
                <div className="shell split story">
                    <div>
                        <p className="eyebrow">Our Story</p>
                        <h2>
                            Started focused.
                            <br />
                            <em>Growing deliberately.</em>
                        </h2>
                    </div>
                    <div>
                        <p>
                            Founded in 2024 by Hammad Hanif, Ceasiun began with
                            a core team of 10 digital specialists. Today, our
                            team has grown to 21 people working across software
                            engineering, growth marketing, visual design, AI
                            automation, cybersecurity, and managed
                            infrastructure.
                        </p>
                        <p>
                            Our growth is driven by a simple model: understand
                            the client's real business challenge, assemble the
                            right specialist capabilities, and maintain clear
                            accountability through execution and post-launch
                            support.
                        </p>
                        <p>
                            We do not add services because they are popular. We
                            add them because we find the same gap appearing
                            across clients, and because we can staff that gap
                            with people who know what they are doing.
                        </p>
                    </div>
                </div>
            </section>

            {/* ── Principles ────────────────────────────────────────────────────── */}
            <section className="new-section">
                <div className="shell">
                    <div
                        className="section-intro compact"
                        style={{ marginBottom: "3rem" }}
                    >
                        <p className="eyebrow">How we work</p>
                        <h2>
                            Four principles that shape
                            <br />
                            <em>every engagement.</em>
                        </h2>
                    </div>
                    <div className="about-values-grid">
                        {values.map((v) => {
                            const Icon = v.icon;
                            return (
                                <article
                                    key={v.label}
                                    className="about-value-card"
                                >
                                    <span
                                        className="about-value-icon"
                                        aria-hidden="true"
                                    >
                                        <Icon size={20} strokeWidth={1.7} />
                                    </span>
                                    <h3>{v.label}</h3>
                                    <p>{v.body}</p>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── Team band ─────────────────────────────────────────────────────── */}
            <section className="team-band">
                <div className="shell">
                    <p className="eyebrow">Team & Culture</p>
                    <h2>Different disciplines. Shared standards.</h2>
                    <div className="culture-grid">
                        {[
                            { value: "21", label: "Team members" },
                            { value: "9", label: "Connected practices" },
                            { value: "1", label: "Delivery culture" },
                        ].map((stat) => (
                            <div key={stat.label}>
                                <strong>{stat.value}</strong>
                                <span>{stat.label}</span>
                            </div>
                        ))}
                    </div>
                    <p
                        className="muted-note"
                        style={{ maxWidth: "52ch", marginBottom: "1.5rem" }}
                    >
                        Our team spans software engineers, marketing
                        strategists, visual designers, AI specialists,
                        cybersecurity analysts, and operations managers.
                        Everyone works to the same delivery standard regardless
                        of discipline.
                    </p>
                    <p
                        className="muted-note"
                        style={{
                            maxWidth: "52ch",
                            marginBottom: "2rem",
                            fontSize: "0.82rem",
                        }}
                    >
                        Detailed team profiles and photography will be published
                        upon verification. Ceasiun does not display placeholder
                        staff or unverified claims.
                    </p>
                    <Link href="/team" className="text-link">
                        Learn about the team{" "}
                        <ArrowUpRight size={15} style={{ display: "inline" }} />
                    </Link>
                </div>
            </section>

            {/* ── Location ──────────────────────────────────────────────────────── */}
            <section className="new-section">
                <div className="shell">
                    <div className="about-location-grid">
                        <div className="about-location-info">
                            <p className="eyebrow">Headquarters</p>
                            <h2>
                                Find <em>Ceasiun.</em>
                            </h2>
                            <address className="about-address">
                                <strong>Ceasiun</strong>
                                <br />
                                I. I. Chundrigar Road
                                <br />
                                Uni Plaza, Suite #1020
                                <br />
                                Karachi, Pakistan
                            </address>
                            <div className="about-hours">
                                <p
                                    className="eyebrow"
                                    style={{ marginBottom: "0.5rem" }}
                                >
                                    Office hours
                                </p>
                                <p>Monday – Friday: 11:00 AM – 8:00 PM</p>
                                <p>Saturday: 11:00 AM – 5:00 PM</p>
                                <p>Sunday: Closed</p>
                            </div>
                            <a
                                href="https://maps.app.goo.gl/xR5ne8MuStow1pb76"
                                target="_blank"
                                rel="noreferrer"
                                className="button"
                                style={{
                                    border: "1px solid var(--border)",
                                    marginTop: "1.5rem",
                                }}
                            >
                                Get directions <ArrowUpRight size={15} />
                            </a>
                        </div>
                        <div className="about-map-wrap">
                            <AboutMap />
                        </div>
                    </div>
                </div>
            </section>

            <CTA />
        </Layout>
    );
}

export { meta };
