"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
    ArrowUpRight,
    Info,
} from "lucide-react";
import { services } from "@/data/site-data";
import "./InteractiveServiceExplorer.css";

const explorerGroups = [
    { section: "Development", slugs: ["web-development", "app-development"] },
    {
        section: "Marketing & Branding",
        slugs: ["marketing", "social", "branding"],
    },
    { section: "AI & Design", slugs: ["automation", "design"] },
    { section: "Security & Operations", slugs: ["security", "management", "managed"] },
];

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

const itemDescriptions: Record<string, string> = {
    // Web development
    "Landing Pages & Portfolios": "A focused page built to convert visitors — showcase your work, promote a product, or drive a specific action. Ideal for campaigns, launches, and professional introductions.",
    "E-commerce Development": "An online store that lets your business display products, accept payments, manage orders, and sell 24/7 without manual intervention.",
    "MERN Stack Applications": "A full-stack web application built with modern JavaScript — suited for data-driven platforms, dashboards, and products that need a connected backend.",
    "Custom Corporate Websites": "A professional website that presents your company, services, and capabilities to clients, partners, and stakeholders in a credible and structured way.",
    "SaaS Product Development": "A subscription-based software product accessible via browser — built to serve many users, scale with demand, and generate recurring revenue.",
    // App development
    "iOS App Development": "A mobile application for Apple devices published to the App Store — optimized for iPhone and iPad with platform-consistent design.",
    "Android Development": "A mobile application for Android devices published to the Google Play Store — built for a wide range of Android phones and tablets.",
    "Cross-Platform Mobile Apps": "A single codebase that runs on both iOS and Android — faster to build, easier to maintain, and cost-effective compared to two separate native apps.",
    "App UI/UX Design": "The visual and interaction design of your mobile app — focused on making it intuitive, engaging, and easy for users to navigate.",
    "App Store & Play Store Deployment": "Full submission and release management for getting your app live on the Apple App Store and Google Play Store, including compliance review preparation.",
    // Marketing
    "SEO (Search Engine Optimization)": "Improving your website's position in Google search results so potential customers find you when searching for products or services you offer.",
    "Social Media Marketing": "Using social platforms to build brand awareness, engage an audience, and generate inbound leads through consistent, targeted content.",
    "Content Writing & Strategy": "Creating written content — articles, landing pages, product descriptions — that communicates your value, builds trust, and supports search rankings.",
    "Google Ads (PPC & Search)": "Paid advertisements on Google Search and Display networks that bring immediate traffic to your website or offer when customers are actively searching.",
    "Meta Ads (Facebook & Instagram)": "Targeted paid campaigns on Facebook and Instagram that reach specific audiences based on demographics, interests, and online behaviour.",
    // Design
    "UI / UX Design for Web & Mobile": "The visual layout and user experience design of a website or app — covering how it looks, how it feels, and how users interact with it.",
    "Logo & Brand Icon Design": "A distinctive visual mark that represents your brand — professionally designed to work at any size across digital, print, and merchandise.",
    "Digital Marketing Collateral": "Designed visual assets for marketing campaigns — banners, flyers, promotional graphics, and digital advertisements.",
    "Social Media Graphics & Banners": "Custom-designed visuals for social media posts, cover images, story templates, and promotional banners that maintain brand consistency.",
    "Presentation Decks & Pitch Kits": "Professionally designed slide decks and pitch materials that communicate your business effectively to investors, clients, and partners.",
    // Social media
    "Social Media Account Setup & Optimization": "Complete setup, branding, and optimization of your social media profiles across platforms like Instagram, Facebook, LinkedIn, and X.",
    "Multi-Platform Brand Management": "Consistent management of your brand's presence and messaging across multiple social media channels from a single coordinated strategy.",
    "Posts, Reels & Stories Visual Creation": "Regular creation of visual content — static posts, short-form video reels, and story formats — keeping your channels active and engaging.",
    "Customer Inbox & Comment Moderation": "Active management of your social media inboxes and comments — responding to enquiries, reviews, and customer messages promptly.",
    "B2B & B2C Client Outreach": "Proactive outreach to potential business or consumer clients through social channels to generate leads, partnerships, and opportunities.",
    "24/7 Brand Monitoring & Support": "Continuous monitoring of your brand mentions, reviews, and social activity — with timely responses to protect your reputation.",
    // Branding
    "Brand Guide & Brand Book": "A comprehensive document defining your brand's visual rules — logo usage, color palette, typography, tone of voice, and design standards.",
    "Brand Strategy & Positioning": "Defining how your business is positioned in the market, what it stands for, and how it differentiates from competitors in the minds of customers.",
    "Product & Package Branding": "Visual identity design for physical products and packaging — making your product stand out at point of sale and when presented online.",
    "Social Media Brand Systems": "A consistent set of visual templates and design guidelines ensuring your social media content looks unified and recognizable across all platforms.",
    "Typography & Color Palette": "The selection and definition of fonts and colors that form your brand's visual identity and appear consistently across all materials.",
    "Brand Consultancy & Audits": "A review of your existing brand identity and strategy — identifying inconsistencies, gaps, and opportunities for improvement and differentiation.",
    // Automation
    "AI Strategy Consulting": "Expert guidance on where and how artificial intelligence can be applied to improve your specific business operations, reduce costs, and unlock new capabilities.",
    "AI Automation": "Automated workflows powered by AI that handle repetitive tasks, process information, and reduce manual effort across your day-to-day operations.",
    "Custom AI Agents": "Intelligent software agents built to perform specific tasks autonomously — such as qualifying leads, answering enquiries, or processing requests without human intervention.",
    "AI Integration Services": "Connecting AI capabilities with your existing tools, platforms, and business systems so they work together seamlessly without replacing what already works.",
    "RAG & AI-Powered Search": "AI search systems that retrieve and generate relevant answers from your own documents, knowledge bases, or business data — not generic internet content.",
    "Local & Private LLM Deployment": "Running AI language models privately within your own infrastructure — keeping sensitive data secure without relying on external cloud AI services.",
    // Security
    "Website Penetration Testing": "A controlled security test that identifies exploitable vulnerabilities in your website before malicious actors can find and use them.",
    "DDoS Mitigation & Management": "Protection systems that detect and absorb distributed denial-of-service attacks to keep your website accessible during an attack.",
    "SSL / TLS Infrastructure Setup": "Implementation of encryption certificates that secure data transfer between your website and its visitors — essential for trust and search engine ranking.",
    "Security Vulnerability Audits": "A thorough review of your website or application to identify security weaknesses, misconfigurations, and potential attack surfaces.",
    "Malware Removal & Cleanups": "Detection and removal of malicious code, injected scripts, or unauthorized access that may have compromised your website's integrity.",
    "Web Application Firewall (WAF) Setup": "A protective layer between your website and incoming traffic that filters and blocks malicious requests before they reach your server.",
    // Management
    "Continuous Website Upkeep & Plugin Updates": "Regular maintenance of your website — keeping plugins, themes, and core software updated to prevent vulnerabilities and performance degradation.",
    "Performance & Speed Optimization": "Technical improvements that make your website load faster — improving user experience, search engine rankings, and conversion rates.",
    "24/7 Uptime & Server Health Monitoring": "Continuous monitoring of your website's availability and server health — with alerts and rapid response when issues occur.",
    "Regular Content & Asset Updates": "Scheduled updates to your website's content, images, and assets to keep the site accurate, current, and relevant to your visitors.",
    "Bug Fixes & Technical Troubleshooting": "Identification and resolution of technical errors, broken functionality, and unexpected issues on your live website.",
    "Automated Cloud Backups & Recovery": "Scheduled automatic backups of your website stored securely in the cloud — enabling rapid recovery if data is lost or the site is compromised.",
    // Managed services
    "DevOps Managed Services": "Ongoing management of your development pipeline, deployment infrastructure, and cloud operations by experienced engineers.",
    "Marketing Managed Services": "Continuous operation of your marketing channels, campaigns, and performance reporting by a dedicated team on your behalf.",
    "System Administration Managed Services": "Day-to-day management of your servers, operating systems, and system infrastructure by experienced system administrators.",
    "Network Administration Managed Services": "Professional management of your business network infrastructure — switches, firewalls, VPNs, and connectivity.",
    "Managed QA & Automated Testing": "Continuous quality assurance and automated test coverage to catch issues before they reach users or enter your production environment.",
    "Technical Advisory & Architecture": "Senior-level technical guidance on your system architecture, technology choices, and infrastructure decisions.",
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
    const [pinnedTooltip, setPinnedTooltip] = useState<string | null>(null);

    const handleSelectSlug = (slug: string) => {
        setSelectedSlug(slug);
        setPinnedTooltip(null);
    };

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
                                            onClick={() => handleSelectSlug(service.slug)}
                                            aria-current={isActive ? "true" : undefined}
                                        >
                                            <span className="isx-item-icon" aria-hidden="true">
                                                <Icon size={14} strokeWidth={1.9} />
                                            </span>
                                            <span className="isx-item-label">{service.title}</span>
                                            {isActive && (
                                                <span className="isx-item-dot" aria-hidden="true" />
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            {/* Mobile tab navigation */}
            <div className="isx-mobile-nav" aria-label="Service navigation">
                <div className="isx-cat-tabs" role="tablist" aria-label="Service categories">
                    {groups.map((group) => {
                        const isCatActive = group.section === selectedGroup?.section;
                        return (
                            <button
                                key={group.section}
                                type="button"
                                role="tab"
                                className={`isx-cat-tab${isCatActive ? " is-active" : ""}`}
                                aria-selected={isCatActive}
                                onClick={() => handleSelectSlug(group.items[0].slug)}
                            >
                                {group.section}
                            </button>
                        );
                    })}
                </div>
                <div className="isx-svc-tabs" role="tablist" aria-label="Individual services">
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
                                onClick={() => handleSelectSlug(service.slug)}
                            >
                                <Icon size={12} strokeWidth={1.8} aria-hidden="true" />
                                {service.title}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Right panel */}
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
                            <span className="isx-category">{selectedGroup?.section}</span>
                        </div>
                        {blogLinks[selected.slug] && (
                            <Link href={blogLinks[selected.slug]} className="isx-header-cta">
                                Read Blog <ArrowUpRight size={14} aria-hidden="true" />
                            </Link>
                        )}
                    </div>

                    {/* What we offer — bullet list with tooltips */}
                    <div className="isx-offers">
                        <p className="isx-offers-label">What we offer</p>
                        <ul className="isx-list">
                            {selected.items.map((cap) => {
                                const desc = itemDescriptions[cap];
                                const isOpen = pinnedTooltip === cap;
                                return (
                                    <li key={cap} className="isx-list-item">
                                        <span className="isx-bullet" aria-hidden="true" />
                                        <span className="isx-list-text">{cap}</span>
                                        {desc && (
                                            <div className={`isx-tip-wrap${isOpen ? " is-open" : ""}`}>
                                                <button
                                                    type="button"
                                                    className="isx-info-btn"
                                                    aria-label={`About ${cap}`}
                                                    aria-expanded={isOpen}
                                                    onClick={() =>
                                                        setPinnedTooltip(isOpen ? null : cap)
                                                    }
                                                >
                                                    <Info size={13} strokeWidth={1.8} />
                                                </button>
                                                <div
                                                    className="isx-tooltip"
                                                    role="tooltip"
                                                    aria-hidden={!isOpen}
                                                >
                                                    <strong>{cap}</strong>
                                                    <span>{desc}</span>
                                                </div>
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    {/* Footer */}
                    <div className="isx-footer">
                        <Link href={`/services/${selected.slug}`} className="isx-cta">
                            Explore {selected.title}
                            <ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
