"use client";
import "./start-project.css";
import { createPortal } from "react-dom";
import { PremiumSelect } from "@/components/ui/premium-select";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    Info,
    Upload,
} from "lucide-react";
import { Layout, PageIntro, SectionHead, meta } from "@/components/site";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { faq, services, siteSettings, type Service } from "@/data/site-data";

/* ─── Helpers ─────────────────────────────────────────── */
function whatsappHref(value: string, text?: string) {
    const number = value.replace(/[^\d]/g, "");
    const base = `https://wa.me/${number}`;
    return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

function formatInternationalPhone(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return "";
    const digits = trimmed.replace(/\D/g, "");
    if (!digits) return trimmed.startsWith("+") ? "+" : "";
    if (trimmed.startsWith("+92"))
        return `+92 ${digits.slice(2, 5)}${digits.length > 5 ? ` ${digits.slice(5, 12)}` : ""}`.trim();
    if (trimmed.startsWith("+"))
        return `+${digits.slice(0, 3)}${digits.length > 3 ? ` ${digits.slice(3, 6)}` : ""}${digits.length > 6 ? ` ${digits.slice(6, 13)}` : ""}`.trim();
    return digits;
}

/* ─── Types ───────────────────────────────────────────── */
type QuoteData = {
    services: string[];
    serviceSelections: Record<
        string,
        {
            subservices: string[];
            discovery: string;
            goals: Record<string, string[]>;
            context: Record<string, string[]>;
            scope: Record<string, string[]>;
        }
    >;
    goals: string[];
    situation: string[];
    timeline: string;
    budget: string;
    projectType: string;
    platforms: string[];
    notes: string;
    name: string;
    company: string;
    email: string;
    phone: string;
    country: string;
    contactMethod: string;
    files: string[];
};

/* ─── Sub-service descriptions (tooltip content) ─────── */
const subserviceDescriptions: Record<string, string> = {
    // Website Development
    "Business Website":
        "A professional multi-page website that communicates your brand, services, and contact details to potential clients.",
    "Portfolio Website":
        "A curated showcase of your work, case studies, or creative projects — built to impress and attract clients.",
    "E-commerce Website":
        "A complete online store with product listings, cart, checkout, and payment processing.",
    "Custom Web Application":
        "A bespoke web-based platform built to serve specific business logic, users, or workflows.",
    "Landing Page":
        "A focused single-page experience designed to convert visitors into leads or customers.",
    "CMS Website":
        "A website with a content management system so your team can update pages, posts, and media independently.",
    "Web Portal":
        "A secure, login-based platform for clients, employees, or partners to access data and tools.",
    // Digital Marketing
    "Google Ads":
        "Paid search campaigns that place your business in front of high-intent users on Google.",
    "Meta Ads":
        "Targeted paid advertising on Facebook and Instagram to reach specific audiences.",
    "Search Engine Optimization":
        "Improving your website's organic visibility and rankings on search engines like Google.",
    "Lead Generation":
        "Strategies and campaigns specifically focused on capturing qualified business leads.",
    "Campaign Management":
        "End-to-end management of your paid or organic marketing campaigns.",
    "Conversion Optimization":
        "Improving your website or funnel to turn more visitors into paying customers.",
    Analytics:
        "Setting up tracking, reporting, and insight dashboards to measure your digital performance.",
    // Social Media Management
    "Content Strategy":
        "A planned approach to what, when, and how you post across your social channels.",
    "Content Creation":
        "Original text, graphic, and video content produced for your social media platforms.",
    "Post Design":
        "Visual graphics and artwork designed specifically for social media posts.",
    "Posting & Scheduling":
        "Consistent publication of content to your platforms on a planned schedule.",
    "Account Management":
        "Day-to-day management of your social media accounts on your behalf.",
    "Community Management":
        "Responding to comments, messages, and interactions to build an engaged audience.",
    "Platform Management":
        "Full management of one or more social media platforms end-to-end.",
    "Social Media Advertising":
        "Paid promotions on social platforms to expand reach and generate leads.",
    "Analytics / Reporting":
        "Regular performance reports covering reach, engagement, and campaign results.",
    // Graphic Designing
    "Social Media Designs":
        "Custom graphics sized and styled for social media platforms.",
    "Marketing Materials":
        "Brochures, flyers, banners, and other print or digital collateral.",
    "Business Documents":
        "Professional documents such as proposals, decks, and reports.",
    "Presentation Design":
        "Polished slide decks for pitches, internal presentations, or client proposals.",
    "Advertising Creatives":
        "Eye-catching ad visuals for digital or print advertising campaigns.",
    "Promotional Graphics":
        "Special-event graphics, offers, and promotional visual content.",
    // Branding
    "Brand Identity":
        "The complete visual and strategic system that defines how your brand looks and feels.",
    "Logo Design":
        "A unique, professionally crafted logo that represents your business.",
    "Brand Guidelines":
        "A documented standard for how your brand should be used consistently.",
    "Visual Identity":
        "The colour palette, typography, and design language that makes your brand recognisable.",
    "Brand Strategy":
        "Strategic positioning, messaging, and brand voice development.",
    "Brand Consultancy":
        "Expert guidance on improving or repositioning your existing brand.",
    "Marketing Assets":
        "Branded templates and materials ready for use across campaigns.",
    Rebranding: "A full or partial refresh of your existing brand identity.",
    // AI / Automation
    "AI Workflow Automation":
        "Automating repetitive multi-step business processes using AI and integration tools.",
    "AI Agents":
        "Autonomous AI systems that perform tasks, make decisions, and act on your behalf.",
    "AI Chatbots":
        "Conversational AI assistants that handle customer queries on your website or platforms.",
    "AI Call Agents":
        "AI-powered voice agents that answer calls, qualify leads, and book appointments.",
    "WhatsApp Automation":
        "Automated messaging workflows and AI responses through WhatsApp Business.",
    "Lead Qualification Automation":
        "Automatically screening and scoring incoming leads based on your criteria.",
    "CRM Automation":
        "Connecting and automating your CRM with other business tools and workflows.",
    "Business Process Automation":
        "Streamlining internal operations by removing manual, error-prone tasks.",
    "Data / Document Automation":
        "Automating data extraction, document generation, and filing processes.",
    // Cyber Security
    "Web Penetration Testing":
        "Simulated attacks on your website to identify exploitable vulnerabilities before bad actors do.",
    "Web Application Security":
        "Hardening your web application against common and advanced security threats.",
    "Database Security":
        "Securing your databases from unauthorised access, injection, and data leakage.",
    "Network Security":
        "Protecting your business network infrastructure from intrusion and compromise.",
    "Vulnerability Assessment":
        "A systematic review of your systems to identify and prioritise security weaknesses.",
    "Security Audit":
        "A thorough examination of your security posture, policies, and configurations.",
    "Security Hardening":
        "Applying configurations and controls to reduce your systems' attack surface.",
    "Infrastructure Security":
        "Securing servers, cloud environments, and IT infrastructure.",
    "Cloud Security":
        "Assessing and improving the security of your cloud-based systems and services.",
    "Security Monitoring":
        "Ongoing monitoring of your systems to detect and respond to threats in real time.",
    // Website Management
    Maintenance:
        "Regular technical upkeep to keep your website running smoothly and securely.",
    "Content Updates":
        "Ongoing changes to text, images, and pages on your existing website.",
    "Technical Support":
        "On-demand help for website issues, errors, and technical problems.",
    "Performance Optimization":
        "Improving your website's speed, loading times, and Core Web Vitals.",
    "Security Updates":
        "Applying patches and updates to keep your website protected from threats.",
    "Hosting Management":
        "Managing your website's hosting environment, uptime, and server configuration.",
    "Backup Management":
        "Regular automated backups with tested recovery procedures.",
    "Ongoing Website Management":
        "A comprehensive retainer covering maintenance, updates, support, and performance.",
    // Managed Services
    "DevOps Managed Services":
        "Ongoing management of your CI/CD pipelines, infrastructure, and deployment workflows.",
    "Marketing Managed Services":
        "Retained ongoing execution of your marketing campaigns and channels.",
    "System Administration Managed Services":
        "Ongoing management of your servers, systems, and user access.",
    "Network Administration Managed Services":
        "Ongoing management of your business network, firewall, and connectivity.",
    "Managed QA & Automated Testing":
        "Continuous quality assurance and automated test execution for your software.",
    "Technical Advisory & Architecture":
        "Expert strategic guidance on your technology decisions and system design.",
    // App Development
    "iOS App Development":
        "Native-quality iOS apps built with React Native, deployable to the Apple App Store.",
    "Android App Development":
        "High-performance Android apps built with React Native for Google Play deployment.",
    "Cross-Platform Mobile App":
        "A single codebase app built with React Native that runs on both iOS and Android.",
    "App UI/UX Design":
        "User interface and experience design for your mobile application before development begins.",
    "App Store & Play Store Submission":
        "Preparing, submitting, and managing your app's listing on the App Store and Google Play.",
};

/* ─── Service questions catalogue ────────────────────── */
const serviceQuestions: Record<
    string,
    {
        subservices: string[];
        goals: string[];
        context: string[];
        scope: string[];
    }
> = {
    "Digital Marketing": {
        subservices: [
            "Google Ads",
            "Meta Ads",
            "Search Engine Optimization",
            "Lead Generation",
            "Campaign Management",
            "Conversion Optimization",
            "Analytics",
            "I'm not sure what I need",
        ],
        goals: [
            "Generate qualified leads",
            "Increase sales",
            "Drive website traffic",
            "Promote a service",
            "Increase conversions",
            "Launch a campaign",
            "Other",
        ],
        context: [
            "No active campaigns",
            "Existing campaigns need improvement",
            "Existing website or landing page",
            "Existing analytics",
            "Not sure yet",
        ],
        scope: [
            "Strategy",
            "Campaign setup",
            "Landing page",
            "Conversion tracking",
            "Reporting",
            "Ongoing management",
            "Other",
        ],
    },
    "Website Management": {
        subservices: [
            "Maintenance",
            "Content Updates",
            "Technical Support",
            "Performance Optimization",
            "Security Updates",
            "Hosting Management",
            "Backup Management",
            "Ongoing Website Management",
            "I'm not sure what I need",
        ],
        goals: [
            "Keep the website secure",
            "Improve performance",
            "Keep content current",
            "Reduce downtime",
            "Get technical support",
            "Other",
        ],
        context: [
            "WordPress",
            "Shopify",
            "Custom website",
            "Website is currently offline",
            "Not sure yet",
        ],
        scope: [
            "Updates",
            "Bug fixes",
            "Monitoring",
            "Backups",
            "Security",
            "Content changes",
            "Other",
        ],
    },
    "Graphic Designing": {
        subservices: [
            "Social Media Designs",
            "Marketing Materials",
            "Business Documents",
            "Presentation Design",
            "Advertising Creatives",
            "Promotional Graphics",
            "I'm not sure what I need",
        ],
        goals: [
            "Create a consistent visual style",
            "Improve marketing materials",
            "Create social content",
            "Prepare a campaign",
            "Other",
        ],
        context: [
            "Existing brand guidelines",
            "Existing assets need improvement",
            "New campaign",
            "Not sure yet",
        ],
        scope: [
            "Single project",
            "Monthly design support",
            "Campaign assets",
            "Templates",
            "Other",
        ],
    },
    "Cyber Security": {
        subservices: [
            "Web Penetration Testing",
            "Web Application Security",
            "Database Security",
            "Network Security",
            "Vulnerability Assessment",
            "Security Audit",
            "Security Hardening",
            "Infrastructure Security",
            "Cloud Security",
            "Security Monitoring",
            "I'm not sure what I need",
        ],
        goals: [
            "Improve overall security",
            "Identify vulnerabilities",
            "Secure an existing system",
            "Security audit / assessment",
            "Protect website or application",
            "Protect business infrastructure",
            "Prevent unauthorized access",
            "Improve security monitoring",
            "Investigate a security concern",
            "Other",
        ],
        context: [
            "Website",
            "Web application",
            "Mobile application",
            "Business network",
            "Cloud infrastructure",
            "Servers",
            "Internal systems",
            "Other",
        ],
        scope: [
            "Security assessment",
            "Vulnerability assessment",
            "Security hardening",
            "Monitoring",
            "Security audit",
            "Application security",
            "Infrastructure security",
            "Ongoing security support",
            "Other",
        ],
    },
    "Website Development": {
        subservices: [
            "Business Website",
            "Portfolio Website",
            "E-commerce Website",
            "Custom Web Application",
            "Landing Page",
            "CMS Website",
            "Web Portal",
            "I'm not sure what I need",
        ],
        goals: [
            "Build a new website",
            "Establish an online presence",
            "Launch an e-commerce website",
            "Build a custom web application",
            "Improve user experience",
            "Add specific functionality",
            "Integrate third-party services",
            "Replace an existing website",
            "Other",
        ],
        context: [
            "Starting from scratch",
            "Existing website needs improvement",
            "Existing domain and hosting",
            "Migrating from another platform",
            "E-commerce project",
            "Custom application",
            "Not sure yet",
        ],
        scope: [
            "Pages and content",
            "E-commerce",
            "Dashboard",
            "Authentication",
            "API integrations",
            "Payment integrations",
            "CMS",
            "Custom functionality",
            "Other",
        ],
    },
    "Social Media Management": {
        subservices: [
            "Content Strategy",
            "Content Creation",
            "Post Design",
            "Posting & Scheduling",
            "Account Management",
            "Community Management",
            "Platform Management",
            "Social Media Advertising",
            "Analytics / Reporting",
            "I'm not sure what I need",
        ],
        goals: [
            "Build a stronger social presence",
            "Increase audience engagement",
            "Maintain consistent posting",
            "Improve content quality",
            "Grow brand visibility",
            "Manage multiple platforms",
            "Improve social media strategy",
            "Other",
        ],
        context: [
            "Existing accounts need management",
            "Launching new accounts",
            "Content already available",
            "Need content creation",
            "Multiple active platforms",
            "Not sure yet",
        ],
        scope: [
            "Content calendar",
            "Posts and graphics",
            "Short-form video",
            "Community management",
            "Paid social support",
            "Influencer outreach",
            "Reporting and analytics",
            "Other",
        ],
    },
    Branding: {
        subservices: [
            "Brand Identity",
            "Logo Design",
            "Brand Guidelines",
            "Visual Identity",
            "Brand Strategy",
            "Brand Consultancy",
            "Marketing Assets",
            "Rebranding",
            "I'm not sure what I need",
        ],
        goals: [
            "Create a new brand identity",
            "Redesign an existing brand",
            "Build stronger visual identity",
            "Create a consistent brand system",
            "Improve brand presentation",
            "Prepare brand assets for digital platforms",
            "Other",
        ],
        context: [
            "New business",
            "Existing logo needs improvement",
            "Existing colors and guidelines",
            "Brand feels inconsistent",
            "Repositioning the business",
            "Not sure yet",
        ],
        scope: [
            "Logo and identity",
            "Brand strategy",
            "Typography and color",
            "Brand guidelines",
            "Social media kit",
            "Presentation and marketing assets",
            "Other",
        ],
    },
    "Managed Services": {
        subservices: [
            "DevOps Managed Services",
            "Marketing Managed Services",
            "System Administration Managed Services",
            "Network Administration Managed Services",
            "Managed QA & Automated Testing",
            "Technical Advisory & Architecture",
            "I'm not sure what I need",
        ],
        goals: [
            "Improve operational reliability",
            "Reduce technical overhead",
            "Get ongoing technical support",
            "Improve infrastructure management",
            "Other",
        ],
        context: [
            "Existing infrastructure",
            "Growing technical operations",
            "Need ongoing support",
            "Not sure yet",
        ],
        scope: [
            "Ongoing administration",
            "Monitoring",
            "Infrastructure support",
            "Security and maintenance",
            "Technical advisory",
            "Other",
        ],
    },
    "AI / Automation": {
        subservices: [
            "AI Workflow Automation",
            "AI Agents",
            "AI Chatbots",
            "AI Call Agents",
            "WhatsApp Automation",
            "Lead Qualification Automation",
            "CRM Automation",
            "Business Process Automation",
            "Data / Document Automation",
            "I'm not sure what I need",
        ],
        goals: [
            "Reduce manual work",
            "Automate repetitive tasks",
            "Improve business workflows",
            "Automate lead handling",
            "Automate customer communication",
            "Build an AI assistant or agent",
            "Connect multiple business systems",
            "Other",
        ],
        context: [
            "Manual process needs improvement",
            "Multiple tools need connecting",
            "Existing CRM or database",
            "Customer support workflow",
            "Internal operations",
            "Not sure yet",
        ],
        scope: [
            "Workflow automation",
            "WhatsApp or email",
            "CRM integration",
            "AI assistant or agent",
            "Lead qualification",
            "Document automation",
            "Internal dashboard",
            "Other",
        ],
    },
    "App Development": {
        subservices: [
            "iOS App Development",
            "Android App Development",
            "Cross-Platform Mobile App",
            "App UI/UX Design",
            "App Store & Play Store Submission",
            "I'm not sure what I need",
        ],
        goals: [
            "Build a new mobile app",
            "Launch on the App Store",
            "Launch on Google Play",
            "Improve an existing app",
            "Build an MVP for mobile",
            "Replace an outdated app",
            "Other",
        ],
        context: [
            "Starting from scratch",
            "Existing web product going mobile",
            "Existing app needs improvement",
            "Design assets available",
            "API or backend already exists",
            "Not sure yet",
        ],
        scope: [
            "iOS app",
            "Android app",
            "Both iOS and Android",
            "UI/UX design",
            "API integration",
            "Authentication",
            "Push notifications",
            "App Store submission",
            "Ongoing support",
        ],
    },
};

serviceQuestions["Managed Services Contract"] =
    serviceQuestions["Managed Services"];

function formatServiceList(list: string[]) {
    if (list.length <= 1) return list[0] ?? "these services";
    if (list.length === 2) return `${list[0]} and ${list[1]}`;
    return `${list.slice(0, -1).join(", ")}, and ${list.at(-1)}`;
}

const fallbackQuestions = {
    goals: [
        "Improve business performance",
        "Launch something new",
        "Improve an existing system",
        "Increase efficiency",
        "Reach more customers",
        "Other",
    ],
    context: [
        "Starting from scratch",
        "Existing system needs improvement",
        "Existing business process",
        "Not sure yet",
    ],
    scope: [
        "Strategy and planning",
        "Implementation",
        "Integration",
        "Ongoing support",
        "Other",
    ],
};

const detailOptions: Record<string, { context: string[]; scope: string[] }> = {
    "Business Website": {
        context: [
            "Starting from scratch",
            "Existing website",
            "Existing domain and hosting",
            "Existing content and brand assets",
            "Not sure yet",
        ],
        scope: [
            "Pages and content",
            "Contact forms",
            "CMS",
            "SEO setup",
            "Analytics",
            "Ongoing support",
        ],
    },
    "Marketing Materials": {
        context: [
            "Existing brand guidelines",
            "Existing copy and content",
            "New campaign",
            "Print and digital use",
            "Not sure yet",
        ],
        scope: [
            "Social graphics",
            "Brochures and flyers",
            "Presentations",
            "Ad creatives",
            "Templates",
            "Print-ready files",
        ],
    },
    "Search Engine Optimization": {
        context: [
            "New website",
            "Existing website",
            "Existing analytics",
            "Existing search traffic",
            "Local business",
            "Not sure yet",
        ],
        scope: [
            "Technical SEO",
            "Keyword research",
            "On-page optimization",
            "Local SEO",
            "Content strategy",
            "Reporting",
        ],
    },
    "DevOps Managed Services": {
        context: [
            "Cloud infrastructure",
            "Existing CI/CD",
            "Multiple environments",
            "Production system",
            "Not sure yet",
        ],
        scope: [
            "CI/CD",
            "Infrastructure as code",
            "Monitoring",
            "Cloud management",
            "Deployments",
            "Ongoing support",
        ],
    },
    "Marketing Managed Services": {
        context: [
            "Existing campaigns",
            "Existing social channels",
            "Existing website",
            "Need ongoing execution",
            "Not sure yet",
        ],
        scope: [
            "Campaign management",
            "Content execution",
            "Social media",
            "Lead generation",
            "Reporting",
            "Ongoing management",
        ],
    },
    "System Administration Managed Services": {
        context: [
            "Servers",
            "Cloud systems",
            "Internal users",
            "Existing monitoring",
            "Not sure yet",
        ],
        scope: [
            "Server administration",
            "User access",
            "Backups",
            "Monitoring",
            "Security updates",
            "Ongoing support",
        ],
    },
    "Network Administration Managed Services": {
        context: [
            "Office network",
            "Cloud network",
            "Multiple locations",
            "Existing firewall",
            "Not sure yet",
        ],
        scope: [
            "Network monitoring",
            "Firewall management",
            "Troubleshooting",
            "Performance",
            "Security",
            "Ongoing administration",
        ],
    },
};

function getServiceQuestions(service: string) {
    if (serviceQuestions[service]) return serviceQuestions[service];
    const normalized = service.toLowerCase();
    const match = Object.entries(serviceQuestions).find(
        ([name]) =>
            normalized.includes(name.toLowerCase()) ||
            name.toLowerCase().includes(normalized),
    );
    return match?.[1];
}

const subserviceGoals: Record<string, { question: string; goals: string[] }> = {
    "Business Website": {
        question: "What are you looking to achieve with your business website?",
        goals: [
            "Present our business professionally",
            "Generate enquiries",
            "Explain our services clearly",
            "Improve credibility",
            "Make it easier for customers to contact us",
            "Not sure yet",
            "Other",
        ],
    },
    "Portfolio Website": {
        question:
            "What are you looking to achieve with your portfolio website?",
        goals: [
            "Showcase my work",
            "Present projects professionally",
            "Build an online presence",
            "Attract potential clients",
            "Make my work easier to view",
            "Establish credibility",
            "Not sure yet",
            "Other",
        ],
    },
    "E-commerce Website": {
        question: "What are you looking to achieve with your online store?",
        goals: [
            "Sell products online",
            "Improve the shopping experience",
            "Manage products and orders",
            "Accept online payments",
            "Increase online sales",
            "Not sure yet",
            "Other",
        ],
    },
    "Custom Web Application": {
        question: "What are you looking to achieve with your web application?",
        goals: [
            "Build a custom workflow",
            "Serve customers or users online",
            "Replace a manual process",
            "Connect business systems",
            "Create a scalable platform",
            "Not sure yet",
            "Other",
        ],
    },
    "Search Engine Optimization": {
        question: "What are you looking to achieve with SEO?",
        goals: [
            "Improve search engine visibility",
            "Increase organic traffic",
            "Rank for relevant search terms",
            "Attract more qualified visitors",
            "Improve local search visibility",
            "Improve existing search performance",
            "Not sure yet",
            "Other",
        ],
    },
    "Google Ads": {
        question: "What would you like your Google Ads campaigns to achieve?",
        goals: [
            "Generate qualified leads",
            "Increase sales",
            "Promote a specific service",
            "Reach high-intent searches",
            "Improve campaign performance",
            "Not sure yet",
            "Other",
        ],
    },
    "Meta Ads": {
        question: "What would you like your Meta Ads campaigns to achieve?",
        goals: [
            "Reach a relevant audience",
            "Generate leads",
            "Promote products or services",
            "Increase engagement",
            "Improve campaign performance",
            "Not sure yet",
            "Other",
        ],
    },
    "Brand Consultancy": {
        question: "What would you like to achieve through brand consultancy?",
        goals: [
            "Clarify our brand direction",
            "Improve brand positioning",
            "Make better brand decisions",
            "Create a consistent brand system",
            "Prepare for a rebrand",
            "Not sure yet",
            "Other",
        ],
    },
    "AI Call Agents": {
        question: "What would you like your AI call agent to handle?",
        goals: [
            "Answer common questions",
            "Qualify incoming leads",
            "Book appointments",
            "Handle support calls",
            "Route calls to the right team",
            "Reduce missed calls",
            "Not sure yet",
            "Other",
        ],
    },
    "AI Workflow Automation": {
        question:
            "What are you looking to achieve with AI workflow automation?",
        goals: [
            "Reduce manual work",
            "Automate repetitive tasks",
            "Connect business tools",
            "Improve operational efficiency",
            "Reduce errors",
            "Not sure yet",
            "Other",
        ],
    },
    "DevOps Managed Services": {
        question:
            "What are you looking to achieve with DevOps managed services?",
        goals: [
            "Improve deployment processes",
            "Automate CI/CD",
            "Improve infrastructure reliability",
            "Improve monitoring",
            "Deploy faster",
            "Reduce operational overhead",
            "Not sure yet",
            "Other",
        ],
    },
    "Marketing Managed Services": {
        question:
            "What are you looking to achieve with marketing managed services?",
        goals: [
            "Maintain consistent marketing execution",
            "Generate qualified leads",
            "Improve campaign performance",
            "Keep content and channels active",
            "Get ongoing marketing support",
            "Not sure yet",
            "Other",
        ],
    },
    "System Administration Managed Services": {
        question:
            "What do you need help with in system administration managed services?",
        goals: [
            "Manage servers",
            "Maintain systems",
            "Manage users and access",
            "Improve monitoring",
            "Manage backups",
            "Improve infrastructure security",
            "Not sure yet",
            "Other",
        ],
    },
    "Network Administration Managed Services": {
        question:
            "What do you need help with in network administration managed services?",
        goals: [
            "Set up a network",
            "Manage network infrastructure",
            "Improve monitoring",
            "Troubleshoot issues",
            "Improve network performance",
            "Improve network security",
            "Not sure yet",
            "Other",
        ],
    },
    "Managed QA & Automated Testing": {
        question:
            "What are you looking to achieve with managed QA and automated testing?",
        goals: [
            "Improve release confidence",
            "Automate regression testing",
            "Find bugs earlier",
            "Improve test coverage",
            "Set up QA processes",
            "Not sure yet",
            "Other",
        ],
    },
    "Technical Advisory & Architecture": {
        question:
            "What do you need help with in technical advisory and architecture?",
        goals: [
            "Plan a technical roadmap",
            "Review system architecture",
            "Make better technology decisions",
            "Prepare for scale",
            "Reduce technical risk",
            "Not sure yet",
            "Other",
        ],
    },
    "iOS App Development": {
        question: "What are you looking to achieve with your iOS app?",
        goals: [
            "Launch a new iOS app",
            "Improve an existing iOS app",
            "Build an MVP for iPhone/iPad",
            "Reach Apple users specifically",
            "Publish on the App Store",
            "Not sure yet",
            "Other",
        ],
    },
    "Android App Development": {
        question: "What are you looking to achieve with your Android app?",
        goals: [
            "Launch a new Android app",
            "Improve an existing Android app",
            "Build an MVP for Android",
            "Reach Android users specifically",
            "Publish on Google Play",
            "Not sure yet",
            "Other",
        ],
    },
    "Cross-Platform Mobile App": {
        question: "What are you looking to achieve with a cross-platform app?",
        goals: [
            "Launch on both iOS and Android",
            "Build with a single codebase",
            "Reduce development cost",
            "Build an MVP quickly",
            "Reach the widest audience",
            "Not sure yet",
            "Other",
        ],
    },
};

const NOT_SURE_YET = "Not sure yet";

/* ─── Floating portal tooltip ────────────────────────── */
function FloatingTooltip({
    content,
    id,
    children,
}: {
    content: string;
    id: string;
    children: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState({
        top: 0,
        left: 0,
        placement: "top" as "top" | "bottom",
    });
    const triggerRef = useRef<HTMLSpanElement>(null);
    const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    function clearHide() {
        if (hideTimer.current) clearTimeout(hideTimer.current);
    }
    function scheduleHide() {
        clearHide();
        hideTimer.current = setTimeout(() => setOpen(false), 80);
    }
    function computePos() {
        if (!triggerRef.current) return;
        const r = triggerRef.current.getBoundingClientRect();
        const W = 260;
        const GAP = 10;
        const placement: "top" | "bottom" =
            r.top > window.innerHeight * 0.5 ? "top" : "bottom";
        const top = placement === "top" ? r.top : r.bottom + GAP;
        let left = r.left + r.width / 2 - W / 2;
        left = Math.max(8, Math.min(left, window.innerWidth - W - 8));
        setPos({ top, left, placement });
    }
    function show() {
        clearHide();
        computePos();
        setOpen(true);
    }
    useEffect(
        () => () => {
            if (hideTimer.current) clearTimeout(hideTimer.current);
        },
        [],
    );

    return (
        <>
            <span
                ref={triggerRef}
                className="info-trigger"
                role="button"
                tabIndex={0}
                aria-label="More information"
                aria-expanded={open}
                onMouseEnter={show}
                onMouseLeave={scheduleHide}
                onFocus={show}
                onBlur={scheduleHide}
                onClick={(e) => {
                    e.stopPropagation();
                    open ? setOpen(false) : show();
                }}
                onKeyDown={(e) => {
                    if (e.key === "Escape") {
                        e.stopPropagation();
                        setOpen(false);
                    }
                }}
            >
                {children}
            </span>
            {open &&
                typeof window !== "undefined" &&
                createPortal(
                    <div
                        id={id}
                        role="tooltip"
                        className={`floating-info-popup floating-info-popup--${pos.placement}`}
                        style={{ top: pos.top, left: pos.left }}
                        onMouseEnter={clearHide}
                        onMouseLeave={scheduleHide}
                    >
                        {content}
                    </div>,
                    document.body,
                )}
        </>
    );
}

/* ─── Gateway component ───────────────────────────────── */
function Gateway({
    onKnow,
    onHelp,
}: {
    onKnow: () => void;
    onHelp: () => void;
}) {
    return (
        <div className="sp-gateway">
            <p className="eyebrow">Start Your Project</p>
            <h2 className="sp-gateway-title">
                Let&apos;s start with understanding your needs.
            </h2>
            <p className="sp-gateway-desc">
                Whether you know exactly what you need or are still exploring
                your options, we&apos;ll help you take the right next step.
            </p>
            <div className="sp-gateway-cards">
                <button
                    type="button"
                    className="sp-gateway-card"
                    onClick={onKnow}
                >
                    <span className="sp-gateway-card-icon">
                        <svg
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M9 11l3 3L22 4" />
                            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                        </svg>
                    </span>
                    <strong>I Know What I Need</strong>
                    <p>
                        Select your service, describe your project, and submit a
                        detailed brief to our team.
                    </p>
                    <span className="sp-gateway-card-cta">
                        Start the form <ArrowRight size={15} />
                    </span>
                </button>
                <button
                    type="button"
                    className="sp-gateway-card sp-gateway-card--wa"
                    onClick={onHelp}
                >
                    <span className="sp-gateway-card-icon">
                        <svg
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                        >
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.136.564 4.14 1.546 5.877L.057 23.629a.75.75 0 00.914.914l5.752-1.489A11.955 11.955 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.896 0-3.676-.524-5.198-1.435l-.372-.222-3.854.998.998-3.854-.222-.372A9.955 9.955 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                        </svg>
                    </span>
                    <strong>I Need Help Choosing</strong>
                    <p>
                        Not sure which service is right for you? Chat with our
                        team on WhatsApp and we&apos;ll guide you.
                    </p>
                    <span className="sp-gateway-card-cta">
                        Chat on WhatsApp <ArrowRight size={15} />
                    </span>
                </button>
            </div>
        </div>
    );
}

/* ─── Quote Intake form ───────────────────────────────── */
function QuoteIntake({
    serviceList,
    initialService,
    onSubmit,
}: {
    serviceList: Service[];
    initialService: string;
    onSubmit: (data: QuoteData) => void;
}) {
    const [step, setStep] = useState(0);
    const [data, setData] = useState<QuoteData>({
        services: initialService ? [initialService] : [],
        serviceSelections: initialService
            ? {
                  [initialService]: {
                      subservices: [],
                      discovery: "",
                      goals: {},
                      context: {},
                      scope: {},
                  },
              }
            : {},
        goals: [],
        situation: [],
        timeline: "",
        budget: "",
        projectType: "",
        platforms: [],
        notes: "",
        name: "",
        company: "",
        email: "",
        phone: "",
        country: "",
        contactMethod: "Email",
        files: [],
    });
    const [errors, setErrors] = useState<string[]>([]);
    const steps = [
        "Services",
        "Direction",
        "Goals",
        "Context",
        "Scope",
        "Timeline",
        "About you",
        "Review",
    ];

    const update = (patch: Partial<QuoteData>) =>
        setData((current) => ({ ...current, ...patch }));
    const updateServiceSelections = (
        service: string,
        patch: Partial<{
            subservices: string[];
            discovery: string;
            goals: Record<string, string[]>;
            context: Record<string, string[]>;
            scope: Record<string, string[]>;
        }>,
    ) =>
        update({
            serviceSelections: {
                ...data.serviceSelections,
                [service]: {
                    subservices:
                        data.serviceSelections[service]?.subservices ?? [],
                    discovery: data.serviceSelections[service]?.discovery ?? "",
                    goals: data.serviceSelections[service]?.goals ?? {},
                    context: data.serviceSelections[service]?.context ?? {},
                    scope: data.serviceSelections[service]?.scope ?? {},
                    ...patch,
                },
            },
        });

    const toggleServiceSubservice = (service: string, value: string) => {
        const current = data.serviceSelections[service]?.subservices ?? [];
        const next = value.includes("not sure")
            ? [value]
            : current.includes(value)
              ? current.filter((item) => item !== value)
              : [
                    ...current.filter((item) => !item.includes("not sure")),
                    value,
                ];
        updateServiceSelections(service, { subservices: next });
        setErrors([]);
    };

    const toggleServiceGoal = (
        service: string,
        subservice: string,
        value: string,
    ) => {
        const current =
            data.serviceSelections[service]?.goals?.[subservice] ?? [];
        // If selecting "Not sure yet", clear other selections
        const next =
            value === NOT_SURE_YET
                ? current.includes(NOT_SURE_YET)
                    ? []
                    : [NOT_SURE_YET]
                : current.includes(value)
                  ? current.filter((item) => item !== value)
                  : [...current.filter((item) => item !== NOT_SURE_YET), value];
        updateServiceSelections(service, {
            goals: {
                ...data.serviceSelections[service]?.goals,
                [subservice]: next,
            },
        });
        setErrors([]);
    };

    const toggleServiceDetail = (
        type: "context" | "scope",
        service: string,
        subservice: string,
        value: string,
    ) => {
        const current =
            data.serviceSelections[service]?.[type]?.[subservice] ?? [];
        const next =
            value === NOT_SURE_YET
                ? current.includes(NOT_SURE_YET)
                    ? []
                    : [NOT_SURE_YET]
                : current.includes(value)
                  ? current.filter((item) => item !== value)
                  : [...current.filter((item) => item !== NOT_SURE_YET), value];
        updateServiceSelections(service, {
            [type]: {
                ...data.serviceSelections[service]?.[type],
                [subservice]: next,
            },
        });
        setErrors([]);
    };

    const selected = data.services
        .flatMap((service) => {
            const q = getServiceQuestions(service);
            return q ? [q] : [];
        })
        .reduce(
            (acc, item) => ({
                goals: [...new Set([...acc.goals, ...item.goals])],
                context: [...new Set([...acc.context, ...item.context])],
                scope: [...new Set([...acc.scope, ...item.scope])],
            }),
            { goals: [], context: [], scope: [] } as {
                goals: string[];
                context: string[];
                scope: string[];
            },
        );
    const questions = selected.goals.length ? selected : fallbackQuestions;

    // Helper: does subservice have "not sure yet" answer for a given type?
    const hasNotSure = (
        service: string,
        subservice: string,
        type: "goals" | "context" | "scope",
    ) => {
        const vals =
            type === "goals"
                ? (data.serviceSelections[service]?.goals?.[subservice] ?? [])
                : (data.serviceSelections[service]?.[type]?.[subservice] ?? []);
        return vals.includes(NOT_SURE_YET);
    };

    const validate = () => {
        const nextErrors: string[] = [];
        if (step === 0 && !data.services.length)
            nextErrors.push("Please select at least one service to continue.");
        if (
            step === 1 &&
            data.services.some((service) => {
                const selection = data.serviceSelections[service];
                return (
                    !selection?.subservices.length ||
                    (selection.subservices.some((item) =>
                        item.includes("not sure"),
                    ) &&
                        selection.discovery.trim().length < 10)
                );
            })
        )
            nextErrors.push(
                "Choose at least one option for every selected service, or tell us what you are trying to accomplish.",
            );
        if (
            step === 2 &&
            data.services.some((service) =>
                (data.serviceSelections[service]?.subservices ?? []).some(
                    (subservice) =>
                        !(
                            data.serviceSelections[service]?.goals?.[
                                subservice
                            ] ?? []
                        ).length,
                ),
            )
        )
            nextErrors.push(
                'Please choose at least one goal for every selected sub-service, or select "Not sure yet".',
            );
        if (
            step === 3 &&
            data.services.some((service) =>
                (data.serviceSelections[service]?.subservices ?? []).some(
                    (subservice) =>
                        !(
                            data.serviceSelections[service]?.context?.[
                                subservice
                            ] ?? []
                        ).length,
                ),
            )
        )
            nextErrors.push(
                'Please choose context for every selected sub-service, or select "Not sure yet".',
            );
        if (
            step === 4 &&
            data.services.some((service) =>
                (data.serviceSelections[service]?.subservices ?? []).some(
                    (subservice) =>
                        !(
                            data.serviceSelections[service]?.scope?.[
                                subservice
                            ] ?? []
                        ).length,
                ),
            )
        )
            nextErrors.push(
                'Please choose scope for every selected sub-service, or select "Not sure yet".',
            );
        if (step === 5 && !data.timeline)
            nextErrors.push("Please select a preferred timeline.");
        if (step === 6) {
            if (!data.name.trim())
                nextErrors.push("Please enter your full name.");
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim()))
                nextErrors.push(
                    "Invalid email address. Please enter a valid email.",
                );
            if (
                data.phone &&
                !/^\+?[0-9][0-9\s().-]{6,}$/.test(data.phone.trim())
            )
                nextErrors.push(
                    "Please enter a valid international phone number.",
                );
        }
        setErrors(nextErrors);
        return nextErrors.length === 0;
    };

    const next = () => {
        if (!validate()) return;
        if (step === steps.length - 1) onSubmit(data);
        else setStep((v) => v + 1);
    };

    // Render "Not sure yet" chip for goals/context/scope steps
    function NotSureChip({
        selected: isSelected,
        onClick,
    }: {
        selected: boolean;
        onClick: () => void;
    }) {
        return (
            <button
                type="button"
                className={`quote-not-sure-chip${isSelected ? " selected" : ""}`}
                onClick={onClick}
            >
                {isSelected ? <Check size={12} /> : null}
                {NOT_SURE_YET} — team to advise
            </button>
        );
    }

    return (
        <div className="quote-intake">
            <div
                className="quote-progress"
                aria-label={`Project enquiry: ${steps[step] ?? "Review"}`}
            >
                <div className="quote-progress-track">
                    <span
                        style={{
                            width: `${((step + 1) / steps.length) * 100}%`,
                        }}
                    />
                </div>
                <div className="quote-progress-steps">
                    <span className="active">
                        <b>{steps[step] ?? "Review"}</b>
                        <small>
                            {step + 1} of {steps.length} questions
                        </small>
                    </span>
                </div>
            </div>

            <div className="quote-step" key={step}>
                {/* STEP 0: Service selection */}
                {step === 0 && (
                    <>
                        <p className="eyebrow">01 / SERVICES</p>
                        <h2>What would you like Ceasiun to help you with?</h2>
                        <p className="quote-helper">
                            Choose one or more capabilities. We&apos;ll shape
                            the next questions around your selection.
                        </p>
                        <div className="quote-options service-options">
                            {serviceList.map((item) => (
                                <div
                                    className="service-option-row"
                                    key={item.slug}
                                >
                                    <button
                                        type="button"
                                        className={
                                            data.services.includes(item.title)
                                                ? "selected"
                                                : ""
                                        }
                                        onClick={() => {
                                            const nextServices =
                                                data.services.includes(
                                                    item.title,
                                                )
                                                    ? data.services.filter(
                                                          (s) =>
                                                              s !== item.title,
                                                      )
                                                    : [
                                                          ...data.services,
                                                          item.title,
                                                      ];
                                            update({
                                                services: nextServices,
                                                serviceSelections: {
                                                    ...data.serviceSelections,
                                                    ...(nextServices.includes(
                                                        item.title,
                                                    ) &&
                                                    !data.serviceSelections[
                                                        item.title
                                                    ]
                                                        ? {
                                                              [item.title]: {
                                                                  subservices:
                                                                      [],
                                                                  discovery: "",
                                                                  goals: {},
                                                                  context: {},
                                                                  scope: {},
                                                              },
                                                          }
                                                        : {}),
                                                },
                                            });
                                            setErrors([]);
                                        }}
                                    >
                                        {item.icon && <item.icon />}
                                        <strong>{item.title}</strong>
                                        {data.services.includes(item.title) && (
                                            <Check />
                                        )}
                                    </button>
                                    <FloatingTooltip
                                        content={item.short}
                                        id={`svc-tip-${item.slug}`}
                                    >
                                        <Info size={13} />
                                    </FloatingTooltip>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* STEP 1: Direction / sub-services */}
                {step === 1 && (
                    <>
                        <p className="eyebrow">02 / YOUR DIRECTION</p>
                        <h2>
                            {data.services.length > 1
                                ? "Which services do you need help with?"
                                : `Which part of ${formatServiceList(data.services)} do you need?`}
                        </h2>
                        <p className="quote-helper">
                            Choose the capabilities that best describe the
                            project. Hover the{" "}
                            <Info
                                size={12}
                                style={{
                                    display: "inline",
                                    verticalAlign: "middle",
                                }}
                            />{" "}
                            icon for details. If you&apos;re not sure, select
                            that option and we&apos;ll guide you.
                        </p>
                        <div className="service-subservice-sections">
                            {data.services.map((service) => {
                                const serviceData =
                                    getServiceQuestions(service);
                                const selection = data.serviceSelections[
                                    service
                                ] ?? {
                                    subservices: [],
                                    discovery: "",
                                    goals: {},
                                };
                                if (!serviceData) return null;
                                return (
                                    <section
                                        className="service-subservice-section"
                                        key={service}
                                    >
                                        <div className="service-subservice-heading">
                                            <span className="service-subservice-kicker">
                                                Selected service
                                            </span>
                                            <h3>{service}</h3>
                                            <p>
                                                {service ===
                                                "Website Development"
                                                    ? "Choose the type of website or web solution you need."
                                                    : service ===
                                                        "Graphic Designing"
                                                      ? "Choose the type of visual and design work you need."
                                                      : service ===
                                                          "Social Media Management"
                                                        ? "Choose the social media activities you want us to handle."
                                                        : `Choose the capabilities you need from ${service}.`}
                                            </p>
                                        </div>
                                        <div className="quote-chip-grid subservice-chip-grid">
                                            {serviceData.subservices.map(
                                                (item) => {
                                                    const isNotSure =
                                                        item.includes(
                                                            "not sure",
                                                        );
                                                    return (
                                                        <div
                                                            className="chip-with-info"
                                                            key={item}
                                                        >
                                                            <button
                                                                type="button"
                                                                className={`${selection.subservices.includes(item) ? "selected" : ""}${isNotSure ? " chip-not-sure" : ""}`}
                                                                onClick={() =>
                                                                    toggleServiceSubservice(
                                                                        service,
                                                                        item,
                                                                    )
                                                                }
                                                            >
                                                                <span className="chip-label">
                                                                    {item}
                                                                </span>
                                                                {selection.subservices.includes(
                                                                    item,
                                                                ) && (
                                                                    <Check
                                                                        size={
                                                                            13
                                                                        }
                                                                    />
                                                                )}
                                                            </button>
                                                            {!isNotSure &&
                                                                subserviceDescriptions[
                                                                    item
                                                                ] && (
                                                                    <FloatingTooltip
                                                                        content={
                                                                            subserviceDescriptions[
                                                                                item
                                                                            ]
                                                                        }
                                                                        id={`sub-tip-${item.replace(/[^a-z0-9]/gi, "-").toLowerCase()}`}
                                                                    >
                                                                        <Info
                                                                            size={
                                                                                11
                                                                            }
                                                                        />
                                                                    </FloatingTooltip>
                                                                )}
                                                        </div>
                                                    );
                                                },
                                            )}
                                        </div>
                                        {selection.subservices.some((item) =>
                                            item.includes("not sure"),
                                        ) && (
                                            <Textarea
                                                value={selection.discovery}
                                                onChange={(e) =>
                                                    updateServiceSelections(
                                                        service,
                                                        {
                                                            discovery:
                                                                e.target.value,
                                                        },
                                                    )
                                                }
                                                rows={5}
                                                placeholder={`Tell us what you are trying to accomplish with ${service}...`}
                                            />
                                        )}
                                    </section>
                                );
                            })}
                        </div>
                    </>
                )}

                {/* STEP 2: Goals */}
                {step === 2 && (
                    <>
                        <p className="eyebrow">03 / GOALS</p>
                        <h2>What should each selected service achieve?</h2>
                        <p className="quote-helper">
                            Choose goals for the exact sub-services you
                            selected. Not sure? Select &ldquo;Not sure
                            yet&rdquo; and our team will advise.
                        </p>
                        <div className="service-subservice-sections">
                            {data.services.map((service) => {
                                const serviceData =
                                    getServiceQuestions(service);
                                return (
                                    <section
                                        className="service-subservice-section"
                                        key={service}
                                    >
                                        <div className="service-subservice-heading">
                                            <span className="service-subservice-kicker">
                                                {service}
                                            </span>
                                            <h3>Goals for {service}</h3>
                                        </div>
                                        {(
                                            data.serviceSelections[service]
                                                ?.subservices ?? []
                                        ).map((subservice) => {
                                            const goalData =
                                                subserviceGoals[subservice];
                                            const goals = (
                                                goalData?.goals ??
                                                serviceData?.goals ??
                                                questions.goals
                                            ).filter((g) => g !== NOT_SURE_YET);
                                            const selectedGoals =
                                                data.serviceSelections[service]
                                                    ?.goals?.[subservice] ?? [];
                                            const notSureSelected = hasNotSure(
                                                service,
                                                subservice,
                                                "goals",
                                            );
                                            return (
                                                <div
                                                    className="service-goal-group"
                                                    key={subservice}
                                                >
                                                    <h4>{subservice}</h4>
                                                    <p>
                                                        {goalData?.question ??
                                                            `What are you looking to achieve with ${subservice}?`}
                                                    </p>
                                                    <div className="quote-chip-grid">
                                                        {goals.map((goal) => (
                                                            <button
                                                                type="button"
                                                                className={
                                                                    selectedGoals.includes(
                                                                        goal,
                                                                    ) &&
                                                                    !notSureSelected
                                                                        ? "selected"
                                                                        : ""
                                                                }
                                                                onClick={() =>
                                                                    toggleServiceGoal(
                                                                        service,
                                                                        subservice,
                                                                        goal,
                                                                    )
                                                                }
                                                                key={goal}
                                                                disabled={
                                                                    notSureSelected
                                                                }
                                                            >
                                                                {goal}
                                                                {selectedGoals.includes(
                                                                    goal,
                                                                ) &&
                                                                    !notSureSelected && (
                                                                        <Check
                                                                            size={
                                                                                13
                                                                            }
                                                                        />
                                                                    )}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    <NotSureChip
                                                        selected={
                                                            notSureSelected
                                                        }
                                                        onClick={() =>
                                                            toggleServiceGoal(
                                                                service,
                                                                subservice,
                                                                NOT_SURE_YET,
                                                            )
                                                        }
                                                    />
                                                </div>
                                            );
                                        })}
                                    </section>
                                );
                            })}
                        </div>
                    </>
                )}

                {/* STEP 3: Context */}
                {step === 3 && (
                    <>
                        <p className="eyebrow">04 / CONTEXT</p>
                        <h2>
                            What context should we know for each selected area?
                        </h2>
                        <p className="quote-helper">
                            These options are tailored to the sub-services you
                            selected. Select &ldquo;Not sure yet&rdquo; if
                            you&apos;re unsure.
                        </p>
                        <div className="service-subservice-sections">
                            {data.services.map((service) => (
                                <section
                                    className="service-subservice-section"
                                    key={service}
                                >
                                    <div className="service-subservice-heading">
                                        <span className="service-subservice-kicker">
                                            {service}
                                        </span>
                                        <h3>What do you have today?</h3>
                                        <p>
                                            Tell us about your current setup,
                                            systems, assets, or stage of
                                            readiness.
                                        </p>
                                    </div>
                                    {(
                                        data.serviceSelections[service]
                                            ?.subservices ?? []
                                    ).map((subservice) => {
                                        const contextOpts = (
                                            detailOptions[subservice]
                                                ?.context ??
                                            getServiceQuestions(service)
                                                ?.context ??
                                            questions.context
                                        ).filter((c) => c !== NOT_SURE_YET);
                                        const selected =
                                            data.serviceSelections[service]
                                                ?.context?.[subservice] ?? [];
                                        const notSureSelected = hasNotSure(
                                            service,
                                            subservice,
                                            "context",
                                        );
                                        return (
                                            <div
                                                className="service-goal-group"
                                                key={subservice}
                                            >
                                                <h4>{subservice}</h4>
                                                <div className="quote-chip-grid">
                                                    {contextOpts.map((item) => (
                                                        <button
                                                            type="button"
                                                            className={
                                                                selected.includes(
                                                                    item,
                                                                ) &&
                                                                !notSureSelected
                                                                    ? "selected"
                                                                    : ""
                                                            }
                                                            onClick={() =>
                                                                toggleServiceDetail(
                                                                    "context",
                                                                    service,
                                                                    subservice,
                                                                    item,
                                                                )
                                                            }
                                                            key={item}
                                                            disabled={
                                                                notSureSelected
                                                            }
                                                        >
                                                            {item}
                                                            {selected.includes(
                                                                item,
                                                            ) &&
                                                                !notSureSelected && (
                                                                    <Check
                                                                        size={
                                                                            13
                                                                        }
                                                                    />
                                                                )}
                                                        </button>
                                                    ))}
                                                </div>
                                                <NotSureChip
                                                    selected={notSureSelected}
                                                    onClick={() =>
                                                        toggleServiceDetail(
                                                            "context",
                                                            service,
                                                            subservice,
                                                            NOT_SURE_YET,
                                                        )
                                                    }
                                                />
                                            </div>
                                        );
                                    })}
                                </section>
                            ))}
                        </div>
                    </>
                )}

                {/* STEP 4: Scope */}
                {step === 4 && (
                    <>
                        <p className="eyebrow">05 / PROJECT SCOPE</p>
                        <h2>What kind of work should we plan for?</h2>
                        <p className="quote-helper">
                            Choose the deliverables or support areas for each
                            selected sub-service. Not sure? Select &ldquo;Not
                            sure yet&rdquo;.
                        </p>
                        <div className="service-subservice-sections">
                            {data.services.map((service) => (
                                <section
                                    className="service-subservice-section"
                                    key={service}
                                >
                                    <div className="service-subservice-heading">
                                        <span className="service-subservice-kicker">
                                            {service}
                                        </span>
                                        <h3>What should we deliver?</h3>
                                        <p>
                                            Choose the work, outputs, or ongoing
                                            support you want included.
                                        </p>
                                    </div>
                                    {(
                                        data.serviceSelections[service]
                                            ?.subservices ?? []
                                    ).map((subservice) => {
                                        const scopeOpts = (
                                            detailOptions[subservice]?.scope ??
                                            getServiceQuestions(service)
                                                ?.scope ??
                                            questions.scope
                                        ).filter((s) => s !== NOT_SURE_YET);
                                        const selected =
                                            data.serviceSelections[service]
                                                ?.scope?.[subservice] ?? [];
                                        const notSureSelected = hasNotSure(
                                            service,
                                            subservice,
                                            "scope",
                                        );
                                        return (
                                            <div
                                                className="service-goal-group"
                                                key={subservice}
                                            >
                                                <h4>{subservice}</h4>
                                                <div className="quote-chip-grid">
                                                    {scopeOpts.map((item) => (
                                                        <button
                                                            type="button"
                                                            className={
                                                                selected.includes(
                                                                    item,
                                                                ) &&
                                                                !notSureSelected
                                                                    ? "selected"
                                                                    : ""
                                                            }
                                                            onClick={() =>
                                                                toggleServiceDetail(
                                                                    "scope",
                                                                    service,
                                                                    subservice,
                                                                    item,
                                                                )
                                                            }
                                                            key={item}
                                                            disabled={
                                                                notSureSelected
                                                            }
                                                        >
                                                            {item}
                                                            {selected.includes(
                                                                item,
                                                            ) &&
                                                                !notSureSelected && (
                                                                    <Check
                                                                        size={
                                                                            13
                                                                        }
                                                                    />
                                                                )}
                                                        </button>
                                                    ))}
                                                </div>
                                                <NotSureChip
                                                    selected={notSureSelected}
                                                    onClick={() =>
                                                        toggleServiceDetail(
                                                            "scope",
                                                            service,
                                                            subservice,
                                                            NOT_SURE_YET,
                                                        )
                                                    }
                                                />
                                            </div>
                                        );
                                    })}
                                </section>
                            ))}
                        </div>
                        <Textarea
                            value={data.notes}
                            onChange={(e) => update({ notes: e.target.value })}
                            rows={7}
                            placeholder="Tell us about the problem, audience, existing system, and what success looks like... (optional)"
                        />
                        <div className="quote-upload">
                            <Upload />
                            <label>
                                Reference files{" "}
                                <small>
                                    Optional · add screenshots, briefs, or brand
                                    assets
                                </small>
                                <input
                                    type="file"
                                    multiple
                                    onChange={(e) =>
                                        update({
                                            files: Array.from(
                                                e.target.files ?? [],
                                            ).map((f) => f.name),
                                        })
                                    }
                                />
                            </label>
                        </div>
                    </>
                )}

                {/* STEP 5: Timeline */}
                {step === 5 && (
                    <>
                        <p className="eyebrow">06 / PLANNING</p>
                        <h2>When would you like to get started?</h2>
                        <div className="quote-field-grid">
                            <label>
                                Preferred timeline
                                <PremiumSelect
                                    value={data.timeline}
                                    onChange={(e) =>
                                        update({ timeline: e.target.value })
                                    }
                                >
                                    <option value="">Choose an option</option>
                                    {[
                                        "ASAP",
                                        "Within 1 month",
                                        "1–3 months",
                                        "3–6 months",
                                        "Flexible",
                                        "Just researching for now",
                                    ].map((item) => (
                                        <option key={item}>{item}</option>
                                    ))}
                                </PremiumSelect>
                            </label>
                            <label>
                                Budget direction{" "}
                                <small>Optional · for planning context</small>
                                <PremiumSelect
                                    value={data.budget}
                                    onChange={(e) =>
                                        update({ budget: e.target.value })
                                    }
                                >
                                    <option value="">Choose an option</option>
                                    {[
                                        "Not sure yet",
                                        "Under a certain range",
                                        "Mid-range",
                                        "Higher investment",
                                        "Prefer to discuss",
                                    ].map((item) => (
                                        <option key={item}>{item}</option>
                                    ))}
                                </PremiumSelect>
                            </label>
                        </div>
                    </>
                )}

                {/* STEP 6: Contact details */}
                {step === 6 && (
                    <>
                        <p className="eyebrow">07 / YOUR DETAILS</p>
                        <h2>Who should we speak with about this project?</h2>
                        <div className="quote-field-grid">
                            <label>
                                Full name *
                                <Input
                                    value={data.name}
                                    onChange={(e) =>
                                        update({ name: e.target.value })
                                    }
                                    placeholder="Your name"
                                />
                            </label>
                            <label>
                                Company / business
                                <Input
                                    value={data.company}
                                    onChange={(e) =>
                                        update({ company: e.target.value })
                                    }
                                    placeholder="Your company"
                                />
                            </label>
                            <label>
                                Email address *
                                <Input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        update({ email: e.target.value })
                                    }
                                    placeholder="name@company.com"
                                />
                            </label>
                            <label className="phone-field">
                                <span>
                                    Phone / WhatsApp <small>(optional)</small>
                                </span>
                                <Input
                                    type="tel"
                                    inputMode="tel"
                                    value={data.phone}
                                    onChange={(e) =>
                                        update({
                                            phone: formatInternationalPhone(
                                                e.target.value,
                                            ),
                                        })
                                    }
                                    placeholder="+92 300 1234567"
                                />
                            </label>
                            <label>
                                Country <small>(optional)</small>
                                <Input
                                    value={data.country}
                                    onChange={(e) =>
                                        update({ country: e.target.value })
                                    }
                                    placeholder="Country"
                                />
                            </label>
                        </div>
                        <label>
                            Preferred contact method
                            <PremiumSelect
                                value={data.contactMethod}
                                onChange={(e) =>
                                    update({ contactMethod: e.target.value })
                                }
                            >
                                <option>Email</option>
                                <option>WhatsApp</option>
                                <option>Phone call</option>
                            </PremiumSelect>
                        </label>
                    </>
                )}

                {/* STEP 7: Review */}
                {step === 7 && (
                    <>
                        <p className="eyebrow">08 / REVIEW</p>
                        <h2>Ready to start the conversation?</h2>
                        <p className="quote-helper">
                            Review your project brief. There&apos;s no pricing
                            calculator here — we&apos;ll use this context to
                            prepare a thoughtful response.
                        </p>
                        <div className="quote-review">
                            <div className="full">
                                <span>
                                    Services, selected areas, goals, context,
                                    and scope
                                </span>
                                <strong>
                                    {data.services
                                        .map(
                                            (service) =>
                                                `${service} — ${(
                                                    data.serviceSelections[
                                                        service
                                                    ]?.subservices ?? []
                                                )
                                                    .map((subservice) => {
                                                        const goals =
                                                            data
                                                                .serviceSelections[
                                                                service
                                                            ]?.goals?.[
                                                                subservice
                                                            ] ?? [];
                                                        const context =
                                                            data
                                                                .serviceSelections[
                                                                service
                                                            ]?.context?.[
                                                                subservice
                                                            ] ?? [];
                                                        const scope =
                                                            data
                                                                .serviceSelections[
                                                                service
                                                            ]?.scope?.[
                                                                subservice
                                                            ] ?? [];
                                                        const goalStr =
                                                            goals.includes(
                                                                NOT_SURE_YET,
                                                            )
                                                                ? "Not determined yet — team to advise"
                                                                : goals.join(
                                                                      ", ",
                                                                  ) || "none";
                                                        const contextStr =
                                                            context.includes(
                                                                NOT_SURE_YET,
                                                            )
                                                                ? "Not determined yet — team to advise"
                                                                : context.join(
                                                                      ", ",
                                                                  ) || "none";
                                                        const scopeStr =
                                                            scope.includes(
                                                                NOT_SURE_YET,
                                                            )
                                                                ? "Not determined yet — team to advise"
                                                                : scope.join(
                                                                      ", ",
                                                                  ) || "none";
                                                        return `${subservice}: goals ${goalStr}; context ${contextStr}; scope ${scopeStr}`;
                                                    })
                                                    .join(" · ")}`,
                                        )
                                        .join(" | ")}
                                </strong>
                            </div>
                            <div>
                                <span>Timeline</span>
                                <strong>{data.timeline || "Flexible"}</strong>
                            </div>
                            <div>
                                <span>Contact</span>
                                <strong>
                                    {data.name} · {data.email}
                                </strong>
                            </div>
                            {data.notes && (
                                <div className="full">
                                    <span>Project brief</span>
                                    <strong>{data.notes}</strong>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {errors.length > 0 && (
                <div className="quote-errors" role="alert" aria-live="polite">
                    {errors.map((e) => (
                        <p key={e}>{e}</p>
                    ))}
                </div>
            )}
            <div className="quote-actions">
                {step > 0 && (
                    <button
                        type="button"
                        className="quote-back"
                        onClick={() => {
                            setErrors([]);
                            setStep((v) => v - 1);
                        }}
                    >
                        <ArrowLeft /> Back
                    </button>
                )}
                <button type="button" className="quote-next" onClick={next}>
                    {step === steps.length - 1 ? "Request a Quote" : "Continue"}
                    <ArrowRight />
                </button>
            </div>
        </div>
    );
}

/* ─── Page ────────────────────────────────────────────── */
const contactContent = {
    eyebrow: "Start Your Project",
    title: "Let\u2019s build something together.",
    copy: "Tell us where your business is now, what needs to change, and what a successful outcome looks like.",
    successTitle: "Message received.",
    successCopy:
        "Thank you for reaching out. The Ceasiun team will review your enquiry and respond shortly.",
    faqEyebrow: "Before We Begin",
    faqTitle: "Common questions answered.",
};

const WA_HELP_MESSAGE =
    "Hi Ceasiun, I'm interested in your services, but I'm not sure which solution would be right for my business. I'd like some guidance.";

function StartProjectPageInner() {
    const searchParams = useSearchParams();
    const search = { service: searchParams.get("service") ?? "" };
    const [submitted, setSubmitted] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [gatewayChoice, setGatewayChoice] = useState<
        "none" | "know" | "help"
    >("none");
    const submissionKey = useRef<string | null>(null);

    async function handleSubmit(payload: QuoteData) {
        setErrorMessage("");
        try {
            submissionKey.current ??= crypto.randomUUID();
            const response = await fetch("/api/inquiries", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...payload,
                    submissionKey: submissionKey.current,
                }),
            });
            const result = await response.json().catch(() => null);
            if (!response.ok)
                throw new Error(
                    result?.error || "Your inquiry could not be saved.",
                );
            submissionKey.current = null;
            setSubmitted(true);
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to save your project brief right now. Please reach out directly.",
            );
        }
    }

    // If a service is pre-selected via URL param, skip gateway
    const hasPreselected = !!search.service;

    function handleKnow() {
        setGatewayChoice("know");
    }
    function handleHelp() {
        setGatewayChoice("help");
        const url = whatsappHref(siteSettings.whatsapp, WA_HELP_MESSAGE);
        window.open(url, "_blank", "noreferrer");
    }

    const showGateway = !hasPreselected && gatewayChoice === "none";
    const showForm = hasPreselected || gatewayChoice === "know";

    return (
        <Layout>
            <PageIntro
                eyebrow={contactContent.eyebrow}
                title={contactContent.title}
                copy={contactContent.copy}
            />

            <section className="section shell contact-grid">
                {submitted ? (
                    <div className="form-success">
                        <CheckCircle2 />
                        <h2>{contactContent.successTitle}</h2>
                        <p>{contactContent.successCopy}</p>
                    </div>
                ) : showGateway ? (
                    <Gateway onKnow={handleKnow} onHelp={handleHelp} />
                ) : showForm ? (
                    <>
                        <QuoteIntake
                            serviceList={services}
                            initialService={search.service}
                            onSubmit={handleSubmit}
                        />
                        {errorMessage && (
                            <p className="quote-errors" role="alert">
                                {errorMessage}
                            </p>
                        )}
                    </>
                ) : null}


            </section>

            <section className="section shell faq">
                <SectionHead
                    eyebrow={contactContent.faqEyebrow}
                    title={contactContent.faqTitle}
                />
                {faq.map(([question, answer]) => (
                    <details key={question}>
                        <summary>
                            {question}
                            <span>+</span>
                        </summary>
                        <p>{answer}</p>
                    </details>
                ))}
            </section>
        </Layout>
    );
}

export default function StartProjectPage() {
    return (
        <Suspense>
            <StartProjectPageInner />
        </Suspense>
    );
}
