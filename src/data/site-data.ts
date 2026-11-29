import {
    Bot,
    Braces,
    Brush,
    ChartNoAxesCombined,
    CloudCog,
    Globe,
    Lightbulb,
    Lock,
    Palette,
    Plug,
    Search,
    Share2,
    ShieldCheck,
    ShoppingBag,
    Smartphone,
    Sparkles,
    Workflow,
    Wrench,
    Zap,
} from "lucide-react";

export const services = [
    {
        slug: "web-development",
        title: "Website Development",
        short: "High-performance websites, commerce platforms, SaaS and custom digital products.",
        icon: Braces,
        description:
            "Ceasiun delivers end-to-end web engineering—from high-converting WordPress & Shopify solutions to custom full-stack MERN & SaaS web applications built for speed, SEO, and scale.",
        items: [
            "Landing Pages & Portfolios",
            "E-commerce Development",
            "MERN Stack Applications",
            "Custom Corporate Websites",
            "SaaS Product Development",
        ],
        highlights: [
            "Sub-second load speeds & Core Web Vitals optimization",
            "Mobile-first responsive UX across all devices",
            "Clean, scalable code architecture & modular components",
            "Built-in search engine optimization and security hardening",
        ],
        deliverables: [
            "Fully customized codebase & database setup",
            "Admin dashboard with content management capability",
            "Payment gateway & API integrations",
            "Post-launch QA testing and launch deployment",
        ],
    },
    {
        slug: "app-development",
        title: "App Development",
        short: "Cross-platform mobile apps for iOS and Android, built with React Native.",
        icon: Smartphone,
        description:
            "Ceasiun builds high-performance cross-platform mobile applications using React Native — delivering native-quality iOS and Android experiences from a single codebase, faster time-to-market, and long-term maintainability.",
        items: [
            "iOS App Development",
            "Android Development",
            "Cross-Platform Mobile Apps",
            "App UI/UX Design",
            "App Store & Play Store Deployment",
        ],
        highlights: [
            "Single React Native codebase for iOS and Android",
            "Native-quality performance and platform-specific UI",
            "Full-stack integration with APIs, databases, and cloud services",
            "App Store and Google Play deployment support",
        ],
        deliverables: [
            "Production-ready mobile application (iOS & Android)",
            "Source code and project repository",
            "App Store / Google Play submission assets",
            "Post-launch QA and performance review",
        ],
    },
    {
        slug: "marketing",
        title: "Digital Marketing",
        short: "Search, content and paid growth systems built around measurable business goals.",
        icon: ChartNoAxesCombined,
        description:
            "Data-driven marketing strategies that generate qualified leads, boost conversion rates, and build repeatable revenue streams across Google, Meta, and search platforms.",
        items: [
            "SEO (Search Engine Optimization)",
            "Social Media Marketing",
            "Content Writing & Strategy",
            "Google Ads (PPC & Search)",
            "Meta Ads (Facebook & Instagram)",
        ],
        highlights: [
            "ROI-focused campaign structures and ad copy",
            "Comprehensive keyword research & competitor analysis",
            "Custom analytics & weekly performance dashboards",
            "A/B testing for landing page conversion optimization",
        ],
        deliverables: [
            "Complete ad account setup & audience targeting",
            "Monthly performance reporting and strategy calls",
            "SEO technical audits and backlink acquisition strategy",
            "High-converting ad creative copy and assets",
        ],
    },
    {
        slug: "design",
        title: "Graphic Designing",
        short: "Purposeful visual communication across product, UI, logo, and digital brand touchpoints.",
        icon: Palette,
        description:
            "Elevated visual graphics that capture attention and communicate your brand's authority across UI design, marketing collateral, social posts, and digital assets.",
        items: [
            "UI / UX Design for Web & Mobile",
            "Logo & Brand Icon Design",
            "Digital Marketing Collateral",
            "Social Media Graphics & Banners",
            "Presentation Decks & Pitch Kits",
        ],
        highlights: [
            "Modern aesthetic grounded in UX research",
            "Pixel-perfect visual assets exported for web & print",
            "Figma design tokens & UI design systems",
            "Fast turnarounds with iterative feedback cycles",
        ],
        deliverables: [
            "High-resolution PNG, SVG, PDF, and source files",
            "Figma workspace links with complete design specs",
            "Responsive UI component libraries",
            "Versatile logo variations for light/dark themes",
        ],
    },
    {
        slug: "social",
        title: "Social Media Management",
        short: "Always-on brand operations, content publishing, outreach and 24/7 support.",
        icon: Sparkles,
        description:
            "Complete social channel management to build an active, engaged community. We handle content creation, posting schedules, inbox responses, and strategic outreach on your behalf.",
        items: [
            "Social Media Account Setup & Optimization",
            "Multi-Platform Brand Management",
            "Posts, Reels & Stories Visual Creation",
            "Customer Inbox & Comment Moderation",
            "B2B & B2C Client Outreach",
            "24/7 Brand Monitoring & Support",
        ],
        highlights: [
            "Consistent visual identity across all social channels",
            "Proactive engagement to convert followers into clients",
            "Structured content calendars planned weeks in advance",
            "Dedicated account managers for rapid turnarounds",
        ],
        deliverables: [
            "Monthly content calendars with copy and visuals",
            "Community engagement & DM response workflows",
            "Outreach campaigns targeting ideal client profiles",
            "Growth metrics and audience demographic reports",
        ],
    },
    {
        slug: "branding",
        title: "Brand Identity",
        short: "Strategy and visual identity systems that make businesses recognizable and coherent.",
        icon: Brush,
        description:
            "Strategic visual branding that elevates market positioning. We establish comprehensive brand guides, messaging frameworks, and visual assets that make your business unforgettable.",
        items: [
            "Brand Guide & Brand Book",
            "Brand Strategy & Positioning",
            "Product & Package Branding",
            "Social Media Brand Systems",
            "Typography & Color Palette",
            "Brand Consultancy & Audits",
        ],
        highlights: [
            "Distinctive market positioning against competitors",
            "Cohesive design tokens used across all touchpoints",
            "Clear brand voice and messaging guidelines",
            "Future-proof assets ready for scale",
        ],
        deliverables: [
            "Comprehensive Brand Guidelines (PDF & digital format)",
            "Typography hierarchy and curated color palettes",
            "Logo usage rules and iconography set",
            "Brand story & elevator pitch framework",
        ],
    },
    {
        slug: "automation",
        title: "AI & Automation",
        short: "Strategy, custom agents, automation, integrations and private LLM deployment for businesses.",
        icon: Bot,
        description:
            "Ceasiun delivers practical AI solutions — from strategy consulting and workflow automation to custom AI agents, integrations, RAG systems, and private LLM deployment.",
        items: [
            "AI Strategy Consulting",
            "AI Automation",
            "Custom AI Agents",
            "AI Integration Services",
            "RAG & AI-Powered Search",
            "Local & Private LLM Deployment",
        ],
        highlights: [
            "Practical AI adoption grounded in your operations and goals",
            "Custom agents and automation that reduce manual work",
            "AI integrations that work within your existing systems",
            "Private LLM deployment for data-sensitive environments",
        ],
        deliverables: [
            "AI strategy roadmap or custom agent deployment",
            "Workflow automation and tool integrations",
            "RAG pipeline or private LLM infrastructure setup",
            "Documentation, training, and operations handoff",
        ],
    },
    {
        slug: "security",
        title: "Cyber Security",
        short: "Defensive services that protect websites, data assets, and operational continuity.",
        icon: ShieldCheck,
        description:
            "Rigorous website penetration testing, vulnerability assessments, and active defense mechanisms to safeguard your digital assets against threats, data leaks, and downtime.",
        items: [
            "Website Penetration Testing",
            "DDoS Mitigation & Management",
            "SSL / TLS Infrastructure Setup",
            "Security Vulnerability Audits",
            "Malware Removal & Cleanups",
            "Web Application Firewall (WAF) Setup",
        ],
        highlights: [
            "Comprehensive threat modeling and penetration reports",
            "Proactive patch management and exploit prevention",
            "Hardened server & database access controls",
            "Compliance checks for data privacy and storage",
        ],
        deliverables: [
            "Detailed penetration test report with vulnerability ratings",
            "Remediation roadmap & security patches applied",
            "WAF & Cloudflare security configuration",
            "24/7 security monitoring setup",
        ],
    },
    {
        slug: "management",
        title: "Website Management",
        short: "Reliable upkeep, security, and optimization that keeps websites fast, current and available.",
        icon: Wrench,
        description:
            "Hassle-free, ongoing maintenance for your website. We handle updates, speed optimizations, uptime monitoring, backups, content edits, and technical troubleshooting.",
        items: [
            "Continuous Website Upkeep & Plugin Updates",
            "Performance & Speed Optimization",
            "24/7 Uptime & Server Health Monitoring",
            "Regular Content & Asset Updates",
            "Bug Fixes & Technical Troubleshooting",
            "Automated Cloud Backups & Recovery",
        ],
        highlights: [
            "99.9% guaranteed uptime support",
            "Daily/Weekly automated cloud backups",
            "Priority response times for bug fixes",
            "Monthly speed & health diagnostic reports",
        ],
        deliverables: [
            "Dedicated developer support hours each month",
            "Staging environment for safe update testing",
            "Performance report showing loading metrics",
            "Emergency recovery guarantee in case of server crashes",
        ],
    },
    {
        slug: "managed",
        title: "Managed Services",
        short: "Senior technical capability and engineering operations without the overhead of full-time hiring.",
        icon: CloudCog,
        description:
            "Scale your engineering, QA, and cloud infrastructure operations with Ceasiun's dedicated technical team. Get senior-level expertise on a flexible monthly contract basis.",
        items: [
            "DevOps Managed Services",
            "Marketing Managed Services",
            "System Administration Managed Services",
            "Network Administration Managed Services",
            "Managed QA & Automated Testing",
            "Technical Advisory & Architecture",
        ],
        highlights: [
            "Flexible scaling without long-term recruitment risk",
            "Senior DevOps & QA engineers integrated with your team",
            "Transparent sprint management and daily standups",
            "Cost efficiency compared to full-time in-house hiring",
        ],
        deliverables: [
            "Dedicated team members with clear SLA commitments",
            "CI/CD pipeline architecture & deployment management",
            "Automated test suites & quality gate setup",
            "Weekly executive reporting on technical health",
        ],
    },
];

export type Service = (typeof services)[number];

export const processSteps = [
    "Discussion",
    "Discovery",
    "Planning",
    "Contract",
    "Execute",
    "Review",
    "Delivery",
    "Support",
];

export const faq = [
    [
        "What kind of businesses do you work with?",
        "Ceasiun supports startups and growing businesses that need a dependable digital partner—for initial launches or ongoing technical operations.",
    ],
    [
        "How do engagements begin?",
        "Every engagement starts with discovery. We define the objective, scope out the solution, propose a clear timeline, and agree on contract terms before starting.",
    ],
    [
        "How are payments structured?",
        "Projects require a 30% advance, followed by milestone-based payments. We accept local Pakistan payment methods (Easypaisa, JazzCash, Credit Card, Bank Transfer) and international methods (Payoneer, Mastercard, Visa).",
    ],
    [
        "Can Ceasiun support us after launch?",
        "Yes. We offer post-launch support, website management, performance monitoring, continuous improvement, and monthly managed services contracts.",
    ],
];

export const nav = [
    ["Home", "/"],
    ["Services", "/services"],
    ["Work", "/work"],
    ["Products", "/products"],
    ["About", "/about"],
    ["Blog", "/blog"],
    ["Contact", "/contact"],
] as const;

export const servicesNav = [
    {
        section: "Development",
        items: [
            {
                label: "Website Development",
                href: "/services/web-development",
                desc: "Custom sites, WordPress & Shopify",
                icon: Globe,
            },
            {
                label: "App Development",
                href: "/services/app-development",
                desc: "iOS & Android with React Native",
                icon: Smartphone,
            },
            {
                label: "E-commerce Development",
                href: "/services/web-development/shopify-ecommerce-development",
                desc: "Online stores & commerce platforms",
                icon: ShoppingBag,
            },
        ],
    },
    {
        section: "Marketing & Growth",
        items: [
            {
                label: "Digital Marketing",
                href: "/services/marketing",
                desc: "SEO, PPC & content strategy",
                icon: ChartNoAxesCombined,
            },
            {
                label: "Social Media Management",
                href: "/services/social",
                desc: "Account management & campaigns",
                icon: Share2,
            },
            {
                label: "Brand Identity",
                href: "/services/branding",
                desc: "Visual identity & brand strategy",
                icon: Brush,
            },
        ],
    },
    {
        section: "Technology",
        items: [
            {
                label: "AI & Automation",
                href: "/services/automation",
                desc: "Strategy, agents & AI workflows",
                icon: Bot,
                subItems: [
                    {
                        label: "AI Strategy Consulting",
                        href: "/services/automation/ai-strategy-consulting",
                        icon: Lightbulb,
                    },
                    {
                        label: "AI Automation",
                        href: "/services/automation/ai-automation",
                        icon: Workflow,
                    },
                    {
                        label: "Custom AI Agents",
                        href: "/services/automation/custom-ai-agents",
                        icon: Zap,
                    },
                    {
                        label: "AI Integration Services",
                        href: "/services/automation/ai-integration-services",
                        icon: Plug,
                    },
                    {
                        label: "RAG & AI-Powered Search",
                        href: "/services/automation/rag-and-ai-powered-search",
                        icon: Search,
                    },
                    {
                        label: "Local & Private LLM Deployment",
                        href: "/services/automation/local-and-private-llm-deployment",
                        icon: Lock,
                    },
                ],
            },
            {
                label: "Graphic Design",
                href: "/services/design",
                desc: "UI/UX & marketing collateral",
                icon: Palette,
            },
        ],
    },
    {
        section: "Operations",
        items: [
            {
                label: "Website Management",
                href: "/services/management",
                desc: "Maintenance & optimization",
                icon: Wrench,
            },
            {
                label: "Managed Services",
                href: "/services/managed",
                desc: "DevOps, QA & infrastructure",
                icon: CloudCog,
            },
            {
                label: "Cyber Security",
                href: "/services/security",
                desc: "Penetration testing & protection",
                icon: ShieldCheck,
            },
        ],
    },
];

export const companyNav = [
    { label: "About Us", href: "/about", desc: "Our story and approach" },
    {
        label: "Our Team",
        href: "/team",
        desc: "The specialists behind the work",
    },
    { label: "Our Process", href: "/process", desc: "How we plan and deliver" },
    { label: "Careers", href: "/careers", desc: "Join the Ceasiun team" },
];

export const samples = [
    {
        slug: "commerce-replatform",
        title: "Commerce Replatforming Architecture",
        category: "Engineering",
        summary:
            "An e-commerce replatform from WooCommerce to a custom MERN-stack solution, with a rebuilt checkout and integrated Stripe and JazzCash payment gateways.",
        image: "commerce",
    },
    {
        slug: "automation-operations",
        title: "Operations & CRM AI Automation",
        category: "AI & Automation",
        summary:
            "An AI automation pipeline connecting fragmented operational tools — CRM, email, WhatsApp, and spreadsheets — that cut manual effort by 18 hours per week.",
        image: "automation",
    },
    {
        slug: "brand-system",
        title: "Digital Brand Identity System",
        category: "Branding",
        summary:
            "A complete digital brand identity system — logo suite, typography, color palette, and usage guidelines — deployed across web, social, and pitch materials.",
        image: "brand",
    },
];

export const siteSettings = {
    siteName: "Ceasiun",
    tagline: "Your Digital Growth Partner",
    phone: "0314 0262087",
    whatsapp: "+923140262087",
    email: "contact@ceasiun.com",
    announcementBanner:
        "Launch Sprints Available for Q4 - Reserve Your Slot Now!",
    bannerActive: true,
    linkedin: "https://linkedin.com/in/ceasiun",
    instagram: "https://instagram.com/ceasiun",
    facebook: "https://facebook.com/ceasiun",
    x: "https://x.com/ceasiun",
    youtube: "https://youtube.com/@ceasiun",
    tiktok: "https://tiktok.com/@ceasiun",
    discord: "https://discord.com/invite/AkBQH7EQM4",
    headerCta: "Start a project",
    footerBlurb: "Ceasiun, your digital growth partner.",
    footerTagline:
        "Website Development · App Development · Digital Marketing · Social Media Management · Brand Identity · AI & Automation · Cyber Security · Graphic Design · Website Management · Managed Services",
};

export const ctaContent = {
    eyebrow: "Your Next Move",
    title: "Build what growth needs next.",
    button: "Talk to Ceasiun",
};
