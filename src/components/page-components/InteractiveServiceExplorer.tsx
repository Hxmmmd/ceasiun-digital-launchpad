"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
    Activity,
    ArrowUpRight,
    BarChart2,
    Bell,
    BookOpen,
    Bug,
    Building2,
    Camera,
    CheckSquare,
    Cloud,
    FileText,
    Globe,
    Image,
    Layers,
    Layout,
    Lightbulb,
    Lock,
    MessageSquare,
    Package,
    Paintbrush,
    Palette,
    PenLine,
    Plug,
    RefreshCw,
    Search,
    Server,
    Settings,
    Share2,
    Shield,
    ShieldCheck,
    ShoppingBag,
    Smartphone,
    Target,
    TrendingUp,
    Upload,
    Users,
    Workflow,
    Zap,
} from "lucide-react";
import { services } from "@/data/site-data";
import "./InteractiveServiceExplorer.css";

const explorerGroups = [
    { section: "Development", slugs: ["web-development", "app-development"] },
    {
        section: "Marketing & Growth",
        slugs: ["marketing", "social", "branding"],
    },
    { section: "Technology", slugs: ["automation", "design", "security"] },
    { section: "Operations", slugs: ["management", "managed"] },
];

type LucideIcon = React.ComponentType<{ size?: number; strokeWidth?: number }>;

const itemIconMap: Record<string, LucideIcon> = {
    // Web development
    "Landing Pages & Portfolios": Layout,
    "E-commerce Development": ShoppingBag,
    "MERN Stack Applications": Layers,
    "Custom Corporate Websites": Building2,
    "SaaS Product Development": Cloud,
    // App development
    "iOS App Development": Smartphone,
    "Android Development": Smartphone,
    "Cross-Platform Mobile Apps": Smartphone,
    "App UI/UX Design": Palette,
    "App Store & Play Store Deployment": Upload,
    // Marketing
    "SEO (Search Engine Optimization)": Search,
    "Social Media Marketing": Share2,
    "Content Writing & Strategy": FileText,
    "Google Ads (PPC & Search)": Target,
    "Meta Ads (Facebook & Instagram)": BarChart2,
    // Design
    "UI / UX Design for Web & Mobile": Palette,
    "Logo & Brand Icon Design": PenLine,
    "Digital Marketing Collateral": Image,
    "Social Media Graphics & Banners": Camera,
    "Presentation Decks & Pitch Kits": FileText,
    // Social media
    "Social Media Account Setup & Optimization": Settings,
    "Multi-Platform Brand Management": Globe,
    "Posts, Reels & Stories Visual Creation": Camera,
    "Customer Inbox & Comment Moderation": MessageSquare,
    "B2B & B2C Client Outreach": Users,
    "24/7 Brand Monitoring & Support": Bell,
    // Branding
    "Brand Guide & Brand Book": BookOpen,
    "Brand Strategy & Positioning": Target,
    "Product & Package Branding": Package,
    "Social Media Brand Systems": Share2,
    "Typography & Color Palette": Paintbrush,
    "Brand Consultancy & Audits": CheckSquare,
    // Automation
    "AI Strategy Consulting": Lightbulb,
    "AI Automation": Workflow,
    "Custom AI Agents": Zap,
    "AI Integration Services": Plug,
    "RAG & AI-Powered Search": Search,
    "Local & Private LLM Deployment": Lock,
    // Security
    "Website Penetration Testing": ShieldCheck,
    "DDoS Mitigation & Management": Shield,
    "SSL / TLS Infrastructure Setup": Lock,
    "Security Vulnerability Audits": Search,
    "Malware Removal & Cleanups": Bug,
    "Web Application Firewall (WAF) Setup": Shield,
    // Management
    "Continuous Website Upkeep & Plugin Updates": RefreshCw,
    "Performance & Speed Optimization": Zap,
    "24/7 Uptime & Server Health Monitoring": Activity,
    "Regular Content & Asset Updates": PenLine,
    "Bug Fixes & Technical Troubleshooting": Bug,
    "Automated Cloud Backups & Recovery": Cloud,
    // Managed services
    "DevOps Managed Services": Server,
    "Marketing Managed Services": TrendingUp,
    "System Administration Managed Services": Settings,
    "Network Administration Managed Services": Globe,
    "Managed QA & Automated Testing": CheckSquare,
    "Technical Advisory & Architecture": Lightbulb,
};

const blogLinks: Record<string, string> = {
    "web-development": "/blog/website-development-as-a-business-asset",
    "app-development": "/blog/when-does-your-business-need-a-mobile-app",
    "marketing": "/blog/digital-marketing-is-a-system-not-a-tactic",
    "social": "/blog/social-media-management-is-brand-operations",
    "branding": "/blog/a-logo-is-not-a-brand",
    "automation": "/blog/turn-repetitive-work-into-a-better-system",
    "design": "/blog/graphic-design-that-makes-ideas-clear",
    "security": "/blog/security-is-part-of-the-digital-foundation",
    "management": "/blog/a-website-is-not-done-at-launch",
    "managed": "/blog/senior-technical-capability-without-the-overhead",
};

export function InteractiveServiceExplorer() {
    const groups = explorerGroups.map((g) => ({
        section: g.section,
        items: g.slugs
            .map((slug) => services.find((s) => s.slug === slug))
            .filter(Boolean) as typeof services,
    }));

    const allServices = groups.flatMap((g) => g.items);
    const [selectedSlug, setSelectedSlug] = useState(
        allServices[0]?.slug ?? "web-development",
    );

    const selectedGroup = groups.find((g) =>
        g.items.some((s) => s.slug === selectedSlug),
    );
    const selected =
        allServices.find((s) => s.slug === selectedSlug) ?? allServices[0];
    const SelectedIcon = selected?.icon;

    return (
        <div className="isx-root" aria-label="Service explorer">
            {/* Left panel: compact nav (desktop only) */}
            <nav className="isx-left" aria-label="Service categories">
                {groups.map((group) => (
                    <div key={group.section} className="isx-group">
                        <span className="isx-group-label">
                            {group.section}
                        </span>
                        <ul>
                            {group.items.map((service) => {
                                const Icon = service.icon;
                                const isActive = service.slug === selectedSlug;
                                return (
                                    <li key={service.slug}>
                                        <button
                                            type="button"
                                            className={`isx-item${isActive ? " is-active" : ""}`}
                                            onClick={() =>
                                                setSelectedSlug(service.slug)
                                            }
                                            aria-current={
                                                isActive ? "true" : undefined
                                            }
                                        >
                                            <span
                                                className="isx-item-icon"
                                                aria-hidden="true"
                                            >
                                                <Icon
                                                    size={14}
                                                    strokeWidth={1.9}
                                                />
                                            </span>
                                            <span className="isx-item-label">
                                                {service.title}
                                            </span>
                                            {isActive && (
                                                <span
                                                    className="isx-item-dot"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            {/* Mobile tab navigation (hidden on desktop) */}
            <div className="isx-mobile-nav" aria-label="Service navigation">
                <div
                    className="isx-cat-tabs"
                    role="tablist"
                    aria-label="Service categories"
                >
                    {groups.map((group) => {
                        const isCatActive =
                            group.section === selectedGroup?.section;
                        return (
                            <button
                                key={group.section}
                                type="button"
                                role="tab"
                                className={`isx-cat-tab${isCatActive ? " is-active" : ""}`}
                                aria-selected={isCatActive}
                                onClick={() =>
                                    setSelectedSlug(group.items[0].slug)
                                }
                            >
                                {group.section}
                            </button>
                        );
                    })}
                </div>
                <div
                    className="isx-svc-tabs"
                    role="tablist"
                    aria-label="Individual services"
                >
                    {selectedGroup?.items.map((service) => {
                        const Icon = service.icon;
                        const isSvcActive = service.slug === selectedSlug;
                        return (
                            <button
                                key={service.slug}
                                type="button"
                                role="tab"
                                className={`isx-svc-tab${isSvcActive ? " is-active" : ""}`}
                                aria-selected={isSvcActive}
                                onClick={() => setSelectedSlug(service.slug)}
                            >
                                <Icon
                                    size={12}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                                {service.title}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Right panel: service header + offering tiles */}
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    className="isx-right"
                    key={selectedSlug}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -6 }}
                    transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
                >
                    {/* Service header */}
                    <div className="isx-header">
                        {SelectedIcon && (
                            <span className="isx-icon" aria-hidden="true">
                                <SelectedIcon size={19} strokeWidth={1.6} />
                            </span>
                        )}
                        <div className="isx-header-text">
                            <h3 className="isx-title">{selected.title}</h3>
                            <span className="isx-category">
                                {selectedGroup?.section}
                            </span>
                        </div>
                        {blogLinks[selected.slug] && (
                            <Link
                                href={blogLinks[selected.slug]}
                                className="isx-header-cta"
                            >
                                Learn more{" "}
                                <ArrowUpRight size={14} aria-hidden="true" />
                            </Link>
                        )}
                    </div>

                    {/* What we offer — vertical list */}
                    <div className="isx-offers">
                        <p className="isx-offers-label">What we offer</p>
                        <ul className="isx-list">
                            {selected.items.map((cap) => {
                                const ItemIcon =
                                    itemIconMap[cap] ?? SelectedIcon;
                                return (
                                    <li key={cap} className="isx-list-item">
                                        <span
                                            className="isx-list-icon"
                                            aria-hidden="true"
                                        >
                                            {ItemIcon && (
                                                <ItemIcon
                                                    size={14}
                                                    strokeWidth={1.7}
                                                />
                                            )}
                                        </span>
                                        <span className="isx-list-text">
                                            {cap}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    {/* Footer: service detail CTA */}
                    <div className="isx-footer">
                        <Link
                            href={`/services/${selected.slug}`}
                            className="isx-cta"
                        >
                            Explore {selected.title}
                            <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
