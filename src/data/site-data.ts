import {
    Bot,
    Braces,
    Brush,
    ChartNoAxesCombined,
    Cloud,
    CloudCog,
    Globe,
    Lightbulb,
    Lock,
    Network,
    Palette,
    Plug,
    Search,
    Share2,
    ShieldAlert,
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
        short: "Build a website that communicates your business clearly, works reliably for every visitor, and supports your digital growth.",
        icon: Braces,
        description:
            "Your website is often the first place a potential client forms an impression of your business. We build custom websites — from landing pages and corporate sites to complex web applications and e-commerce platforms — that present your business clearly, perform reliably, and support your commercial goals. Whether you need WordPress, Shopify, or a fully custom MERN-stack application, the solution is designed around what your business actually requires.",
        items: [
            "Landing Pages & Portfolios",
            "E-commerce Development",
            "MERN Stack Applications",
            "Custom Corporate Websites",
            "SaaS Product Development",
        ],
        highlights: [
            "Clear, structured presentation of your services, products, and business story",
            "Mobile-first design that works on every device your customers use",
            "Fast load speeds and Core Web Vitals optimization for better search visibility",
            "Scalable architecture that grows with your business requirements",
        ],
        deliverables: [
            "Fully customized codebase and database setup",
            "Admin dashboard with content management capability",
            "Payment gateway and API integrations where required",
            "Post-launch QA testing and deployment support",
        ],
    },
    {
        slug: "app-development",
        title: "App Development",
        short: "Give your customers or team mobile access to your services — with native-quality iOS and Android apps that work from a single codebase.",
        icon: Smartphone,
        description:
            "If your customers need to interact with your business on their phones — booking appointments, tracking orders, accessing services, or managing accounts — a mobile application delivers a faster and more capable experience than a mobile website alone. We build iOS and Android applications using React Native, keeping development cost manageable without compromising on performance or platform-specific quality.",
        items: [
            "iOS App Development",
            "Android Development",
            "Cross-Platform Mobile Apps",
            "App UI/UX Design",
            "App Store & Play Store Deployment",
        ],
        highlights: [
            "Single React Native codebase for iOS and Android — reduced build time and ongoing maintenance cost",
            "Native-quality performance with platform-appropriate interactions and navigation",
            "Full backend integration — connect to your existing systems, APIs, and data",
            "App Store and Google Play submission handled end-to-end",
        ],
        deliverables: [
            "Production-ready mobile application for iOS and Android",
            "Source code and project repository",
            "App Store / Google Play submission assets",
            "Post-launch QA and performance review",
        ],
    },
    {
        slug: "marketing",
        title: "Digital Marketing",
        short: "Reach the customers who are looking for what you offer — through search advertising, SEO, and campaigns built around measurable results.",
        icon: ChartNoAxesCombined,
        description:
            "Getting more of the right customers requires being visible where they look. We plan and execute digital marketing strategies across Google, Meta, and search platforms — combining paid advertising for immediate reach with SEO for sustainable long-term growth. Every campaign is built around specific business objectives and reviewed regularly against performance data to improve what is working and address what is not.",
        items: [
            "SEO (Search Engine Optimization)",
            "Social Media Marketing",
            "Content Writing & Strategy",
            "Google Ads (PPC & Search)",
            "Meta Ads (Facebook & Instagram)",
        ],
        highlights: [
            "Search advertising that connects your business with people actively looking for your services",
            "Data-led campaign management with regular performance review and optimization",
            "SEO strategy that builds lasting organic visibility alongside paid activity",
            "Transparent reporting on campaign performance, changes, and next steps",
        ],
        deliverables: [
            "Complete ad account setup and audience targeting",
            "Monthly performance reporting and strategy review",
            "SEO technical audits and content strategy",
            "Ad creative copy and campaign assets",
        ],
    },
    {
        slug: "design",
        title: "Graphic Designing",
        short: "Communicate your business visually — with design that is consistent, professional, and built to work across every context your brand appears in.",
        icon: Palette,
        description:
            "Professional graphic design helps your business communicate more effectively — from the first impression your website makes to the marketing materials your team uses. We design UI/UX for digital products, marketing collateral, social media visuals, and presentation materials that reflect your brand consistently and work across every context — web, print, social, and pitch.",
        items: [
            "UI / UX Design for Web & Mobile",
            "Logo & Brand Icon Design",
            "Digital Marketing Collateral",
            "Social Media Graphics & Banners",
            "Presentation Decks & Pitch Kits",
        ],
        highlights: [
            "Consistent visual identity that presents your business professionally across all touchpoints",
            "Design grounded in how your audience engages — not just what looks good in isolation",
            "Adaptable assets that work across web, social media, print, and presentations",
            "Structured feedback process that keeps revisions efficient and turnarounds fast",
        ],
        deliverables: [
            "High-resolution PNG, SVG, PDF, and source files",
            "Figma workspace with complete design specifications",
            "Responsive UI component libraries where applicable",
            "Logo variations for light and dark backgrounds",
        ],
    },
    {
        slug: "social",
        title: "Social Media Management",
        short: "Keep your brand consistently visible and professional on social media — without taking your time away from running the business.",
        icon: Sparkles,
        description:
            "Maintaining a professional, active social media presence takes more time and planning than most businesses have available internally. We handle content planning, visual production, publishing, and community engagement across your relevant platforms — keeping your brand visible, communicating professionally, and building your audience over time. You stay focused on your business while your digital presence remains active and consistent.",
        items: [
            "Social Media Account Setup & Optimization",
            "Multi-Platform Brand Management",
            "Posts, Reels & Stories Visual Creation",
            "Customer Inbox & Comment Moderation",
            "B2B & B2C Client Outreach",
            "24/7 Brand Monitoring & Support",
        ],
        highlights: [
            "Consistent posting schedule with strategically planned content — no gaps or last-minute scrambles",
            "Professional visual content that reflects your brand accurately across every platform",
            "Community engagement and inbox management handled on your behalf",
            "Regular performance reporting on reach, engagement, and audience growth",
        ],
        deliverables: [
            "Monthly content calendars with copy and visuals",
            "Community engagement and DM response workflows",
            "Outreach campaigns targeting relevant audience profiles",
            "Growth and engagement reports with audience insights",
        ],
    },
    {
        slug: "branding",
        title: "Brand Identity",
        short: "Develop a visual identity that makes your business recognizable, consistent, and credible — across every platform and material.",
        icon: Brush,
        description:
            "A strong brand identity is the foundation of everything your business communicates visually. Without it, marketing materials look inconsistent, your digital presence feels informal, and customers find it harder to remember or recommend you. We develop complete brand identities — logo systems, colour palettes, typography, and usage guidelines — that give your business a coherent, professional visual language and a foundation for all future marketing and design work.",
        items: [
            "Brand Guide & Brand Book",
            "Brand Strategy & Positioning",
            "Product & Package Branding",
            "Social Media Brand Systems",
            "Typography & Color Palette",
            "Brand Consultancy & Audits",
        ],
        highlights: [
            "Visual identity built to work consistently across digital, print, and marketing materials",
            "Clear brand guidelines that make every future design decision faster and more consistent",
            "Distinctive positioning that separates your brand in a competitive market",
            "Assets designed for long-term use — not trends that date within a year",
        ],
        deliverables: [
            "Comprehensive Brand Guidelines in PDF and digital format",
            "Typography hierarchy and curated colour palette",
            "Logo usage rules and iconography set",
            "Brand story and positioning framework",
        ],
    },
    {
        slug: "automation",
        title: "AI & Automation",
        short: "Reduce repetitive manual work and connect your business systems — through practical AI and automation built around how you actually operate.",
        icon: Bot,
        description:
            "AI and automation deliver the most value when they address real operational friction — repetitive data entry, disconnected systems that require manual synchronization, and processes that consume staff time without adding meaningful value. We help businesses identify where automation creates genuine efficiency gains, then build and implement the right solution — from workflow automation and system integrations to custom AI agents, RAG systems, and private LLM deployment for data-sensitive environments.",
        items: [
            "AI Strategy Consulting",
            "AI Automation",
            "Custom AI Agents",
            "AI Integration Services",
            "RAG & AI-Powered Search",
            "Local & Private LLM Deployment",
        ],
        highlights: [
            "Automation designed around your actual operational workflows — not generic off-the-shelf templates",
            "System integrations that eliminate manual data transfer between disconnected tools",
            "Custom AI agents built for your specific business processes and internal data",
            "Practical AI adoption that does not require technical expertise from your team to operate",
        ],
        deliverables: [
            "AI strategy roadmap or custom agent deployment",
            "Workflow automation and system integrations",
            "RAG pipeline or private LLM infrastructure where applicable",
            "Documentation, training, and operational handoff",
        ],
    },
    {
        slug: "security",
        title: "Cyber Security",
        short: "Identify and address vulnerabilities in your digital systems before they create problems for your business or your customers.",
        icon: ShieldCheck,
        description:
            "Every business that operates online carries some level of digital risk — from customer data exposure and website attacks to infrastructure vulnerabilities and malware. Our cybersecurity services identify weaknesses in your systems and implement practical, appropriate protections — from penetration testing and security audits to WAF configuration, DDoS mitigation, and secure infrastructure setup. The goal is not to alarm — it is to give you a clear picture of your actual risk and address it appropriately.",
        items: [
            "Website Penetration Testing",
            "DDoS Mitigation & Management",
            "SSL / TLS Infrastructure Setup",
            "Security Vulnerability Audits",
            "Malware Removal & Cleanups",
            "Web Application Firewall (WAF) Setup",
        ],
        highlights: [
            "Thorough assessment of your actual vulnerabilities — not a generic checklist",
            "Clear remediation report explaining what was found, its severity, and how to fix it",
            "Practical protections implemented and configured — not just identified and reported",
            "Ongoing monitoring options for businesses that need continued security oversight",
        ],
        deliverables: [
            "Penetration test report with vulnerability ratings and remediation priorities",
            "Security patches applied and infrastructure hardened",
            "WAF and Cloudflare security configuration",
            "Monitoring setup and ongoing security options where required",
        ],
    },
    {
        slug: "management",
        title: "Website Management",
        short: "Keep your website running reliably — without technical maintenance consuming your time or leaving your business exposed to avoidable problems.",
        icon: Wrench,
        description:
            "A website that slows down, breaks, goes offline, or runs outdated software creates poor impressions and real business risk. We handle the ongoing technical maintenance of your website — updates, performance optimization, uptime monitoring, security patching, content changes, and issue resolution — so you can focus on running your business rather than managing technical infrastructure.",
        items: [
            "Continuous Website Upkeep & Plugin Updates",
            "Performance & Speed Optimization",
            "24/7 Uptime & Server Health Monitoring",
            "Regular Content & Asset Updates",
            "Bug Fixes & Technical Troubleshooting",
            "Automated Cloud Backups & Recovery",
        ],
        highlights: [
            "Proactive maintenance that addresses issues before they affect visitors or business operations",
            "Regular performance optimization — keeping load speeds and Core Web Vitals in good health",
            "Automated backups and recovery procedures in place before anything goes wrong",
            "Priority support for unexpected issues with clear response time commitments",
        ],
        deliverables: [
            "Dedicated developer support hours each month",
            "Staging environment for safe update testing",
            "Monthly performance and health diagnostic report",
            "Emergency recovery procedures for server or software failures",
        ],
    },
    {
        slug: "managed",
        title: "Managed Services",
        short: "Access senior engineering, DevOps, and QA capability on a flexible monthly basis — without the overhead and risk of full-time hiring.",
        icon: CloudCog,
        description:
            "Many businesses need ongoing technical expertise — DevOps engineering, infrastructure management, QA, or system administration — but cannot justify full-time senior hires for every discipline. Our managed services model gives you access to the technical capabilities you need on a structured monthly basis, integrated with your team, with defined scope, clear deliverables, and regular reporting on what has been done and what comes next.",
        items: [
            "DevOps Managed Services",
            "Marketing Managed Services",
            "System Administration Managed Services",
            "Network Administration Managed Services",
            "Managed QA & Automated Testing",
            "Technical Advisory & Architecture",
        ],
        highlights: [
            "Senior technical capability available when you need it — without long-term recruitment risk",
            "Defined scope, clear deliverables, and regular reporting so you always know what is happening",
            "Engineering capacity that scales with your workload — up or down as your requirements change",
            "Transparent operations integrated with your team's existing tools and working processes",
        ],
        deliverables: [
            "Dedicated team members with clearly defined SLA commitments",
            "CI/CD pipeline architecture and deployment management",
            "Automated test suites and quality gate setup where applicable",
            "Weekly reporting on technical health and activity",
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
        "Ceasiun works with startups, small and growing businesses, e-commerce businesses, and larger organisations — across a range of industries. We adapt to your situation, whether you need a first digital product, a complete rebrand, an ongoing marketing arrangement, or complex business software.",
    ],
    [
        "How do engagements begin?",
        "Every engagement starts with a conversation about your business, your objectives, and your current situation. We define the scope, propose a clear approach and timeline, and agree on terms before any work begins.",
    ],
    [
        "How are payments structured?",
        "Projects require a 30% advance to begin, with the remaining balance paid across defined project milestones. We accept local Pakistan payment methods (Easypaisa, JazzCash, Credit Card, Bank Transfer) and international methods (Payoneer, Mastercard, Visa).",
    ],
    [
        "Can Ceasiun support us after launch?",
        "Yes. We offer ongoing support, website management, performance monitoring, and monthly managed service arrangements for clients who need continued technical, marketing, or operational assistance after initial delivery.",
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
                desc: "Build your digital presence",
                icon: Globe,
            },
            {
                label: "App Development",
                href: "/services/app-development",
                desc: "iOS & Android mobile apps",
                icon: Smartphone,
            },
            {
                label: "Website Management",
                href: "/services/management",
                desc: "Keep it fast and reliable",
                icon: Wrench,
            },
        ],
    },
    {
        section: "Marketing & Growth",
        items: [
            {
                label: "Digital Marketing",
                href: "/services/marketing",
                desc: "Reach customers, grow traffic",
                icon: ChartNoAxesCombined,
            },
            {
                label: "Social Media Management",
                href: "/services/social",
                desc: "Build your online presence",
                icon: Share2,
            },
            {
                label: "Graphic Design",
                href: "/services/design",
                desc: "Visual design that communicates",
                icon: Palette,
            },
            {
                label: "Brand Identity",
                href: "/services/branding",
                desc: "Look consistent and credible",
                icon: Brush,
            },
        ],
    },
    {
        section: "AI & Automation",
        items: [
            {
                label: "AI & Automation",
                href: "/services/automation",
                desc: "Reduce manual work, connect systems",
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
        ],
    },
    {
        section: "Operations",
        items: [
            {
                label: "Managed Services",
                href: "/services/managed",
                desc: "Senior technical capacity on demand",
                icon: CloudCog,
                subItems: [
                    {
                        label: "DevOps & Cloud Infrastructure",
                        href: "/services/managed/devops-cloud-infrastructure",
                        icon: Cloud,
                    },
                    {
                        label: "System & Network Administration",
                        href: "/services/managed/system-network-administration",
                        icon: Network,
                    },
                ],
            },
            {
                label: "Cyber Security",
                href: "/services/security",
                desc: "Protect your business systems",
                icon: ShieldCheck,
                subItems: [
                    {
                        label: "Penetration Testing & Vulnerability Assessment",
                        href: "/services/security/penetration-testing",
                        icon: ShieldAlert,
                    },
                    {
                        label: "Security Hardening & Protection",
                        href: "/services/security/security-hardening",
                        icon: Lock,
                    },
                ],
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
            "A growing retail business needed to move from a struggling WooCommerce setup to a faster, more manageable platform. We replatformed to a custom MERN-stack solution with a rebuilt checkout, integrated Stripe and JazzCash payment gateways, and improved admin controls — reducing checkout friction and giving the team a clearer view of orders and inventory.",
        image: "commerce",
    },
    {
        slug: "automation-operations",
        title: "Operations & CRM AI Automation",
        category: "AI & Automation",
        summary:
            "A services business was spending significant time manually transferring data between their CRM, email, WhatsApp, and spreadsheets. We built an automation pipeline connecting all four systems — eliminating 18 hours of manual work per week and ensuring customer data was consistently up to date across every tool the team used.",
        image: "automation",
    },
    {
        slug: "brand-system",
        title: "Digital Brand Identity System",
        category: "Branding",
        summary:
            "A professional services firm needed a visual identity that would work consistently across their website, social media, and pitch materials. We delivered a complete brand identity system — logo suite, typography, colour palette, and usage guidelines — giving the team a clear framework for every future piece of communication.",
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
    footerBlurb: "Ceasiun — technology, marketing, and creative expertise, working together for your business.",
};

export const ctaContent = {
    eyebrow: "Ready to Move Forward?",
    title: "Tell us what your business needs.",
    button: "Start a Conversation",
};
