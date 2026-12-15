"use client";

import Link from "next/link";
import {
    ArrowUpRight,
    Plus,
    Code2,

    Megaphone,
    Bot,
    Palette,
    FileText,
    Lightbulb,
    CalendarCheck,
    CheckCircle2,
    Bell,
    FolderOpen,
    MessageSquare,
    BarChart3,
    Monitor,
    Shield,
    CreditCard,
    Users,
    Wrench,
    Zap,
    Circle,
    RotateCcw,
} from "lucide-react";
import { Layout } from "@/components/site";
import { Button } from "@/components/ui/button";
import FaultyTerminal from "@/components/External/TechBackground";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TestimonialsMarquee } from "@/components/page-components/TestimonialsMarquee";
import { FAQComponent } from "@/components/page-components/FAQComponent";
import { InteractiveServiceExplorer } from "@/components/page-components/InteractiveServiceExplorer";
import ProcessTimeline from "@/components/page-components/ProcessTimeline";
import { blogPosts } from "@/data/blog-posts";
import { blogThumbnails } from "@/components/blog-visuals/thumbnails/registry";
import { DisciplineExplorer } from "@/components/page-components/DisciplineExplorer";
import { PortfolioSection } from "@/components/page-components/PortfolioSection";
import { TechEcosystemSection } from "@/components/page-components/TechEcosystemSection";
import { WhoWeWorkWith } from "@/components/page-components/WhoWeWorkWith";
import { RotatingBrandTile } from "@/components/page-components/RotatingBrandTile";

function FadeInSection({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
    const ref = React.useRef<HTMLDivElement>(null);
    const [visible, setVisible] = React.useState(false);
    React.useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
            { threshold: 0.12 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);
    return (
        <div
            ref={ref}
            className={`fade-in-section${visible ? " is-visible" : ""}${className ? ` ${className}` : ""}`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
}

const faqGroups = [
    {
        label: "General",
        items: [
            ["What kind of businesses do you work with?", "Ceasiun works with startups, small businesses, growing teams, e-commerce businesses, and larger enterprises. We adapt to your situation — from a first digital product to a complex business system."],
            ["Do you work with businesses outside Pakistan?", "Yes. We work with clients internationally. Projects are managed remotely with structured communication, shared workspaces, and milestone-based delivery."],
            ["Can you build custom software for my business?", "Yes. We build CRM systems, management dashboards, inventory tools, e-commerce platforms, and other bespoke software built around your specific requirements."],
            ["Do you develop mobile applications?", "Yes. We develop iOS and Android applications using React Native, allowing a single codebase to work across both platforms without compromising the native experience."],
        ],
    },
    {
        label: "Projects",
        items: [
            ["How do projects begin?", "Every project starts with a conversation about your objective, current situation, and desired outcome. From there, we define scope, milestones, and a clear first step — before any commitment is made."],
            ["What does the project process look like?", "We follow a structured process: Discovery → Planning → Design & Development → Testing & Delivery → Ongoing Support. You have full visibility at every stage through the client workspace."],
            ["Can I track my project in real time?", "Yes. Every project comes with a client workspace where you can see progress, review deliverables, leave feedback, and access all project files and invoices."],
            ["What if my requirements change during the project?", "Reasonable scope changes are part of the process. We discuss changes openly, assess their impact on timeline and cost, and agree on how to proceed before implementation."],
        ],
    },
    {
        label: "Payments",
        items: [
            ["How are payments structured?", "Projects require a 30% advance to begin. The remaining balance is paid across defined project milestones. Local and international payment methods are supported."],
            ["Do you offer monthly services?", "Yes. We offer monthly retainer arrangements for ongoing development, marketing, managed technology services, and long-term partnerships."],
            ["Is there a minimum project size?", "We work with projects of varying sizes. The right starting point is a conversation about what you need — from that we can tell you whether and how we can help."],
        ],
    },
];

const faqs = faqGroups[0].items;

const credibilityStats = [
    {
        value: "200",
        suffix: "+",
        label: "Campaigns launched",
        descriptor: "Digital campaigns delivered across web, mobile, marketing, and software.",
        isRating: false,
    },
    {
        value: "50",
        suffix: "+",
        label: "Clients worldwide",
        descriptor: "From early-stage startups to established enterprises across multiple industries.",
        isRating: false,
    },
    {
        value: "5",
        suffix: "+",
        label: "Years of experience",
        descriptor: "Building digital products, running marketing, and operating technology infrastructure.",
        isRating: false,
    },
    {
        value: "4.9",
        suffix: "",
        label: "Client rating",
        descriptor: "Average score from verified project reviews.",
        isRating: true,
    },
];

const svcOutcomePhrases = ["Build", "Grow", "Automate", "Protect", "Manage"];

const tilePhrases = [
    "Websites",
    "Apps",
    "Marketing",
    "Automation",
    "Branding",
    "Security",
];

function SvcTile() {
    const [idx, setIdx] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => {
            setIdx((p) => (p + 1) % svcOutcomePhrases.length);
        }, 2600);
        return () => clearInterval(timer);
    }, []);
    return (
        <motion.span
            layout
            className="brand-tile"
            transition={{ layout: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } }}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={`svc-${svcOutcomePhrases[idx]}`}
                    initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                    transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                    aria-live="polite"
                    aria-atomic="true"
                    style={{ display: "block", whiteSpace: "nowrap" }}
                >
                    {svcOutcomePhrases[idx]}
                </motion.span>
            </AnimatePresence>
        </motion.span>
    );
}

function BrandTile() {
    const [idx, setIdx] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setIdx((p) => (p + 1) % tilePhrases.length);
        }, 2800);
        return () => clearInterval(timer);
    }, []);

    return (
        <motion.span
            layout
            className="brand-tile"
            transition={{ layout: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } }}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={tilePhrases[idx]}
                    initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                    transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                    aria-live="polite"
                    aria-atomic="true"
                    style={{ display: "block", whiteSpace: "nowrap" }}
                >
                    {tilePhrases[idx]}
                </motion.span>
            </AnimatePresence>
        </motion.span>
    );
}


function CredibilityMetric({
    value, suffix, label,
}: { value: string; suffix: string; label: string; descriptor: string; isRating: boolean }) {
    const numericValue = Number.parseFloat(value);
    const [count, setCount] = React.useState(0);
    const [triggered, setTriggered] = React.useState(false);
    const ref = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(
            ([entry]) => { if (entry.isIntersecting) { setTriggered(true); obs.disconnect(); } },
            { threshold: 0.4 }
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    React.useEffect(() => {
        if (!triggered) return;
        const duration = 1600;
        const start = performance.now();
        const raf = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setCount(numericValue * eased);
            if (p < 1) requestAnimationFrame(raf);
        };
        const id = requestAnimationFrame(raf);
        return () => cancelAnimationFrame(id);
    }, [triggered, numericValue]);

    const formatted = numericValue % 1 === 0 ? Math.round(count).toString() : count.toFixed(1);

    return (
        <div ref={ref} className="cred-metric">
            <span className="cred-metric-num">
                {triggered ? formatted : (numericValue % 1 === 0 ? "0" : "0.0")}
                {suffix}
            </span>
            <span className="cred-metric-label">{label}</span>
        </div>
    );
}

function CredibilitySection() {
    return (
        <section id="trust" className="cred-section" aria-label="Ceasiun in numbers">
            <div className="cred-top-line" aria-hidden="true" />
            <div className="shell cred-grid">
                {credibilityStats.map((s) => (
                    <CredibilityMetric key={s.label} {...s} />
                ))}
            </div>
            <div className="cred-bottom-line" aria-hidden="true" />
        </section>
    );
}

/* ── What You Get benefit visuals ──────────────────────────────── */

function DashboardTabVisual() {
    return (
        <div className="ft-db-mock">
            <div className="ft-portal-chrome">
                <span className="pmc-dot" /><span className="pmc-dot" /><span className="pmc-dot" />
                <span className="pmc-url">portal.ceasiun.com</span>
                <span className="ft-pmc-actions">
                    <span className="ft-pmc-notify"><Bell size={9} /><span className="ft-pmc-notify-dot" /></span>
                    <span className="ft-pmc-avatar">JD</span>
                </span>
            </div>
            <div className="ft-db-body">
                <nav className="ft-db-sidebar ft-db-enter ft-db-enter--0">
                    <div className="ft-db-logo">C</div>
                    <ul className="ft-db-nav">
                        {([
                            { icon: BarChart3, label: "Overview", active: true },
                            { icon: FolderOpen, label: "Projects" },
                            { icon: FileText, label: "Deliverables" },
                            { icon: Bell, label: "Activity", badge: "3" },
                            { icon: MessageSquare, label: "Messages" },
                        ] as const).map((item) => (
                            <li key={item.label} className={`ft-db-nav-item${"active" in item && item.active ? " ft-db-nav-item--active" : ""}`}>
                                <item.icon size={11} />
                                <span>{item.label}</span>
                                {"badge" in item && item.badge && <span className="ft-db-nav-badge">{item.badge}</span>}
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="ft-db-main">
                    <div className="ft-db-topbar ft-db-enter ft-db-enter--1">
                        <span className="ft-db-greeting">Homepage Redesign</span>
                        <span className="portal-status portal-status--active">In Progress</span>
                    </div>
                    <div className="ft-db-project-card ft-db-enter ft-db-enter--2">
                        <div className="portal-progress-row"><span>Overall progress</span><span className="portal-progress-pct">68%</span></div>
                        <div className="portal-progress-track"><div className="portal-progress-fill ft-db-progress-anim" style={{ width: "0%" }} /></div>
                        <div className="portal-milestones" style={{ marginTop: 6 }}>
                            {["Discovery","Design","Build","Review","Launch"].map((s, i) => (
                                <React.Fragment key={s}>
                                    <span className={`pm-step${i < 2 ? " pm-done" : ""}${i === 2 ? " pm-active" : ""}`}>{s}</span>
                                    {i < 4 && <span className="pm-sep" />}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                    <div className="ft-db-stats ft-db-enter ft-db-enter--3">
                        {[
                            { num: "12d", label: "Remaining" },
                            { num: "4/5", label: "Milestones" },
                            { num: "2", label: "Approvals" },
                        ].map((s) => (
                            <div key={s.label} className="portal-stat">
                                <span className="portal-stat-num">{s.num}</span>
                                <span className="portal-stat-label">{s.label}</span>
                            </div>
                        ))}
                    </div>
                    <div className="ft-db-activity ft-db-enter ft-db-enter--4">
                        <span className="ft-p-updates-title">Recent Activity</span>
                        <ul className="portal-updates-list">
                            {[
                                { text: "Design approved", time: "2h ago", dot: "green" },
                                { text: "Files uploaded", time: "Yesterday", dot: "blue" },
                                { text: "Feedback requested", time: "3d ago", dot: "muted" },
                            ].map((u) => (
                                <li key={u.text}>
                                    <span className={`pul-icon pul-icon--${u.dot}`}><CheckCircle2 size={9} /></span>
                                    <div><span>{u.text}</span><small>{u.time}</small></div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

function TransparencyTabVisual() {
    const phases = [
        { label: "Discovery", status: "done", detail: "Completed" },
        { label: "Design", status: "done", detail: "Approved" },
        { label: "Development", status: "active", detail: "55% — Week 7" },
        { label: "Review", status: "upcoming", detail: "Starting soon" },
        { label: "Launch", status: "upcoming", detail: "Scheduled" },
    ];
    return (
        <div className="ft-transparency-mock">
            <div className="ft-tm-header">
                <span className="ft-tm-project">E-commerce Platform</span>
                <span className="portal-status portal-status--active">Week 7 of 12</span>
            </div>
            <div className="ft-tm-timeline-wrap">
                <div className="ft-tm-svg-col">
                    <svg viewBox="0 0 12 110" width="12" height="110" style={{ overflow: "visible" }}>
                        <line className="ft-tl-line ft-tl-line--done ft-tl-line--l1" x1="6" y1="12" x2="6" y2="27" strokeWidth="1.5" strokeLinecap="round" pathLength="1" />
                        <line className="ft-tl-line ft-tl-line--done ft-tl-line--l2" x1="6" y1="35" x2="6" y2="50" strokeWidth="1.5" strokeLinecap="round" pathLength="1" />
                        <line className="ft-tl-line ft-tl-line--active ft-tl-line--l3" x1="6" y1="59" x2="6" y2="74" strokeWidth="1.5" strokeLinecap="round" pathLength="1" />
                        <line className="ft-tl-line ft-tl-line--future ft-tl-line--l4" x1="6" y1="82" x2="6" y2="97" strokeWidth="1.5" strokeLinecap="round" pathLength="1" />
                        <circle className="ft-tl-dot ft-tl-dot--done ft-tl-c1" cx="6" cy="8" r="3.5" />
                        <circle className="ft-tl-dot ft-tl-dot--done ft-tl-c2" cx="6" cy="31" r="3.5" />
                        <circle className="ft-tl-pulse-ring" cx="6" cy="54" r="3.5" />
                        <circle className="ft-tl-dot ft-tl-dot--active ft-tl-c3" cx="6" cy="54" r="3.5" />
                        <circle className="ft-tl-dot ft-tl-dot--future ft-tl-c4" cx="6" cy="78" r="3" />
                        <circle className="ft-tl-dot ft-tl-dot--future ft-tl-c5" cx="6" cy="101" r="3" />
                    </svg>
                </div>
                <div className="ft-tm-labels-col">
                    {phases.map((p, i) => (
                        <div key={p.label} className={`ft-tm-phase-row ft-tl-label--${i + 1}`}>
                            <span className={`ft-tm-phase-label ft-tm-phase--${p.status}`}>{p.label}</span>
                            <span className="ft-tm-phase-detail">{p.detail}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="ft-tm-details" style={{ marginTop: "0.75rem" }}>
                <div className="ft-tm-detail-card">
                    <span className="ft-tm-detail-label">Current phase</span>
                    <strong>Development — Backend API</strong>
                    <div className="portal-progress-track" style={{ marginTop: "0.4rem" }}><div className="portal-progress-fill" style={{ width: "55%" }} /></div>
                    <span className="ft-tm-detail-pct">55% complete</span>
                </div>
                <div className="ft-tm-next-card">
                    <span className="ft-tm-detail-label">Up next</span>
                    <strong>Review — Client Approval</strong>
                    <span className="ft-tm-when">Starting in ~5 days</span>
                </div>
            </div>
        </div>
    );
}

function TypingIndicator({ side }: { side: "team" | "client" }) {
    return (
        <div className={`ft-comm-msg ft-comm-msg--${side} ft-comm-typing-row`}>
            {side === "team" && <span className="ft-comm-avatar ft-comm-avatar--team">CS</span>}
            <div className="ft-comm-bubble ft-comm-typing-bubble">
                <svg viewBox="0 0 28 10" width="28" height="10">
                    <circle className="ft-typing-d1" cx="5" cy="5" r="2.5" fill="currentColor" />
                    <circle className="ft-typing-d2" cx="14" cy="5" r="2.5" fill="currentColor" />
                    <circle className="ft-typing-d3" cx="23" cy="5" r="2.5" fill="currentColor" />
                </svg>
            </div>
            {side === "client" && <span className="ft-comm-avatar ft-comm-avatar--client">JD</span>}
        </div>
    );
}

function CommunicationTabVisual() {
    const [phase, setPhase] = useState(0);
    const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

    const startLoop = useCallback(() => {
        timersRef.current.forEach(clearTimeout);
        timersRef.current = [
            setTimeout(() => setPhase(1), 400),
            setTimeout(() => setPhase(2), 2200),
            setTimeout(() => setPhase(3), 3600),
            setTimeout(() => setPhase(4), 5600),
            setTimeout(() => setPhase(5), 7000),
            setTimeout(() => setPhase(6), 9000),
            setTimeout(() => setPhase(7), 10400),
            setTimeout(() => setPhase(0), 14500),
        ];
    }, []);

    useEffect(() => {
        startLoop();
        return () => timersRef.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (phase === 0) {
            const t = setTimeout(startLoop, 600);
            return () => clearTimeout(t);
        }
    }, [phase, startLoop]);

    const showMsg1 = phase >= 1;
    const showTypingClient = phase === 2;
    const showMsg2 = phase >= 3;
    const showTypingTeam = phase === 4;
    const showMsg3 = phase >= 5;
    const showTypingClient2 = phase === 6;
    const showMsg4 = phase >= 7;

    return (
        <div className="ft-comm-mock ft-comm-compact">
            <div className="ft-comm-header">
                <div className="ft-comm-project-label">E-commerce Website — Project Chat</div>
                <span className="ft-comm-status">
                    <span className="pul-dot pul-dot--green" style={{ width: 7, height: 7, flexShrink: 0 }} /> Team online
                </span>
            </div>
            <div className="ft-comm-messages ft-comm-messages--fixed">
                {showMsg1 && (
                    <div className="ft-comm-msg ft-comm-msg--team ft-comm-msg-enter">
                        <span className="ft-comm-avatar ft-comm-avatar--team">CS</span>
                        <div className="ft-comm-bubble-wrap">
                            <div className="ft-comm-bubble">
                                <p>We&apos;ve prepared the updated direction — take a look.</p>
                                <span className="ft-comm-time">10:14 {phase >= 2 && <span className="ft-comm-read">✓✓</span>}</span>
                            </div>
                        </div>
                    </div>
                )}
                {showTypingClient && <TypingIndicator side="client" />}
                {showMsg2 && (
                    <div className="ft-comm-msg ft-comm-msg--client ft-comm-msg-enter">
                        <div className="ft-comm-bubble-wrap">
                            <div className="ft-comm-bubble">
                                <p>Looks great! Can we tweak the hero section?</p>
                                <span className="ft-comm-time">10:32</span>
                            </div>
                        </div>
                        <span className="ft-comm-avatar ft-comm-avatar--client">JD</span>
                    </div>
                )}
                {showTypingTeam && <TypingIndicator side="team" />}
                {showMsg3 && (
                    <div className="ft-comm-msg ft-comm-msg--team ft-comm-msg-enter">
                        <span className="ft-comm-avatar ft-comm-avatar--team">CS</span>
                        <div className="ft-comm-bubble-wrap">
                            <div className="ft-comm-bubble">
                                <p>Absolutely, we&apos;ll update it and re-share.</p>
                                <span className="ft-comm-time">10:48 {phase >= 6 && <span className="ft-comm-read">✓✓</span>}</span>
                            </div>
                        </div>
                    </div>
                )}
                {showTypingClient2 && <TypingIndicator side="client" />}
                {showMsg4 && (
                    <div className="ft-comm-msg ft-comm-msg--client ft-comm-msg-enter">
                        <div className="ft-comm-bubble-wrap">
                            <div className="ft-comm-bubble">
                                <p>Perfect — let&apos;s move to development.</p>
                                <span className="ft-comm-time">11:02</span>
                            </div>
                        </div>
                        <span className="ft-comm-avatar ft-comm-avatar--client">JD</span>
                    </div>
                )}
            </div>
            <div className="ft-comm-input">
                <span className="ft-comm-input-placeholder">Write a message…</span>
                <div className="ft-comm-send"><ArrowUpRight size={12} /></div>
            </div>
        </div>
    );
}

function EngagementTabVisual() {
    const models = [
        {
            tag: "Project",
            points: ["Fixed scope", "Clear milestones", "30% deposit"],
            desc: "Defined deliverables and structured execution from kickoff to launch.",
        },
        {
            tag: "Retainer",
            points: ["Ongoing dev", "Marketing ops", "Priority support"],
            active: true,
            desc: "Monthly access to our services — consistent output, priority response.",
        },
        {
            tag: "Consult",
            points: ["45-min session", "No obligation", "Clear direction"],
            desc: "Expert guidance and strategic direction tailored to your requirements.",
        },
    ];
    return (
        <div className="ft-eng-compact">
            <div className="ft-eng-compact-header">
                <span className="ft-eng-compact-title">Choose your engagement</span>
                <span className="ft-eng-tag">Most Popular: Retainer</span>
            </div>
            <div className="ft-eng-cards-row">
                {models.map((m) => (
                    <div key={m.tag} className={`ft-eng-col${m.active ? " ft-eng-col--active" : ""}`}>
                        <div className="ft-eng-col-top">
                            <span className="ft-eng-col-tag">{m.tag}</span>
                            <ul className="ft-eng-col-list">
                                {m.points.map((p) => (
                                    <li key={p}><CheckCircle2 size={9} />{p}</li>
                                ))}
                            </ul>
                        </div>
                        <p className="ft-eng-col-desc">{m.desc}</p>
                    </div>
                ))}
            </div>
            <div className="ft-eng-compact-footer">
                <span>All engagements include the client workspace, project transparency, and direct team access.</span>
            </div>
        </div>
    );
}

function SupportTabVisual() {
    const activities = [
        { icon: Code2, category: "Web & App Dev", label: "Website Update", status: "done" },
        { icon: Shield, category: "Cybersecurity", label: "Security Review", status: "inprogress" },
        { icon: Megaphone, category: "Social Media", label: "Content Delivery", status: "pending" },
        { icon: Palette, category: "Branding", label: "Brand Asset Revision", status: "done" },
        { icon: Wrench, category: "Managed Services", label: "Infrastructure Check", status: "inprogress" },
    ];
    const statusConfig = {
        done:       { label: "Done",        color: "#27c93f", bg: "rgba(39,201,63,0.1)" },
        inprogress: { label: "In Progress", color: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
        pending:    { label: "Pending",     color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
    } as const;
    return (
        <div className="ft-support-mock">
            <div className="ft-sup-header">
                <div>
                    <span className="ft-sup-title">Your Support Coverage</span>
                    <span className="ft-sup-sub">Tailored to your active services</span>
                </div>
                <span className="ft-sup-uptime-badge">
                    <span className="pul-dot pul-dot--green" style={{ width: 7, height: 7, flexShrink: 0 }} />
                    All active
                </span>
            </div>
            <ul className="ft-sup-act-list">
                {activities.map((a, i) => {
                    const s = statusConfig[a.status as keyof typeof statusConfig];
                    return (
                        <li key={a.label} className="ft-sup-act-item" style={{ animationDelay: `${i * 0.08}s` }}>
                            <div className="ft-sup-cat-icon"><a.icon size={10} /></div>
                            <div className="ft-sup-act-body">
                                <span className="ft-sup-act-label">{a.label}</span>
                                <span className="ft-sup-act-cat">{a.category}</span>
                            </div>
                            <span className="ft-sup-status-badge" style={{ color: s.color, background: s.bg }}>
                                {a.status === "inprogress" && <span className="ft-sup-ip-dot" style={{ background: s.color }} />}
                                {s.label}
                            </span>
                        </li>
                    );
                })}
            </ul>
            <div className="ft-sup-footer">
                <Shield size={12} />
                <span>Support scope matches your active engagement</span>
            </div>
        </div>
    );
}

const benefitData = [
    {
        id: "dashboard",
        icon: Monitor,
        label: "Client Dashboard",
        headline: "Your project, always visible.",
        desc: "Track progress, review deliverables, share feedback, and access invoices in your dedicated client workspace.",
        autoAdvanceMs: 5200,
        visual: <DashboardTabVisual />,
    },
    {
        id: "transparency",
        icon: BarChart3,
        label: "Project Transparency",
        headline: "Every milestone, clearly tracked.",
        desc: "See approved work, current progress, and the next milestone before delivery surprises.",
        autoAdvanceMs: 5600,
        visual: <TransparencyTabVisual />,
    },
    {
        id: "communication",
        icon: Users,
        label: "Team Communication",
        headline: "Direct access. Structured conversations.",
        desc: "Keep project feedback, approvals, and updates with your team—without scattered email.",
        autoAdvanceMs: 12000,
        visual: <CommunicationTabVisual />,
    },
    {
        id: "engagement",
        icon: CreditCard,
        label: "Flexible Engagement",
        headline: "Work the way that fits your business.",
        desc: "Choose a defined project, monthly retainer, or focused consultation around your needs.",
        autoAdvanceMs: 5200,
        visual: <EngagementTabVisual />,
    },
    {
        id: "support",
        icon: Shield,
        label: "Ongoing Support",
        headline: "We don't disappear after launch.",
        desc: "Get ongoing maintenance and improvements across the services in your active engagement.",
        autoAdvanceMs: 5200,
        visual: <SupportTabVisual />,
    },
];

const FEATURES_CYCLING = ["visibility.", "confidence.", "ownership.", "momentum.", "support."];
const benefitSlideVariants = {
    enter: (direction: number) => ({ opacity: 0, x: direction * 32 }),
    center: { opacity: 1, x: 0 },
    exit: (direction: number) => ({ opacity: 0, x: direction * -32 }),
};

function FeaturesSection() {
    const [active, setActive] = useState(0);
    const [wordIndex, setWordIndex] = useState(0);
    const [slideDirection, setSlideDirection] = useState(1);
    const [isHovered, setIsHovered] = useState(false);
    const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
    const [isPageVisible, setIsPageVisible] = useState(true);
    const [isSectionVisible, setIsSectionVisible] = useState(false);
    const sectionRef = useRef<HTMLElement | null>(null);
    const activeStepRef = useRef<HTMLButtonElement | null>(null);
    const benefit = benefitData[active];
    useEffect(() => {
        const id = setInterval(() => setWordIndex((i) => (i + 1) % FEATURES_CYCLING.length), 2600);
        return () => clearInterval(id);
    }, []);
    useEffect(() => {
        const query = window.matchMedia("(prefers-reduced-motion: reduce)");
        setPrefersReducedMotion(query.matches);
        const handleChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
        query.addEventListener("change", handleChange);
        return () => query.removeEventListener("change", handleChange);
    }, []);
    useEffect(() => {
        const handleVisibility = () => setIsPageVisible(document.visibilityState === "visible");
        handleVisibility();
        document.addEventListener("visibilitychange", handleVisibility);
        return () => document.removeEventListener("visibilitychange", handleVisibility);
    }, []);
    useEffect(() => {
        const section = sectionRef.current;
        if (!section) return;
        const observer = new IntersectionObserver(
            ([entry]) => setIsSectionVisible(entry.isIntersecting && entry.intersectionRatio >= 0.35),
            { threshold: 0.35 },
        );
        observer.observe(section);
        return () => observer.disconnect();
    }, []);
    useEffect(() => {
        if (isHovered || isKeyboardFocused || prefersReducedMotion || !isPageVisible || !isSectionVisible) return;
        const id = setTimeout(() => {
            setSlideDirection(1);
            setActive((current) => (current + 1) % benefitData.length);
        }, benefit.autoAdvanceMs);
        return () => clearTimeout(id);
    }, [active, benefit.autoAdvanceMs, isHovered, isKeyboardFocused, isPageVisible, isSectionVisible, prefersReducedMotion]);
    useEffect(() => {
        const step = activeStepRef.current;
        const nav = step?.parentElement;
        if (step && nav) {
            const left = nav.scrollLeft + step.getBoundingClientRect().left - nav.getBoundingClientRect().left;
            nav.scrollTo({ left, behavior: "smooth" });
        }
    }, [active]);
    const selectBenefit = (next: number) => {
        setSlideDirection(next >= active ? 1 : -1);
        setActive((next + benefitData.length) % benefitData.length);
    };
    return (
        <section ref={sectionRef} id="features" className="new-section features-section">
            <div className="shell">
                <div className="section-intro compact features-intro">
                    <p className="eyebrow">What you get</p>
                    <h2>
                        Every project comes with{" "}
                        <motion.span
                            layout
                            className="brand-tile"
                            transition={{ layout: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } }}
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={FEATURES_CYCLING[wordIndex]}
                                    initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                                    transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                                    aria-live="polite"
                                    aria-atomic="true"
                                    style={{ display: "block", whiteSpace: "nowrap" }}
                                >
                                    {FEATURES_CYCLING[wordIndex]}
                                </motion.span>
                            </AnimatePresence>
                        </motion.span>
                    </h2>
                    <p>Every client engagement comes with structure, transparency, and a team that stays accountable — whatever service you work with us on.</p>
                </div>
                <div
                    className="features-deck"
                    role="region"
                    aria-roledescription="carousel"
                    aria-label="What you get"
                    onPointerEnter={(event) => { if (event.pointerType === "mouse") setIsHovered(true); }}
                    onPointerLeave={(event) => { if (event.pointerType === "mouse") setIsHovered(false); }}
                    onFocusCapture={(event) => {
                        if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) setIsKeyboardFocused(true);
                    }}
                    onBlurCapture={(event) => {
                        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
                            setIsKeyboardFocused(false);
                        }
                    }}
                >
                    <div className="features-deck-tabbar" role="tablist" aria-label="Choose a benefit to preview">
                        {benefitData.map((item, index) => (
                            <button
                                key={item.id}
                                id={`features-tab-${item.id}`}
                                type="button"
                                role="tab"
                                className={`features-deck-step${active === index ? " is-active" : ""}`}
                                aria-selected={active === index}
                                aria-controls="features-current-slide"
                                ref={active === index ? activeStepRef : undefined}
                                onClick={() => selectBenefit(index)}
                            >
                                <item.icon size={15} strokeWidth={1.7} />
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </div>
                    <div
                        id="features-current-slide"
                        className="features-slide-viewport"
                        role="tabpanel"
                        aria-labelledby={`features-tab-${benefit.id}`}
                        aria-live={isHovered || isKeyboardFocused ? "polite" : "off"}
                    >
                        <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
                            <motion.article
                                key={benefit.id}
                                custom={slideDirection}
                                variants={benefitSlideVariants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                className={`features-slide features-slide--${benefit.id}`}
                                aria-roledescription="slide"
                                aria-label={`${active + 1} of ${benefitData.length}: ${benefit.label}`}
                            >
                                <div className="features-slide-copy">
                                    <div className="features-slide-kicker">
                                        <span className="features-slide-icon"><benefit.icon size={17} strokeWidth={1.7} /></span>
                                        <span>{benefit.label}</span>
                                    </div>
                                    <h3>{benefit.headline}</h3>
                                    <p>{benefit.desc}</p>
                                </div>
                                <div className="features-slide-visual" aria-hidden="true">
                                    <div className="features-slide-visual-bar">
                                        <span>CLIENT EXPERIENCE</span>
                                        <span>0{active + 1} <i /> 0{benefitData.length}</span>
                                    </div>
                                    <div className="features-slide-visual-content">{benefit.visual}</div>
                                </div>
                            </motion.article>
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ── Why Ceasiun — Bento Grid ────────────────────────────────────── */

function useWbcVisible(ref: React.RefObject<Element | null>) {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const obs = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) { setVisible(true); obs.disconnect(); }
        }, { threshold: 0.1 });
        obs.observe(el);
        return () => obs.disconnect();
    }, [ref]);
    return visible;
}

function BFVisual() {
    const wrap = useRef<HTMLDivElement>(null);
    const visible = useWbcVisible(wrap);
    const kpis = [
        { label: "Revenue",    value: "+47%",  delay: "0.05s" },
        { label: "Efficiency", value: "+2.3×", delay: "0.15s" },
        { label: "Scale",      value: "×3",    delay: "0.25s" },
    ];
    const bars = [
        { label: "Q1", h: 44,  delay: "0.1s",  op: 0.35 },
        { label: "Q2", h: 72,  delay: "0.22s", op: 0.5  },
        { label: "Q3", h: 100, delay: "0.34s", op: 0.68 },
        { label: "Q4", h: 128, delay: "0.46s", op: 0.9  },
    ];
    return (
        <div ref={wrap} className={`wbc-vwrap${visible ? " is-vis" : ""}`}>
            <div className="bf-wrap">
                <div className="bf-kpis">
                    {kpis.map((k) => (
                        <div key={k.label} className="bf-kpi"
                             style={{ transitionDelay: k.delay }}>
                            <span className="bf-kpi-label">{k.label}</span>
                            <span className="bf-kpi-val">{k.value}</span>
                            <span className="bf-kpi-arrow">↑</span>
                        </div>
                    ))}
                </div>
                <div className="bf-chart">
                    {bars.map((b) => (
                        <div key={b.label} className="bf-col">
                            <div className="bf-col-bar"
                                 style={{ "--bar-h": `${b.h}px`, opacity: b.op, transitionDelay: b.delay } as React.CSSProperties} />
                            <span className="bf-col-lbl">{b.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function MPVisual() {
    const wrap = useRef<HTMLDivElement>(null);
    const visible = useWbcVisible(wrap);
    const rows = [
        { label: "Kickoff & Brief",   pct: "30%", amt: "£3,600", status: "done",     delay: "0.05s" },
        { label: "Design Sign-off",   pct: "25%", amt: "£3,000", status: "done",     delay: "0.12s" },
        { label: "Build & QA",        pct: "25%", amt: "£3,000", status: "active",   delay: "0.19s" },
        { label: "Delivery & Launch", pct: "20%", amt: "£2,400", status: "upcoming", delay: "0.26s" },
    ];
    return (
        <div ref={wrap} className={`wbc-vwrap${visible ? " is-vis" : ""}`}>
            <div className="mp-card">
                <div className="mp-header">
                    <span>Payment schedule</span>
                    <span className="mp-header-sub">Total ÷ 4 milestones</span>
                </div>
                <div className="mp-rows">
                    {rows.map((r) => (
                        <div key={r.label} className={`mp-row mp-row--${r.status}`}
                             style={{ transitionDelay: r.delay }}>
                            <span className={`mp-dot mp-dot--${r.status}`} />
                            <span className="mp-row-label">{r.label}</span>
                            {r.status === "active" && <span className="mp-active-badge">ACTIVE</span>}
                            <span className="mp-pct">{r.pct}</span>
                            <span className="mp-amt">{r.amt}</span>
                        </div>
                    ))}
                </div>
                <div className="mp-progress">
                    <span className="mp-prog-label">Progress</span>
                    <div className="mp-track">
                        <div className="mp-fill" style={{ transitionDelay: "0.35s" }} />
                        <div className="mp-fill-dot" style={{ transitionDelay: "0.5s" }} />
                    </div>
                    <span className="mp-prog-pct">55%</span>
                </div>
            </div>
        </div>
    );
}

function CBVisual() {
    const wrap = useRef<HTMLDivElement>(null);
    const visible = useWbcVisible(wrap);
    const checks = ["Your stack", "Your brand", "Your workflows", "Your data model"];
    return (
        <div ref={wrap} className={`wbc-vwrap${visible ? " is-vis" : ""}`}>
            <div className="cb-wrap">
                <div className="cb-panel cb-panel--template">
                    <span className="cb-panel-title cb-panel-title--strike">Template</span>
                    <div className="cb-blocks">
                        {[90, 65, 90, 50].map((w, i) => (
                            <div key={i} className="cb-block" style={{ width: `${w}%`, transitionDelay: `${0.05 + i * 0.08}s` }} />
                        ))}
                    </div>
                    <span className="cb-panel-foot">Generic layout</span>
                </div>
                <div className="cb-divider">→</div>
                <div className="cb-panel cb-panel--custom">
                    <span className="cb-panel-title">Custom Build</span>
                    <div className="cb-checks">
                        {checks.map((c, i) => (
                            <div key={c} className="cb-check-row"
                                 style={{ transitionDelay: `${0.1 + i * 0.1}s` }}>
                                <span className="cb-check-icon">✓</span>
                                <span className="cb-check-label">{c}</span>
                            </div>
                        ))}
                    </div>
                    <span className="cb-panel-foot cb-panel-foot--accent">Built for you →</span>
                </div>
            </div>
        </div>
    );
}

function FTVisual() {
    const wrap = useRef<HTMLDivElement>(null);
    const visible = useWbcVisible(wrap);
    const phases = [
        { label: "Scope & brief",      status: "done",     fill: 100, delay: "0.05s" },
        { label: "Design sign-off",    status: "done",     fill: 100, delay: "0.12s" },
        { label: "Build & updates",    status: "active",   fill: 63,  delay: "0.19s" },
        { label: "Delivery & launch",  status: "upcoming", fill: 0,   delay: "0.26s" },
    ];
    return (
        <div ref={wrap} className={`wbc-vwrap${visible ? " is-vis" : ""}`}>
            <div className="ft-card">
                <div className="ft-header">
                    <span className="ft-header-title">Project status</span>
                    <span className="ft-live-badge">
                        <span className="ft-live-dot" />
                        LIVE
                    </span>
                </div>
                <div className="ft-phases">
                    {phases.map((p) => (
                        <div key={p.label} className={`ft-phase ft-phase--${p.status}`}
                             style={{ transitionDelay: p.delay }}>
                            <span className={`ft-phase-dot ft-phase-dot--${p.status}`} />
                            <span className="ft-phase-label">{p.label}</span>
                            {p.status === "done" && <span className="ft-check">✓</span>}
                            <div className="ft-track">
                                <div className="ft-fill"
                                     style={{ "--fill-w": `${p.fill}%`, transitionDelay: p.delay } as React.CSSProperties}>
                                    {p.status === "active" && <span className="ft-fill-pulse" />}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function OPVisual() {
    const wrap = useRef<HTMLDivElement>(null);
    const visible = useWbcVisible(wrap);
    const chips = [
        { label: "Web & App",  delay: "0.05s" },
        { label: "Branding",   delay: "0.1s"  },
        { label: "Marketing",  delay: "0.15s" },
        { label: "AI & Auto",  delay: "0.2s"  },
        { label: "Analytics",  delay: "0.25s" },
        { label: "Mobile",     delay: "0.3s"  },
    ];
    return (
        <div ref={wrap} className={`wbc-vwrap${visible ? " is-vis" : ""}`}>
            <div className="op-card">
                <div className="op-header">
                    <span className="op-header-title">Your CZN contact</span>
                    <span className="op-header-sub">One point of contact. All capabilities.</span>
                </div>
                <div className="op-chips">
                    {chips.map((c) => (
                        <span key={c.label} className="op-chip"
                              style={{ transitionDelay: c.delay }}>{c.label}</span>
                    ))}
                </div>
                <div className="op-footer">
                    One contract · One invoice · <strong>One relationship →</strong>
                </div>
            </div>
        </div>
    );
}

function LTVisual() {
    const wrap = useRef<HTMLDivElement>(null);
    const visible = useWbcVisible(wrap);
    const bands = [
        { label: "Brand DNA",    left: "0%",  endW: "100%", delay: "0.1s",  op: 0.55 },
        { label: "Ops context",  left: "0%",  endW: "95%",  delay: "0.22s", op: 0.45 },
        { label: "Strategy",     left: "25%", endW: "73%",  delay: "0.34s", op: 0.38 },
        { label: "Optimization", left: "58%", endW: "38%",  delay: "0.46s", op: 0.3  },
    ];
    const markers = [
        { label: "Month 1", left: "0%" },
        { label: "Year 1",  left: "25%" },
        { label: "Year 2",  left: "58%" },
        { label: "Year 3+", left: "96%" },
    ];
    return (
        <div ref={wrap} className={`wbc-vwrap${visible ? " is-vis" : ""}`}>
            <div className="lt-wrap">
                <div className="lt-bands">
                    {bands.map((b) => (
                        <div key={b.label} className="lt-band-row">
                            <div className="lt-band-fill"
                                 style={{ left: b.left, "--band-w": b.endW, opacity: b.op, transitionDelay: b.delay } as React.CSSProperties}>
                                <span className="lt-band-label">{b.label}</span>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="lt-markers" style={{ height: "1.2rem" }}>
                    {markers.map((m) => (
                        <span key={m.label} className="lt-marker" style={{ left: m.left }}>{m.label}</span>
                    ))}
                </div>
            </div>
        </div>
    );
}

const WHY_CEASIUN_CYCLING = ["clarity.", "expertise.", "momentum.", "value."];

const ENGAGEMENT_HEADING_WORDS = ["project.", "retainer.", "consultation.", "partnership."];
const PROCESS_HEADING_WORDS = ["approach.", "process."];
const INSIGHTS_HEADING_WORDS = ["growth.", "clarity.", "strategy.", "delivery."];
const CTA_HEADING_WORDS = ["chapter.", "product.", "platform.", "workflow."];

function WhyCeasiun() {
    const [wordIndex, setWordIndex] = useState(0);
    useEffect(() => {
        const id = setInterval(() => setWordIndex((index) => (index + 1) % WHY_CEASIUN_CYCLING.length), 3000);
        return () => clearInterval(id);
    }, []);

    return (
        <section id="why" className="new-section why-bento-section">
            <div className="shell">
                <div className="why-bento-intro">
                    <p className="eyebrow">Why Ceasiun</p>
                    <h2>
                        Why choose Ceasiun? For{" "}
                        <motion.span
                            layout
                            className="brand-tile"
                            transition={{ layout: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } }}
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                    key={WHY_CEASIUN_CYCLING[wordIndex]}
                                    initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                    exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                                    transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                                    aria-live="polite"
                                    aria-atomic="true"
                                    style={{ display: "block", whiteSpace: "nowrap" }}
                                >
                                    {WHY_CEASIUN_CYCLING[wordIndex]}
                                </motion.span>
                            </AnimatePresence>
                        </motion.span>
                    </h2>
                    <p>Not agency generalities — the specific advantages that change how the work is done and what the relationship actually feels like.</p>
                </div>

                <div className="why-bento">
                    {/* 01 — Business First */}
                    <div className="why-bento-cell why-bento-cell--business">
                        <div className="why-bc-top">
                            <span className="why-bc-num">01</span>
                            <span className="why-bc-tag">Business First</span>
                        </div>
                        <h3 className="why-bc-headline">Business outcomes guide every recommendation.</h3>
                        <p className="why-bc-body">Every recommendation is judged by one measure: the practical value it creates for your business.</p>
                        <div className="why-bc-visual-wrap">
                            <BFVisual />
                        </div>
                    </div>

                    {/* 02 — Custom Build */}
                    <div className="why-bento-cell why-bento-cell--custom">
                        <div className="why-bc-top">
                            <span className="why-bc-num">02</span>
                            <span className="why-bc-tag">Custom Build</span>
                        </div>
                        <h3 className="why-bc-headline">Solutions built around your requirements, not repurposed templates.</h3>
                        <div className="why-bc-visual-wrap">
                            <CBVisual />
                        </div>
                    </div>

                    {/* 03 — One Partner */}
                    <div className="why-bento-cell why-bento-cell--onepartner">
                        <div className="why-bc-top">
                            <span className="why-bc-num">03</span>
                            <span className="why-bc-tag">One Partner</span>
                        </div>
                        <h3 className="why-bc-headline">Web, apps, branding, social, automation — one relationship.</h3>
                        <div className="why-bc-visual-wrap">
                            <OPVisual />
                        </div>
                    </div>

                    {/* 04 — Full Transparency */}
                    <div className="why-bento-cell why-bento-cell--transparency">
                        <div className="why-bc-top">
                            <span className="why-bc-num">04</span>
                            <span className="why-bc-tag">Full Transparency</span>
                        </div>
                        <h3 className="why-bc-headline">Every stage visible. No surprises at delivery.</h3>
                        <div className="why-bc-visual-wrap">
                            <FTVisual />
                        </div>
                    </div>

                    {/* 05 — Milestone Payments */}
                    <div className="why-bento-cell why-bento-cell--payment">
                        <div className="why-bc-top">
                            <span className="why-bc-num">05</span>
                            <span className="why-bc-tag">Milestone Payments</span>
                        </div>
                        <h3 className="why-bc-headline">30% upfront. The rest as work progresses.</h3>
                        <p className="why-bc-body">Payments follow project milestones, aligning spend with the work delivered.</p>
                        <div className="why-bc-visual-wrap">
                            <MPVisual />
                        </div>
                    </div>

                    {/* 06 — Long-Term Partner */}
                    <div className="why-bento-cell why-bento-cell--longterm">
                        <div className="why-bc-top">
                            <span className="why-bc-num">06</span>
                            <span className="why-bc-tag">Long-Term Partner</span>
                        </div>
                        <h3 className="why-bc-headline">A relationship that evolves alongside your business.</h3>
                        <p className="why-bc-body">The context we build together compounds into better decisions and faster execution over time.</p>
                        <div className="why-bc-visual-wrap why-bc-visual-wrap--longterm">
                            <LTVisual />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

/* ── How We Engage (Engagement Models) ─────────────────────────── */
type TermDef = { term: string; def: string };

function TermTooltip({ term, def }: TermDef) {
    const [open, setOpen] = useState(false);
    return (
        <span className="term-wrap">
            {term}
            <button
                type="button"
                className={`term-info-btn${open ? " is-open" : ""}`}
                aria-label={`What is ${term}?`}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                onMouseEnter={() => setOpen(true)}
                onMouseLeave={() => setOpen(false)}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
            >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <circle cx="6" cy="6" r="5.5" stroke="currentColor" strokeWidth="1"/>
                    <path d="M6 5.5v3M6 4h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
                {open && (
                    <span className="term-tooltip" role="tooltip">
                        <strong>{term}</strong>
                        {def}
                    </span>
                )}
            </button>
        </span>
    );
}

const engageModels = [
    {
        id: "project",
        icon: FileText,
        num: "01",
        title: "Project-Based",
        tagline: "Defined scope. Fixed delivery.",
        desc: "A focused engagement with a clear brief, defined deliverables, and milestone-based delivery. Right for businesses that have a specific product to build.",
        points: [
            "Clear project brief and scope",
            "Milestone delivery with client reviews",
            "30% advance, remainder on milestones",
            "Defined timeline and deliverables",
        ],
        rightFor: "Startups, businesses launching a product, one-off digital projects",
        terms: [] as TermDef[],
    },
    {
        id: "retainer",
        icon: CalendarCheck,
        num: "02",
        title: "Monthly Retainer",
        tagline: "Continuous partnership. Ongoing output.",
        desc: "A monthly arrangement where Ceasiun operates as your ongoing digital team — development, marketing, support, or a combination across your needs.",
        points: [
            "Agreed monthly scope and activities",
            "Development, marketing, or technical support",
            "Regular progress reviews",
            "Flexible scope adjustments each month",
        ],
        rightFor: "Businesses needing consistent digital output without hiring in-house",
        terms: [{ term: "Retainer", def: "A monthly working arrangement where a business pays for agreed ongoing services or support — similar to having a part-time digital team." }],
    },
    {
        id: "custom-software",
        icon: Code2,
        num: "03",
        title: "Custom Software",
        tagline: "Built around your operations.",
        desc: "For businesses that need software built specifically around how they operate — CRM systems, management dashboards, automation platforms, or bespoke tools.",
        points: [
            "Requirements discovery and scoping",
            "Custom architecture and development",
            "Integration with existing business systems",
            "Handover, training, and post-launch support",
        ],
        rightFor: "Growing businesses that have outgrown generic software",
        terms: [
            { term: "CRM", def: "Customer Relationship Management — software that helps a business manage client contacts, track sales pipelines, and record all interactions." },
            { term: "ERP", def: "Enterprise Resource Planning — software that connects different business functions like inventory, finance, purchasing, and operations in one system." },
        ],
    },
    {
        id: "managed",
        icon: Shield,
        num: "04",
        title: "Managed Technology",
        tagline: "Your digital operations, handled.",
        desc: "Ongoing management of your business's digital infrastructure — hosting, security monitoring, software updates, performance, and technical health.",
        points: [
            "Server and hosting management",
            "Security monitoring and updates",
            "Performance optimization",
            "Technical issue resolution",
        ],
        rightFor: "Businesses that need reliable technology without an internal IT team",
        terms: [
            { term: "Infrastructure", def: "The servers, hosting, databases, and technical systems that keep your website or software running reliably." },
            { term: "DevOps", def: "The practices and tools used to reliably deploy, monitor, and maintain software systems — keeping your product running smoothly." },
        ],
    },
    {
        id: "partnership",
        icon: Users,
        num: "05",
        title: "Long-Term Partnership",
        tagline: "One partner. Every digital need.",
        desc: "A comprehensive, evolving relationship that covers strategy, development, marketing, and operations as your business grows.",
        points: [
            "Strategic digital planning",
            "Coordinated cross-service delivery",
            "Priority support and response",
            "Quarterly reviews and roadmapping",
        ],
        rightFor: "Established businesses wanting a single accountable technology partner",
        terms: [] as TermDef[],
    },
];

function HowWeEngage() {
    const [active, setActive] = useState(0);
    const model = engageModels[active];
    return (
        <section id="engagement" className="new-section engage-models-section">
            <div className="shell">
                <div className="section-intro compact">
                    <p className="eyebrow">How we engage</p>
                    <h2>Work with us through a <RotatingBrandTile words={ENGAGEMENT_HEADING_WORDS} /></h2>
                    <p>Five ways to engage with Ceasiun — from a focused project to a long-term partnership.</p>
                </div>
                <div className="em-layout">
                    <div className="em-nav" role="tablist" aria-label="Engagement models">
                        {engageModels.map((m, i) => (
                            <button
                                key={m.id}
                                role="tab"
                                aria-selected={active === i}
                                className={`em-nav-btn${active === i ? " em-nav-btn--active" : ""}`}
                                onClick={() => setActive(i)}
                            >
                                <div className="em-nav-icon-wrap">
                                    <m.icon size={15} strokeWidth={1.75} />
                                </div>
                                <div className="em-nav-text">
                                    <span className="em-nav-title">{m.title}</span>
                                    <span className="em-nav-tagline">{m.tagline}</span>
                                </div>
                                {active === i && <motion.div layoutId="em-active-bar" className="em-active-bar" transition={{ duration: 0.3 }} />}
                            </button>
                        ))}
                    </div>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={model.id}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.26 }}
                            className="em-panel"
                            role="tabpanel"
                        >
                            <div className="em-panel-bg-icon" aria-hidden="true">
                                <model.icon size={160} strokeWidth={0.6} />
                            </div>
                            <div className="em-panel-header">
                                <div className="em-panel-icon-wrap">
                                    <model.icon size={22} strokeWidth={1.75} />
                                </div>
                                <div className="em-panel-meta">
                                    <span className="em-panel-num">{model.num}</span>
                                    <h3>{model.title}</h3>
                                </div>
                                <p className="em-panel-desc">{model.desc}</p>
                            </div>
                            <ul className="em-points">
                                {model.points.map((p) => (
                                    <li key={p}>
                                        <CheckCircle2 size={13} strokeWidth={2} />
                                        <span>{p}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="em-right-for">
                                <span className="em-right-label">Right for</span>
                                <span>{model.rightFor}</span>
                            </div>
                            <Link href="/start-project" className="text-link em-cta">
                                Start a conversation <ArrowUpRight size={15} />
                            </Link>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </section>
    );
}

/* ── Insights Section ───────────────────────────────────────────── */
function InsightsSection() {
    const featured = blogPosts
        .filter((p) => p.status === "published" && p.type === "guide");

    return (
        <section id="insights" className="new-section insights-section">
            <div className="shell">
                <div className="section-intro compact insights-intro-row">
                    <div>
                        <p className="eyebrow">Client Guides</p>
                        <h2>Guides for <RotatingBrandTile words={INSIGHTS_HEADING_WORDS} /></h2>
                        <p>Four guides to help you understand our services, find the right solution, and know what working with us involves.</p>
                    </div>
                </div>
                <div className="insights-grid">
                    {featured.map((post) => {
                        const Thumb = blogThumbnails[post.slug];
                        return (
                            <Link key={post.id} href={`/blog/${post.slug}`} className="insight-card">
                                {Thumb && (
                                    <div className="insight-card-thumb">
                                        <Thumb />
                                    </div>
                                )}
                                <div className="insight-card-body">
                                    <span className="insight-card-category">{post.category}</span>
                                    <h3 className="insight-card-title">{post.title}</h3>
                                    <p className="insight-card-excerpt">{post.excerpt}</p>
                                </div>
                                <div className="insight-card-footer">
                                    <span className="insight-read-more">Read article <ArrowUpRight size={13} /></span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
                <div className="insights-cta-row">
                    <Link href="/blog" className="button button-secondary">
                        Browse all articles <ArrowUpRight size={16} />
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default function HomePage() {
    return (
        <Layout>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "FAQPage",
                        mainEntity: faqs.map(([q, a]) => ({
                            "@type": "Question",
                            name: q,
                            acceptedAnswer: { "@type": "Answer", text: a },
                        })),
                    }).replace(/</g, "\\u003c"),
                }}
            />
            <a className="skip-link" href="#main">
                Skip to content
            </a>
            <div id="top" className="new-home">
                {/* 01 — Hero */}
                <section className="new-hero" aria-labelledby="hero-title">
                    <FaultyTerminal
                        tint="#00d4b8"
                        brightness={0.38}
                        mouseReact={true}
                        scale={1.3}
                        scanlineIntensity={0.35}
                        glitchAmount={1.1}
                        flickerAmount={0.3}
                        curvature={0}
                        pageLoadAnimation={true}
                        timeScale={0.25}
                        dpr={1}
                    />
                    <div className="hero-canvas-overlay" aria-hidden="true" />
                    <div className="shell new-hero-inner">
                        <p className="eyebrow">
                            Ceasiun - Digital Growth Partner
                        </p>
                        <h1 id="hero-title">
                            Your Businesses
                            <br />
                            deserve better
                            <br />
                            {" "}<BrandTile />
                        </h1>
                        <p className="hero-lede">
                            Your complete digital partner — from websites, apps and custom software to marketing, branding, social media, and business automation.
                        </p>
                        <div className="hero-actions">
                            <Link
                                className="button button-primary"
                                href="/start-project"
                            >
                                Start a project <ArrowUpRight size={18} />
                            </Link>
                        </div>
                        <div className="hero-note">
                            <span className="status-dot" /> Clear scope.
                            Milestone delivery. Ongoing support when it helps.
                        </div>
                    </div>
                </section>

                {/* 02 — Credibility */}
                <CredibilitySection />

                {/* 03 — Startup Spotlight */}
                <TechEcosystemSection />

                <main id="main">
                    {/* 04 — Who We Work With */}
                    <FadeInSection><WhoWeWorkWith /></FadeInSection>

                    {/* 05 — What We Do / Solutions */}
                    <DisciplineExplorer />

                    {/* 06 — Portfolio / Our Work */}
                    <FadeInSection><PortfolioSection /></FadeInSection>

                    {/* 07 — Features You Get */}
                    <FadeInSection><FeaturesSection /></FadeInSection>

                    {/* 07 — Our Services */}
                    <section
                        id="services"
                        className="new-section services-section"
                    >
                        <div className="shell svc-section-grid">
                            <div className="svc-section-heading">
                                <p className="eyebrow">Services</p>
                                <h2>
                                    We help you
                                    <br />
                                    <SvcTile />
                                </h2>
                                <p className="svc-section-sub">
                                    Select any service from the sidebar to
                                    discover what we offer and find the right
                                    solution for your business.
                                </p>
                                <div
                                    className="svc-guide"
                                    aria-label="How to use the service explorer"
                                >
                                    <div className="svc-guide-step">
                                        <span className="svc-guide-num">1</span>
                                        <span className="svc-guide-text">Choose category</span>
                                    </div>
                                    <span className="svc-guide-sep" aria-hidden="true">›</span>
                                    <div className="svc-guide-step">
                                        <span className="svc-guide-num">2</span>
                                        <span className="svc-guide-text">Select service</span>
                                    </div>
                                    <span className="svc-guide-sep" aria-hidden="true">›</span>
                                    <div className="svc-guide-step">
                                        <span className="svc-guide-num">3</span>
                                        <span className="svc-guide-text">Explore</span>
                                    </div>
                                </div>
                            </div>
                            <InteractiveServiceExplorer />
                        </div>
                    </section>

                    {/* 08 — How We Work */}
                    <section
                        id="approach"
                        className="new-section approach-section"
                    >
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                            className="shell"
                        >
                            <div
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    margin: 0,
                                }}
                                className="section-intro"
                            >
                                <p style={{ textAlign: "center" }} className="eyebrow">Process</p>
                                <h2 style={{ textAlign: "center" }}>
                                    A considered <RotatingBrandTile words={PROCESS_HEADING_WORDS} />
                                </h2>
                                <p style={{ textAlign: "center" }}>
                                    We understand the business, the current
                                    situation and the final goal first. Then we
                                    recommend the right services and
                                    technology—without adding unnecessary
                                    pieces.
                                </p>
                            </div>
                            <ProcessTimeline />
                        </div>
                    </section>

                    {/* 09 — Why Choose Ceasiun */}
                    <FadeInSection><WhyCeasiun /></FadeInSection>

                    {/* 10 — How We Engage */}
                    <FadeInSection><HowWeEngage /></FadeInSection>

                    {/* 11 — Client Testimonials */}
                    <TestimonialsMarquee />

                    {/* 12 — FAQ */}
                    <section>
                        <FAQComponent />
                    </section>

                    {/* 13 — Insights / Latest Blogs */}
                    <FadeInSection><InsightsSection /></FadeInSection>

                    {/* 14 — Final CTA */}
                    <section id="start" className="new-cta">
                        <div className="shell new-cta-inner">
                            <div className="new-cta-left">
                                <p className="eyebrow">Ready when you are</p>
                                <h2>
                                    Let&rsquo;s build your
                                    <br />
                                    next <RotatingBrandTile words={CTA_HEADING_WORDS} />
                                </h2>
                                <p className="new-cta-desc">
                                    Whether you have a brief, a rough idea, or
                                    just a problem you want to talk through —
                                    we work from wherever you are.
                                </p>
                                <ul className="new-cta-trust" aria-label="Why start with Ceasiun">
                                    <li>
                                        <CheckCircle2 size={15} strokeWidth={2} />
                                        No obligation on the first conversation
                                    </li>
                                    <li>
                                        <CheckCircle2 size={15} strokeWidth={2} />
                                        Clear scope before any commitment
                                    </li>
                                    <li>
                                        <CheckCircle2 size={15} strokeWidth={2} />
                                        Milestone delivery, not vanishing acts
                                    </li>
                                </ul>
                            </div>
                            <div className="new-cta-right">
                                <Link
                                    href="/start-project"
                                    className="cta-path-card cta-path-primary"
                                >
                                    <div className="cta-path-label">
                                        <CalendarCheck size={18} strokeWidth={1.8} />
                                        <span>Start a Project</span>
                                    </div>
                                    <p>
                                        Have a project in mind? Tell us what you
                                        need and we will come back with a clear
                                        proposal.
                                    </p>
                                    <ArrowUpRight size={16} className="cta-path-arrow" />
                                </Link>
                                <Link
                                    href="/book-consultation"
                                    className="cta-path-card"
                                >
                                    <div className="cta-path-label">
                                        <Lightbulb size={18} strokeWidth={1.8} />
                                        <span>Book a Consultation</span>
                                    </div>
                                    <p>
                                        Not sure where to start? A 30-minute
                                        session gives you a clear direction —
                                        no commitment required.
                                    </p>
                                    <ArrowUpRight size={16} className="cta-path-arrow" />
                                </Link>
                                <Link
                                    href="/request-quote"
                                    className="cta-path-card"
                                >
                                    <div className="cta-path-label">
                                        <FileText size={18} strokeWidth={1.8} />
                                        <span>Request a Quote</span>
                                    </div>
                                    <p>
                                        Already have a brief? Share the details
                                        and get a written estimate within 48 hours.
                                    </p>
                                    <ArrowUpRight size={16} className="cta-path-arrow" />
                                </Link>
                            </div>
                        </div>
                    </section>
                </main>
            </div>
        </Layout>
    );
}
