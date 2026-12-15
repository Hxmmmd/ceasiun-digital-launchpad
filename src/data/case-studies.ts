export type CaseStudySection = {
  id: string;
  label: string;
  heading: string;
  body: string[];
};

export type CaseStudy = {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  industry: string;
  serviceCategory: string;
  clientIndustry: string;
  services: string[];
  projectType: string;
  status: "concept" | "verified-confidential";
  discipline?: "software" | "marketing" | "branding" | "social" | "ai" | "ecommerce";
  summary: string;
  problem: string;
  approach: string;
  result: string;
  is_visible: boolean;
  featured: boolean;
  heroTagline: string;
  sections: CaseStudySection[];
  technologies: string[];
  relatedSlugs: string[];
  deliverables: string[];
  nextSlug: string;
  seoTitle: string;
  seoDescription: string;
  ogTitle: string;
  ogDescription: string;
};

export const caseStudies: CaseStudy[] = [
  {
    id: "cs-01",
    slug: "ecommerce-payment-infrastructure",
    title: "Rebuilding the Payment Infrastructure of an E-commerce Business",
    shortTitle: "E-commerce Payment Infrastructure",
    industry: "E-commerce / Retail",
    serviceCategory: "E-commerce Development",
    clientIndustry: "E-commerce",
    services: ["E-commerce Development", "Website Development"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "ecommerce",
    summary:
      "An online retailer was losing customers at checkout because its payment setup couldn't handle local payment methods, COD workflows, or gateway failures gracefully.",
    problem:
      "Checkout abandonment was climbing because the payment infrastructure didn't match the market's real payment preferences.",
    approach:
      "Rebuilt the checkout as a multi-gateway flow with proper COD management, failure handling, and payment reconciliation.",
    result:
      "Reduced checkout abandonment, eliminated duplicate transaction errors, and enabled reliable COD workflows for the local market.",
    is_visible: true,
    featured: true,
    heroTagline: "When the checkout breaks, everything breaks.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "An Online Store with the Wrong Payment Architecture",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "An online retailer selling consumer goods had been operating on WooCommerce for two years. Their product range was solid, their marketing was generating traffic, and their brand recognition was growing — but revenue wasn't keeping up. When we looked at the checkout data, the problem became obvious: a significant portion of visitors were abandoning at the payment step.",
          "The store was serving a market where cash-on-delivery is the dominant payment method, international cards are common among returning customers, and local mobile wallets handle a large share of transactions. The existing payment setup offered only a single international gateway — which excluded or confused most of their actual buyers.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Multiple Failure Points Compounding Each Other",
        body: [
          "The COD orders that did get placed were handled manually: a staff member would update order statuses in a spreadsheet, call customers to confirm, and reconcile payments after delivery. This process introduced errors, delayed order fulfillment, and made it impossible to get accurate reporting on how much revenue was actually collected.",
          "On the gateway side, failed transactions from the international payment provider weren't handled gracefully — customers saw cryptic error messages and had no path to retry. Some customers attempted the same payment multiple times, creating duplicate orders that had to be manually identified and cancelled. Each of these problems was eroding trust and suppressing repeat purchases.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Mapping Every Payment Path a Customer Could Take",
        body: [
          "We began by mapping the full payment journey: every gateway, every failure scenario, and every status transition an order could go through. We analysed the existing WooCommerce order logs to quantify failure rates and identify which payment methods customers were attempting and abandoning.",
          "The investigation revealed that the technical problem was not simply 'add more gateways.' The checkout architecture itself was sequential and brittle — a single gateway failure at any step caused a hard stop with no recovery. The COD workflow had no structured state machine at all; it was entirely dependent on manual human action to progress.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "A Payment Layer Designed for the Real Market",
        body: [
          "We designed a custom checkout flow that treated each payment method as a first-class citizen: Stripe for international cards, JazzCash and Easypaisa for local mobile wallets, and a structured COD workflow with defined states, confirmation steps, and automatic reminders. Each method had its own success path, failure handling, and customer-facing messaging.",
          "Payment failures were given retry logic with clear user guidance, and gateway webhooks were implemented to reliably update order statuses without polling. For COD orders, a simple internal dashboard replaced the spreadsheet, giving operations staff a consistent queue with status filters and confirmation tools. All payment events were logged with enough detail to support reconciliation and dispute resolution.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Phased Rollout Without Disrupting Live Orders",
        body: [
          "We rebuilt the checkout in a staging environment that mirrored production, running both old and new checkout flows in parallel during testing. Each gateway integration was validated against sandbox environments before going live. The COD workflow was introduced to the operations team with documentation and a brief training session before the switchover.",
          "The deployment was scheduled for a low-traffic period with rollback scripts prepared. A monitoring period of two weeks followed launch, during which we tracked payment success rates, webhook delivery, and COD status progression in real time.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "A Checkout That Matches How the Market Actually Pays",
        body: [
          "The rebuilt payment infrastructure eliminated the category of errors caused by brittle gateway handling. Customers could now complete purchases using their preferred payment method without encountering dead ends. The COD workflow gave operations staff structured visibility over pending and completed deliveries, reducing the reliance on manual coordination.",
          "Beyond the operational improvements, the business gained accurate payment reporting for the first time. Revenue reconciliation — previously a manual end-of-week process — became a daily automated summary. This kind of infrastructure may seem invisible to customers, but it is the foundation on which every transaction in the business depends.",
        ],
      },
    ],
    technologies: [
      "Next.js",
      "Stripe",
      "JazzCash API",
      "Easypaisa API",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "Webhooks",
    ],
    relatedSlugs: [
      "website-performance-conversion",
      "marketing-attribution-fix",
      "crm-data-consolidation",
    ],
    deliverables: [
      "Multi-gateway checkout system",
      "COD workflow module with status tracking",
      "Payment reconciliation dashboard",
      "Failure recovery and retry system",
      "Duplicate transaction prevention",
    ],
    nextSlug: "logistics-saas-platform",
    seoTitle: "E-commerce Payment Infrastructure Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches rebuilding a broken e-commerce payment architecture — multi-gateway support, COD workflows, failure handling, and reconciliation.",
    ogTitle: "Rebuilding E-commerce Payment Infrastructure — Ceasiun Case Study",
    ogDescription:
      "An e-commerce business was losing customers at checkout. This case study covers the investigation, payment architecture redesign, and outcome.",
  },

  {
    id: "cs-02",
    slug: "logistics-saas-platform",
    title: "Transforming a Logistics Company's Operations into a Centralized SaaS Platform",
    shortTitle: "Logistics SaaS Platform",
    industry: "Logistics / Transportation",
    serviceCategory: "SaaS Development",
    clientIndustry: "Logistics",
    services: ["SaaS Development", "Custom Software Development"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "software",
    summary:
      "A logistics business was managing shipments through WhatsApp, spreadsheets, and phone calls. We explore how a centralized SaaS platform could replace that fragmented system.",
    problem:
      "Dispatchers had no single source of truth for shipment status, leading to missed deliveries, billing errors, and frustrated customers.",
    approach:
      "Built a multi-role SaaS platform with dispatching, driver tracking, customer-facing status portal, and automated notifications.",
    result:
      "Operational teams gained real-time visibility, customers could track their own shipments, and billing disputes were reduced through accurate status histories.",
    is_visible: true,
    featured: false,
    heroTagline: "If your logistics run on WhatsApp, your business is at risk.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A Growing Logistics Operation Held Together by Manual Processes",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A regional logistics company was handling a growing volume of shipments across multiple cities. Their operational model had scaled through hiring — more dispatchers, more drivers, more coordinators — but the underlying processes had not changed. Shipment instructions were sent via WhatsApp group chats, driver assignments were noted in shared spreadsheets, and delivery confirmations came through phone calls.",
          "This arrangement had worked at a smaller scale, but as volume increased, cracks appeared. Messages were missed or buried. Spreadsheets fell out of sync when two dispatchers edited them simultaneously. Customers calling for status updates often received conflicting information depending on who they reached.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Coordination Failures at Every Layer of the Operation",
        body: [
          "The most visible symptom was missed or delayed deliveries — but the root cause was that no single system held authoritative information about any shipment's current state. A dispatcher would mark something as dispatched in one spreadsheet; the driver would report it delivered via WhatsApp; and the billing team might not receive that confirmation for days.",
          "The absence of an audit trail created billing disputes that were difficult to resolve. Customers would claim non-delivery; the company had no timestamped evidence to counter the claim. The manual nature of every status transition meant that errors compounded without anyone catching them until they became complaints.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Understanding the Operational Workflow Before Designing a System",
        body: [
          "Before designing anything, we spent time mapping the actual workflow end-to-end: how a shipment gets created, assigned, tracked, delivered, and billed. We identified every handoff point between roles — operations managers, dispatchers, drivers, and customers — and documented where information was created, where it was transferred, and where it was lost.",
          "This investigation revealed something important: the company's underlying workflow was sound. The sequence of steps made operational sense. What was missing was a system that could carry information reliably through each step without requiring human retransmission at every handoff.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "Role-Based Dashboards Around a Single Authoritative Data Model",
        body: [
          "We designed a multi-tenant SaaS platform where every role in the operation had a tailored interface but all worked from the same underlying shipment data. Operations managers could create shipments and assign routes. Dispatchers could see their active queue, update statuses, and flag issues. Drivers received assignments through a simple mobile-optimised interface without needing a dedicated native app.",
          "Customers received a lightweight tracking portal — accessible via a unique link — where they could see the current status and estimated delivery window for their shipment. Automated SMS and email notifications triggered at key status transitions, reducing the volume of inbound status enquiries.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Migration and Training Without Disrupting Live Operations",
        body: [
          "We ran the new platform in parallel with the existing spreadsheet system for a trial period, using live shipment data. This allowed dispatchers to compare outputs and build confidence before the full cutover. All historical shipment data from the previous six months was migrated to give billing teams an accurate reference record.",
          "Driver adoption — typically the highest-friction point in logistics software rollouts — was supported by a simple status update flow requiring minimal text input. Push notifications handled assignment delivery, so drivers did not need to log in proactively.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Operational Clarity Replacing Coordination Noise",
        body: [
          "With all shipment data centralised, the operations team gained an accurate, real-time view of every shipment in the system. Billing disputes became easier to resolve because every status transition carried a timestamp and the identity of the user who triggered it. The customer-facing portal reduced inbound status calls.",
          "More significantly, the company could now report on operational performance with real data — delivery times, driver efficiency, volume by route — rather than estimating from spreadsheet snapshots. This created a foundation for further operational improvement that simply wasn't possible before.",
        ],
      },
    ],
    technologies: [
      "Next.js",
      "Node.js",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "WebSockets",
      "Twilio SMS",
    ],
    relatedSlugs: [
      "crm-data-consolidation",
      "client-project-management-portal",
      "devops-deployment-infrastructure",
    ],
    deliverables: [
      "Multi-role SaaS platform",
      "Real-time shipment tracking dashboard",
      "Driver mobile-optimised interface",
      "Customer-facing tracking portal",
      "Automated SMS/email notification system",
      "Operational reporting module",
    ],
    nextSlug: "accounting-workflow-automation",
    seoTitle: "Logistics SaaS Platform Development Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches replacing manual logistics operations with a centralised SaaS platform — dispatching, driver coordination, and customer tracking.",
    ogTitle: "Logistics Operations SaaS Platform — Ceasiun Case Study",
    ogDescription:
      "A logistics company running on WhatsApp and spreadsheets needed a real system. This case study covers the platform architecture and operational outcome.",
  },

  {
    id: "cs-03",
    slug: "accounting-workflow-automation",
    title: "Automating Manual Accounting Operations with Intelligent Workflows",
    shortTitle: "Accounting Workflow Automation",
    industry: "Accounting / Finance",
    serviceCategory: "AI Automation",
    clientIndustry: "Finance",
    services: ["AI Automation", "Business Process Automation"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "ai",
    summary:
      "An accounting firm was spending hours each week chasing client documents, manually extracting invoice data, and managing approvals through email chains.",
    problem:
      "Staff were investing significant time in administrative tasks that produced no analytical value and introduced avoidable errors.",
    approach:
      "Mapped the firm's document and approval workflows, then automated repetitive steps while keeping human review for sensitive financial decisions.",
    result:
      "Document collection became self-service, invoice data extraction was automated with human review, and approval workflows ran without email coordination.",
    is_visible: true,
    featured: false,
    heroTagline: "The work is in the numbers, not the email threads.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "An Accounting Practice Drowning in Administrative Work",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A mid-sized accounting firm served a client base of small and medium businesses, handling bookkeeping, VAT returns, payroll, and annual accounts. Their technical expertise was strong, but their internal operations were consuming a disproportionate amount of professional time. Senior accountants were spending hours each week on tasks that required no accounting judgement at all — chasing missing documents, re-keying invoice data, and forwarding approval requests.",
          "The firm had tried using shared drives and email templates to manage the problem, but these were workarounds rather than solutions. Each client engagement was slightly different, so processes that were standardised for one client often broke down for another.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Repetition That Compounds Into Real Cost",
        body: [
          "The document collection problem was the most time-consuming: clients would submit incomplete document sets, requiring multiple follow-up emails over days or weeks. Each missing bank statement or invoice delayed the work for the entire engagement. There was no visibility into which clients had submitted everything and which hadn't — the accountant held this information in email inboxes and mental notes.",
          "Invoice processing required a staff member to open each document, read the key fields, and re-enter them into the accounting system. For clients with high transaction volumes, this alone could consume several hours per month. The error rate from manual re-entry was low but not zero — and even a single digit transposition in a financial record creates problems that can take longer to find than the original entry took.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Process Mapping Before Technology Selection",
        body: [
          "We began by mapping every repeating task in the firm's engagement workflow: document requests, data extraction, internal reviews, client approvals, and submission to HMRC or relevant authorities. For each task, we noted who performed it, how long it typically took, what inputs it required, and what judgement (if any) was involved.",
          "This map revealed a clear divide: approximately sixty percent of the time being spent on administrative tasks required no professional judgement whatsoever. The remaining forty percent — interpreting ambiguous transactions, advising on tax positions, reviewing final accounts — was genuinely professional work that could not and should not be automated. The opportunity was to automate only the first category while improving the handoff to the second.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "Intelligent Workflows with Mandatory Human Checkpoints",
        body: [
          "We built a workflow system where clients submitted documents through a structured portal rather than email. The portal prompted clients for specific document types based on their engagement profile, reducing incomplete submissions. Automated reminders replaced manual chasing for missing items.",
          "For invoice processing, we implemented an AI-assisted extraction layer that read incoming invoice documents and proposed data entries for review by a staff member. The human review step was non-optional — the system was designed around the principle that financial data requires human confirmation before entering the accounting system. This kept the accuracy benefits of automation while maintaining the firm's professional responsibility for every record.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Integration with Existing Accounting Software",
        body: [
          "The automation layer was connected to the firm's existing accounting software via API, ensuring that approved data entries flowed directly into the system without duplicate effort. We mapped the integration carefully to preserve the firm's existing chart of accounts and client structures rather than introducing a parallel data system.",
          "Each workflow included a complete audit trail: every document submission, every AI extraction proposal, every human approval, and every data write to the accounting system was timestamped and attributed. This audit trail served both internal quality control and the professional obligation to demonstrate that every financial record had been properly reviewed.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Professional Time Redirected to Professional Work",
        body: [
          "The automated document collection reduced the time staff spent on chasing and tracking submissions. AI-assisted invoice extraction removed the manual re-entry step for straightforward invoices, with human review catching the minority of cases requiring interpretation. Approval workflows no longer relied on email chains, reducing the risk of items stalling in inboxes.",
          "The more significant benefit was qualitative: senior accountants could spend their time on work that genuinely required their expertise, while clients experienced a more organised and responsive service. The automation infrastructure also created capacity for the firm to handle a larger client base without proportional increases in administrative staffing.",
        ],
      },
    ],
    technologies: [
      "Make.com",
      "OpenAI API",
      "Google Drive API",
      "Airtable",
      "Zapier",
      "PDF processing",
      "Webhook automation",
    ],
    relatedSlugs: [
      "ai-customer-support-system",
      "crm-data-consolidation",
      "marketing-attribution-fix",
    ],
    deliverables: [
      "Client document submission portal",
      "AI-assisted invoice extraction workflow",
      "Human review and approval interface",
      "Automated client reminder system",
      "Full audit trail system",
      "Accounting software integration",
    ],
    nextSlug: "seo-infrastructure-recovery",
    seoTitle: "Accounting Workflow Automation Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches automating repetitive accounting workflows — document collection, AI-assisted invoice extraction, and approval processes with human oversight.",
    ogTitle: "Accounting Workflow Automation — Ceasiun Case Study",
    ogDescription:
      "An accounting firm spending hours on administrative tasks needed intelligent workflow automation. This case study covers the approach and outcome.",
  },

  {
    id: "cs-04",
    slug: "seo-infrastructure-recovery",
    title: "Diagnosing and Recovering an Underperforming Website's SEO Infrastructure",
    shortTitle: "SEO Infrastructure Recovery",
    industry: "SEO / Digital Growth",
    serviceCategory: "SEO",
    clientIndustry: "Digital Services",
    services: ["SEO", "Website Development"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "marketing",
    summary:
      "A B2B services website had been producing content consistently but was barely visible in search. A technical audit revealed systemic issues that were preventing the site from being crawled and indexed effectively.",
    problem:
      "Good content was being wasted because the technical infrastructure wasn't allowing search engines to properly find and index the site.",
    approach:
      "Conducted a thorough technical SEO audit, identified root causes, and rebuilt the crawl structure, metadata, and internal linking architecture.",
    result:
      "Crawl coverage improved significantly, duplicate content was resolved, and pages that had been invisible in search began appearing for relevant queries.",
    is_visible: true,
    featured: false,
    heroTagline: "Content can't rank if search engines can't reach it.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A B2B Business Producing Content That Nobody Found",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A professional services company in the B2B sector had been publishing articles and service pages consistently for over a year. Their content was well-written and genuinely useful — written by practitioners with real expertise, not generic filler. Despite this investment, organic search traffic had remained flat. Leads from search were negligible.",
          "The business assumed that the problem was competitive keywords or insufficient content volume. When we ran an initial diagnostic, we found something different: the problem was not what was being written but whether search engines could reliably find and understand it.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Technical Problems Invisible to the Content Team",
        body: [
          "Technical SEO failures are particularly frustrating because they produce no immediate error — the site continues to function, the pages load, and users can navigate normally. The symptoms appear only in search data: declining impressions, pages not appearing in index, keywords not registering. By the time these patterns are noticeable, months of content investment may have been wasted.",
          "In this case, the site had accumulated several problems over its lifetime: inconsistent canonical tags that confused search engines about which version of a URL was authoritative, JavaScript-dependent navigation that wasn't being crawled reliably, metadata that had been duplicated across multiple service pages, and an internal linking structure that concentrated authority in a few pages while leaving others effectively isolated.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "A Systematic Technical Audit Before Any Changes",
        body: [
          "We began with a full site crawl using Screaming Frog, cross-referenced against Google Search Console data to understand which pages were indexed, which were excluded, and which were generating impressions without clicks. This combination of crawl data and actual search performance data is essential for prioritising issues correctly.",
          "The audit produced a prioritised list of problems: crawlability issues affecting a significant portion of the site, duplicate content caused by parameter URLs being indexed alongside clean URLs, three pages with duplicate title tags and meta descriptions, and an XML sitemap that included redirect URLs rather than their final destinations.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "Fixing the Infrastructure So Content Can Perform",
        body: [
          "We addressed issues in order of severity. The canonical tag problems were resolved first because they were confusing search engines about authoritative URLs across the entire site. We audited every canonical tag and corrected those that pointed to wrong variants, ensuring each page clearly declared its own URL as canonical.",
          "The JavaScript navigation was replaced with server-rendered link elements that crawlers could follow reliably. The sitemap was regenerated to include only indexable, non-redirect URLs with accurate last-modified dates. Internal linking was restructured to distribute authority more evenly, ensuring that every significant service page was reachable within two to three clicks from the homepage.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Schema Markup and Structured Data as a Secondary Layer",
        body: [
          "Once the fundamental crawlability problems were resolved, we added structured data markup for the organisation, service pages, and FAQ content. Schema markup doesn't directly improve rankings but it helps search engines understand content more precisely — and for pages that do rank, it can enable enhanced search result features that improve click-through rates.",
          "We also addressed search intent alignment: several service pages were written from the company's internal perspective rather than the perspective of a potential client searching for help. These pages were revised to match the actual questions and vocabulary that buyers use when searching for services of this type.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Infrastructure That Lets Content Do Its Job",
        body: [
          "Following the technical fixes, the site's index coverage in Google Search Console improved as previously excluded pages began appearing in the index. Duplicate content issues were resolved, and pages that had been invisible in search began registering for relevant queries.",
          "The key lesson is that technical SEO is not an optional layer on top of content — it is the infrastructure that determines whether content can perform at all. No amount of well-written content will rank reliably if search engines cannot crawl it, cannot determine which URL is canonical, or cannot understand what the page is about.",
        ],
      },
    ],
    technologies: [
      "Screaming Frog",
      "Google Search Console",
      "Schema.org",
      "Next.js",
      "Cloudflare",
      "XML Sitemaps",
      "Canonical tags",
    ],
    relatedSlugs: [
      "website-performance-conversion",
      "multi-location-lead-generation",
      "b2b-digital-platform",
    ],
    deliverables: [
      "Technical SEO audit report",
      "Canonical tag remediation",
      "XML sitemap rebuild",
      "Structured data implementation",
      "Internal linking architecture redesign",
      "Search performance monitoring setup",
    ],
    nextSlug: "marketing-attribution-fix",
    seoTitle: "SEO Infrastructure Recovery Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches diagnosing and recovering an underperforming website's SEO — crawlability, canonical issues, duplicate content, and structured data.",
    ogTitle: "SEO Infrastructure Recovery — Ceasiun Case Study",
    ogDescription:
      "A B2B website with good content but no search visibility. This case study covers the technical SEO audit and infrastructure rebuild.",
  },

  {
    id: "cs-05",
    slug: "marketing-attribution-fix",
    title: "Fixing Broken Marketing Attribution Across Multiple Advertising Channels",
    shortTitle: "Marketing Attribution Fix",
    industry: "E-commerce / Digital Marketing",
    serviceCategory: "Digital Marketing",
    clientIndustry: "E-commerce",
    services: ["Digital Marketing", "Website Development"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "marketing",
    summary:
      "An e-commerce business was spending confidently on ads but had no reliable data on which channels were actually driving valuable conversions — because their tracking setup was recording phantom events.",
    problem:
      "Conversion events were being counted multiple times, UTM parameters were inconsistent, and the reporting didn't reflect what was actually happening.",
    approach:
      "Audited the full tracking stack, identified duplication and misfires, and rebuilt on server-side event tracking with clean deduplication logic.",
    result:
      "Conversion data became accurate and consistent, channel attribution reflected real customer behaviour, and media spend could be evaluated with confidence.",
    is_visible: true,
    featured: false,
    heroTagline: "If your attribution is wrong, your budget decisions are wrong.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A Business Spending on Ads Without Reliable Data",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "An e-commerce business was running paid campaigns across Meta and Google, with a combined monthly budget that represented a meaningful commitment. They had a marketing manager reviewing performance dashboards weekly and making budget adjustments based on reported ROAS. The numbers looked reasonable — until an external review revealed that those numbers couldn't be trusted.",
          "The tracking setup had evolved piecemeal over two years: a Meta pixel added by one contractor, Google Tag Manager configured by another, a GA4 property set up during a website redesign. Each layer had been added without auditing what was already there, creating conflicts that neither the marketing team nor any single contractor had noticed.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Duplicate Conversions and Invisible Errors",
        body: [
          "The most serious problem was duplicate conversion events: a single purchase was being counted two to three times on average. This inflated the reported ROAS significantly, making campaigns appear more profitable than they were. Budget was being reallocated toward channels that looked strong in reporting but were benefiting disproportionately from the inflation.",
          "Beyond duplication, UTM parameters were inconsistently applied across campaigns — some URLs had UTMs, others didn't, and the same campaign had been tagged differently at different points in time. This created gaps in attribution data where a significant percentage of sessions had no identifiable source, making it impossible to understand which channels were actually responsible for the customer's first contact with the brand.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Tracing Every Conversion Event from Click to Record",
        body: [
          "We used a systematic tracking audit: for a set of real test transactions, we traced every event from ad click through to the conversion record in each platform. This revealed exactly where duplication was occurring — in this case, the purchase event was being fired both by a pixel embedded directly in the page and by a GTM trigger, without deduplication.",
          "We also compared client-side event data against server-side records for the same transactions, which revealed a secondary problem: browser privacy extensions and Safari's ITP were blocking a portion of client-side events, creating gaps that the business hadn't been accounting for. The actual conversion count was both inflated by duplication and understated by browser-side blocking simultaneously.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "Server-Side Tracking as the Source of Truth",
        body: [
          "We designed a tracking architecture where server-side event delivery became the primary mechanism. When a purchase was completed, the server sent conversion events directly to Meta's Conversions API and Google's Enhanced Conversions endpoint, using the transaction ID as a deduplication key. The client-side pixel was retained as a fallback for session-level data, but all transaction-level events were server-authoritative.",
          "UTM parameters were standardised across all campaigns using a consistent naming convention and a URL builder tool for the marketing team. Historical UTM data was cleaned retrospectively where possible, and a monitoring step was added to flag any campaigns going live without properly formatted UTMs.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "GTM Restructure and Deduplication Logic",
        body: [
          "The Google Tag Manager container was rebuilt from scratch. All existing tags were audited and either kept, modified, or deleted, with clear documentation for each. Triggers were structured to fire once per transaction using the transaction ID, with duplicate-prevention logic at the tag level as a secondary safeguard.",
          "We ran a validation period of four weeks after implementation, comparing reported conversions against confirmed orders from the e-commerce backend. This period allowed us to verify that the deduplication was working correctly and that the server-side events were being received and attributed properly by both platforms.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Data That Earns Its Place in Decision Making",
        body: [
          "Once the tracking was accurate, the business had a significantly different view of channel performance than the previous reporting had suggested. Some campaigns that had appeared strong were performing less impressively with accurate conversion counts. Others that had been undervalued — because they were more likely to be blocked by browsers and therefore under-counted before — showed stronger performance.",
          "The marketing manager could now make budget decisions based on data that could be verified against actual orders. Attribution modelling isn't perfect in any setup, but the foundation must be accurate if any attribution approach is to produce useful guidance.",
        ],
      },
    ],
    technologies: [
      "Google Tag Manager",
      "Meta Conversions API",
      "Google Enhanced Conversions",
      "GA4",
      "Segment",
      "Cloudflare Workers",
      "Server-side events",
    ],
    relatedSlugs: [
      "ecommerce-payment-infrastructure",
      "seo-infrastructure-recovery",
      "b2b-digital-platform",
    ],
    deliverables: [
      "Server-side tracking implementation",
      "GTM container rebuild",
      "Conversion deduplication logic",
      "UTM parameter standardisation",
      "Conversion validation framework",
      "Cross-channel attribution reporting",
    ],
    nextSlug: "crm-data-consolidation",
    seoTitle: "Marketing Attribution Fix Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches fixing broken marketing attribution — duplicate conversions, server-side tracking, deduplication, and accurate channel data.",
    ogTitle: "Fixing Broken Marketing Attribution — Ceasiun Case Study",
    ogDescription:
      "An e-commerce business had unreliable ad attribution data. This case study covers the tracking audit, server-side implementation, and outcome.",
  },

  {
    id: "cs-06",
    slug: "crm-data-consolidation",
    title: "Consolidating Fragmented Business Data into a Structured CRM",
    shortTitle: "CRM Data Consolidation",
    industry: "Professional Services / B2B",
    serviceCategory: "Custom Software Development",
    clientIndustry: "Professional Services",
    services: ["Custom Software Development", "Business Process Automation"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "software",
    summary:
      "A consulting firm was managing its entire client and pipeline data across multiple spreadsheets, inboxes, and personal notes — with no single system anyone could trust.",
    problem:
      "Missed follow-ups, duplicate contacts, and an inability to report on pipeline health were costing opportunities and creating internal confusion.",
    approach:
      "Audited the existing data sources, cleaned and migrated the data, and deployed a custom CRM built around the firm's actual sales process.",
    result:
      "The firm gained a single reliable view of its pipeline, automated follow-up reminders replaced manual memory, and pipeline reporting became possible for the first time.",
    is_visible: true,
    featured: false,
    heroTagline: "A pipeline you can't see is a pipeline you can't manage.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A Professional Services Firm Without a Sales System",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A management consulting firm with five senior practitioners managed all client relationships through a combination of personal email inboxes, a shared Google Sheet that was sporadically updated, and individual notes in personal notebooks. This wasn't negligence — it was the natural consequence of a small team that had grown through referrals without ever needing a formal system.",
          "The symptoms that brought them to us were specific: a potential client had been in conversation with two different practitioners simultaneously without either knowing, a follow-up that should have happened three weeks after a proposal was sent had been forgotten because the person responsible had gone on holiday, and the managing director couldn't answer a basic question about how many active opportunities the firm currently had.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Data That Lived in Too Many Places to Trust",
        body: [
          "Before any technology decision, the data problem had to be confronted directly. The shared spreadsheet contained records going back four years, but it had been updated inconsistently — some contacts appeared multiple times with different spellings of their names, some records had the wrong email addresses, and the pipeline stage column used different labels depending on who had last updated it.",
          "Off-the-shelf CRM tools had been evaluated before. HubSpot had been trialled twice and abandoned both times, partly because of the configuration complexity and partly because the default pipeline stages didn't match how the firm actually sold. The firm needed a CRM that fit their process, not a process change to fit the CRM.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Mapping the Actual Sales Process Before Defining the System",
        body: [
          "We interviewed each practitioner about how they managed their own pipeline and followed up with prospects. This revealed that the firm's sales process was actually quite consistent — there were clear stages, clear decision criteria for moving opportunities forward, and common patterns in how follow-ups were scheduled. The problem was entirely in the absence of a system to hold this process, not in the process itself.",
          "We also conducted a full data audit of the spreadsheet, counting records, identifying duplicates, and assessing data quality. This was essential because CRM migrations with poor data quality simply transfer the problem into the new system.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "A CRM Built for the Firm's Actual Workflow",
        body: [
          "We built a custom CRM with pipeline stages that matched the firm's sales vocabulary and process exactly. Contact records were designed to capture the information the practitioners actually tracked — not generic fields populated because they were default options. Deduplication logic merged records with matching email addresses and flagged near-duplicates for human review.",
          "Follow-up automation was built around scheduled reminders rather than rigid sequences. A practitioner could set a follow-up date on any record; on that date, they would receive a notification with the contact's history visible in context. This preserved the personal relationship quality that made the firm's sales approach effective while removing the dependency on memory.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Data Migration with Quality Gates",
        body: [
          "The migration from the spreadsheet to the CRM was treated as a project in itself. We defined quality rules for each field, ran the existing data through the deduplication algorithm, and presented the practitioners with a list of ambiguous cases for manual resolution before import. This prevented the new system from inheriting the data quality problems of the old one.",
          "Role-based access was configured so that each practitioner could see their own pipeline and all shared accounts, while the managing director had visibility across the entire firm. Activity logs captured every update to every record, creating an audit trail that supported both internal accountability and client relationship continuity.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Visibility Over the Pipeline That Drives the Business",
        body: [
          "With the CRM in place, the firm gained an accurate view of its active pipeline for the first time. The managing director could see at a glance how many opportunities were at each stage, which had follow-ups overdue, and which had gone cold without a decision. This was information that had existed in the team's collective memory but had never been visible in one place.",
          "The follow-up reminder system eliminated the category of missed follow-up that the firm had been experiencing. No single system solves every sales process problem, but a reliable record of who to contact and when is the essential first layer that everything else depends on.",
        ],
      },
    ],
    technologies: [
      "Next.js",
      "PostgreSQL",
      "Prisma",
      "React",
      "Custom CRM",
      "Automated notifications",
    ],
    relatedSlugs: [
      "ai-customer-support-system",
      "logistics-saas-platform",
      "client-project-management-portal",
    ],
    deliverables: [
      "Custom CRM system",
      "Data deduplication and migration",
      "Pipeline stage management",
      "Follow-up reminder automation",
      "Role-based access control",
      "Activity logs and audit trail",
    ],
    nextSlug: "ai-customer-support-system",
    seoTitle: "CRM Data Consolidation Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches consolidating fragmented business data into a structured CRM — deduplication, migration, pipeline design, and follow-up automation.",
    ogTitle: "CRM Data Consolidation — Ceasiun Case Study",
    ogDescription:
      "A consulting firm with pipeline data spread across spreadsheets and inboxes needed one reliable system. This case study covers the design and migration.",
  },

  {
    id: "cs-07",
    slug: "ai-customer-support-system",
    title: "Building an AI-Powered Customer Support and Lead Qualification System",
    shortTitle: "AI Customer Support System",
    industry: "Customer Service / Professional Services",
    serviceCategory: "AI Automation",
    clientIndustry: "Customer Service",
    services: ["AI Automation", "Custom Software Development"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "ai",
    summary:
      "A professional services firm was spending hours each week answering repetitive questions and manually qualifying inbound leads — work that could largely be handled by a well-designed AI system.",
    problem:
      "Staff were responding to the same questions repeatedly, qualified leads were waiting hours for responses, and there was no way to triage inquiry quality automatically.",
    approach:
      "Built a retrieval-augmented AI system with a structured knowledge base, lead qualification logic, and mandatory escalation paths to human agents.",
    result:
      "Common questions were handled immediately without staff involvement, qualified leads were prioritised and routed faster, and the support team focused on conversations that genuinely required human expertise.",
    is_visible: true,
    featured: false,
    heroTagline: "Speed to response is not just a service quality issue — it's a conversion issue.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "When Support Volume Outpaces Team Capacity",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A professional services firm operating in a competitive market received a high volume of inbound inquiries through their website contact form and WhatsApp business number. The inquiries ranged from fully-qualified prospective clients who were ready to engage to basic questions about pricing and process that could be answered from the firm's own FAQ. The support team was treating all of these equally, investing the same time and effort regardless of inquiry quality.",
          "The result was a bottleneck: response times averaged several hours, qualified prospects were waiting as long as basic question-askers, and the team was spending a disproportionate share of their time on inquiries that would never convert to business.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "AI That Earns Trust Through Accuracy, Not Confidence",
        body: [
          "The risk of AI-based customer communication systems is not that they fail to respond — it is that they respond confidently with incorrect information. A support system that invents answers, makes up pricing, or misrepresents the firm's services is worse than no system at all. This meant that the design of the system had to prioritise accuracy and appropriate escalation above response speed.",
          "We also needed to handle the boundary between AI-appropriate and human-required conversations carefully. Questions about general process and standard service offerings were appropriate for AI handling. Questions involving specific client situations, sensitive legal or financial matters, or any scenario where the answer could vary based on context required a human. The system needed to recognise this boundary reliably.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Categorising Inquiry Types Before Building Anything",
        body: [
          "We began by analysing three months of historical inquiry data, categorising each inquiry by type, by the nature of the response it received, and by whether it ultimately converted to a client engagement. This analysis identified the most common question patterns, the most common information gaps, and the characteristics of inquiries that correlated with conversion.",
          "The categorisation work served two purposes: it defined the scope of what the AI knowledge base needed to cover, and it provided the training material for the lead qualification logic — the system needed to understand which combination of signals indicated a qualified prospect worth prioritising for human follow-up.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "Retrieval-Augmented AI with Explicit Guardrails",
        body: [
          "We built a retrieval-augmented generation (RAG) system: the AI's responses were grounded in a curated knowledge base of the firm's actual documentation, service descriptions, and FAQ content. This meant the system could only answer questions that were answerable from that knowledge base — it would not generate plausible-sounding but unsupported responses. When a question fell outside the knowledge base, the system escalated to a human rather than improvising.",
          "Lead qualification logic scored each inbound inquiry based on a set of signals: service requested, budget range if mentioned, timeline, company size, and engagement context. High-scoring inquiries triggered an immediate notification to the human sales team, ensuring that qualified prospects received fast human follow-up regardless of the time of day.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Knowledge Base Preparation and Ongoing Maintenance",
        body: [
          "The knowledge base was built through a structured content workshop with the firm's subject matter experts. We documented answers to every common question, service descriptions accurate enough to quote, and escalation criteria for edge cases. This documentation exercise was valuable independently of the AI system — the firm emerged with a clearer and more consistent picture of how they described their services.",
          "We built a maintenance workflow into the system from day one: when the AI was unable to answer a question and escalated to a human, the human's response was reviewed for potential addition to the knowledge base. This allowed the system to improve continuously rather than becoming stale relative to the firm's evolving services.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Human Expertise Reserved for Human-Required Work",
        body: [
          "The majority of common, predictable inquiries were handled by the AI system without requiring staff involvement. Response times for this category of inquiry dropped from hours to seconds. The human support team's time was redirected to qualified prospects and complex questions — the interactions where their expertise genuinely added value.",
          "The qualification scoring meant that high-potential inquiries were no longer waiting in the same queue as basic questions. Sales team members could start their day with a prioritised list of conversations worth pursuing, rather than a uniform inbox requiring individual triage.",
        ],
      },
    ],
    technologies: [
      "OpenAI API",
      "Pinecone",
      "Next.js",
      "PostgreSQL",
      "WhatsApp Business API",
      "RAG",
      "Vector embeddings",
    ],
    relatedSlugs: [
      "crm-data-consolidation",
      "accounting-workflow-automation",
      "b2b-digital-platform",
    ],
    deliverables: [
      "RAG-based AI support system",
      "Lead qualification scoring engine",
      "Human escalation workflow",
      "Knowledge base management interface",
      "Conversation history and logging",
      "KB maintenance workflow",
    ],
    nextSlug: "security-architecture-strengthening",
    seoTitle: "AI Customer Support System Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches building AI-powered customer support — RAG systems, lead qualification, escalation logic, and knowledge base design.",
    ogTitle: "AI Customer Support & Lead Qualification — Ceasiun Case Study",
    ogDescription:
      "A professional services firm needed faster, smarter inquiry handling. This case study covers the AI support system architecture and outcome.",
  },

  {
    id: "cs-08",
    slug: "security-architecture-strengthening",
    title: "Strengthening the Security Architecture of a Growing Digital Business",
    shortTitle: "Security Architecture",
    industry: "Technology / Professional Services",
    serviceCategory: "Cyber Security",
    clientIndustry: "Technology",
    services: ["Cyber Security", "Managed Technology Services"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "software",
    summary:
      "A growing technology business had accumulated dozens of tools, user accounts, and service credentials without any consistent access management strategy — creating significant operational risk.",
    problem:
      "Shared credentials, unmonitored service accounts, and no offboarding process meant that former employees retained access to production systems.",
    approach:
      "Conducted a full access audit, designed a least-privilege identity architecture, and implemented a phased rollout prioritising the highest-risk surfaces.",
    result:
      "All access was tied to individual identities, MFA covered every critical system, and the business had a clear offboarding checklist that prevented access from persisting beyond employment.",
    is_visible: true,
    featured: false,
    heroTagline: "Security problems are invisible until they're catastrophic.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A Technology Business That Had Grown Faster Than Its Security",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A technology-focused business had grown from a small founding team to a company of thirty people over three years, adding tools, services, and contractors at pace. The founding team had set up most of the company's technical infrastructure early, using shared email accounts and shared passwords because speed mattered more than structure at that point. As the team grew, those practices persisted.",
          "By the time we were engaged, the company had over sixty distinct services that employees interacted with. Some had SSO integration; most did not. Shared credential documents existed in company Notion pages. Some former employees had almost certainly retained access to systems they had no ongoing reason to use.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Access That Nobody Could Map",
        body: [
          "The first problem in a security engagement of this type is that you cannot fix what you cannot see. The company had no complete inventory of which services it used, which employees had access to which services, or which credentials were still valid. Building that inventory was itself a significant piece of work — and doing it without disrupting live operations required care.",
          "The challenge was compounded by the company's reliance on a small number of people who had been there from the beginning and held much of the access knowledge in their heads. Any access management approach had to work with the team's existing habits rather than demanding an overnight behavioural change.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Access Audit as the Starting Point",
        body: [
          "We began with a structured access audit: systematically mapping every tool and service in use, identifying the access mechanism for each, and inventorying which team members or roles had access. For services using shared credentials, we identified which team members knew the credentials and when they had last been changed.",
          "The audit produced a threat surface map — a prioritised list of services ordered by the combination of sensitivity and access control weakness. Payment systems, infrastructure access, and customer data storage sat at the top of this list. Internal project management tools and marketing platforms sat lower, not because they were unimportant but because the risk profile was different.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "Individual Identity, Least Privilege, and Mandatory MFA",
        body: [
          "We designed an identity architecture built on three principles: every person with system access has an individual identity tied to their work email, every role has the minimum access required to do its job, and every critical system requires multi-factor authentication. These principles are not novel — they are standard security practice — but implementing them in an existing organisation requires systematic execution.",
          "A password manager was deployed as the central credential repository, enabling shared credentials to be managed as shared entries rather than text documents, with access logs and the ability to revoke individual access without changing the credential. An offboarding checklist was formalised: when an employee left, there was a defined process for revoking access systematically rather than relying on memory.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Phased Rollout Starting with Highest-Risk Systems",
        body: [
          "We implemented changes in phases, starting with the systems identified as highest risk in the audit. Payment provider access was converted from shared credentials to individual accounts within the first week. Infrastructure access followed, then customer data systems, then the broader tool inventory.",
          "MFA was enabled on each critical system before moving to the next, allowing the team to absorb the behaviour change incrementally rather than all at once. We ran brief orientation sessions for each team to explain the rationale, not just the new requirements — teams that understand why a process exists tend to follow it more reliably.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "A Defensible Security Posture and Operational Clarity",
        body: [
          "Following the implementation, the company had an accurate inventory of every service and every individual's access rights. Offboarding was no longer dependent on the memory of a manager — it followed a checklist that covered every system in scope. Former employees' access was revoked on departure rather than gradually discovered over subsequent weeks.",
          "The business couldn't claim to be impenetrable — no honest security engagement produces that claim. What it could claim was a materially smaller attack surface, a clear understanding of its risk profile, and processes that maintained security hygiene as the team continued to grow.",
        ],
      },
    ],
    technologies: [
      "1Password",
      "Google Workspace SSO",
      "Cloudflare Access",
      "MFA",
      "AWS IAM",
      "Audit logging",
    ],
    relatedSlugs: [
      "devops-deployment-infrastructure",
      "crm-data-consolidation",
      "client-project-management-portal",
    ],
    deliverables: [
      "Full access inventory and threat map",
      "Identity management architecture",
      "MFA implementation across critical systems",
      "Password manager deployment",
      "Formal offboarding checklist",
      "Ongoing security monitoring setup",
    ],
    nextSlug: "devops-deployment-infrastructure",
    seoTitle: "Security Architecture Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches strengthening a growing business's security architecture — access audits, identity management, MFA, and least-privilege design.",
    ogTitle: "Strengthening Security Architecture — Ceasiun Case Study",
    ogDescription:
      "A technology business had grown faster than its security posture. This case study covers the access audit, architecture, and phased implementation.",
  },

  {
    id: "cs-09",
    slug: "devops-deployment-infrastructure",
    title: "Improving Deployment Reliability Through a Modern DevOps Infrastructure",
    shortTitle: "DevOps Deployment Infrastructure",
    industry: "Software / SaaS",
    serviceCategory: "DevOps",
    clientIndustry: "Software / SaaS",
    services: ["DevOps", "Managed Technology Services"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "software",
    summary:
      "A SaaS startup was deploying by SSH-ing into production servers and running commands by hand. Every deployment was a risk, environment differences caused unexplained bugs, and there was no path to rollback.",
    problem:
      "Manual deployments caused fear, environment drift caused bugs, and production incidents had no structured response process.",
    approach:
      "Introduced containerisation, a CI/CD pipeline, staging environments, and monitoring — transforming deployments from high-stakes manual operations to routine automated processes.",
    result:
      "Deployments became confident, automated, and reversible. Incidents were caught by monitoring before customers reported them. The engineering team could ship faster without increasing risk.",
    is_visible: true,
    featured: false,
    heroTagline: "If your team is afraid to deploy on a Friday, something is wrong.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A SaaS Startup Running on Manual Deployments",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A software-as-a-service startup had built a functional product and was growing its user base steadily. The engineering team of four was competent and productive, but their deployment process hadn't been updated since the early days when speed was everything and process was an afterthought.",
          "Deployments were performed by one specific team member — the only person who knew all the steps — by SSHing into the production server and running a sequence of commands that existed in a personal Notion document. If that person was unavailable, deployments couldn't happen. If a deployment had a problem, there was no documented rollback procedure.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Risk That Accumulates With Every Manual Step",
        body: [
          "Manual deployment processes fail in ways that automated ones don't. A missed environment variable, a command run in the wrong order, a dependency version that differs between local and production — these are the categories of error that manual processes are most susceptible to, because there is no system enforcing consistency. The startup had experienced two incidents caused by exactly these scenarios.",
          "Beyond the incident risk, the process created a bottleneck: releases could only happen when the right person was available and prepared to accept the stress of a manual deployment. This slowed the pace of iteration and created a cultural aversion to deploying, which paradoxically increased risk by making releases larger and less frequent.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Failure Mode Analysis Before Process Design",
        body: [
          "We began by understanding the full deployment process end-to-end: not the ideal process as it was supposed to work, but the actual process as it was being executed. We documented every step, every environment variable, every dependency, and every failure mode that the team could recall from past incidents.",
          "This analysis identified three categories of risk: environment inconsistency between local development and production, manual human error in the deployment sequence, and absence of rollback capability when deployments went wrong. Each category required a different technical response.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "Containers, Pipelines, and Staging Environments",
        body: [
          "We containerised the application using Docker, which addressed the environment inconsistency problem at its root: the same container image ran in development, in staging, and in production. Any configuration that differed between environments was handled through environment variables injected at runtime, not through different codebases.",
          "A GitHub Actions CI/CD pipeline was configured to run tests automatically on every pull request and to deploy automatically to the staging environment on merge to the main branch. Production deployments required a deliberate trigger — a tag or a manual approval step — ensuring that nothing reached production accidentally. Rollback was implemented as a one-command operation that redeployed the previous container image.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Monitoring, Logging, and Alerting as Non-Optional Components",
        body: [
          "Infrastructure without monitoring is infrastructure where problems are discovered by customers rather than by the team. We integrated application performance monitoring and structured logging, with alerts configured for error rate spikes, slow response times, and infrastructure anomalies. The alerting was tuned carefully to avoid noise — alert fatigue is a real failure mode in monitoring systems.",
          "Operational documentation was written to accompany every technical component: how to deploy, how to roll back, how to investigate an alert, and who is responsible for what. This documentation was stored in the team's knowledge base rather than any individual's notes.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Deployments as Routine Events Rather Than High-Stakes Operations",
        body: [
          "Following the implementation, any engineer on the team could trigger a production deployment using the same automated process, with the same outcome every time. The dependency on a single person with private knowledge was eliminated. Deployments became smaller and more frequent, which is a meaningful risk reduction: smaller changes are easier to understand, easier to test, and easier to roll back.",
          "The monitoring infrastructure caught two incidents in the first month that the team was able to address before they affected users. These incidents would previously have been discovered via customer support tickets.",
        ],
      },
    ],
    technologies: [
      "Docker",
      "GitHub Actions",
      "Kubernetes",
      "Cloudflare Workers",
      "Sentry",
      "Datadog",
      "Terraform",
    ],
    relatedSlugs: [
      "security-architecture-strengthening",
      "logistics-saas-platform",
      "client-project-management-portal",
    ],
    deliverables: [
      "Docker containerisation",
      "GitHub Actions CI/CD pipeline",
      "Staging environment",
      "One-command rollback capability",
      "Application monitoring and alerting",
      "Operational documentation",
    ],
    nextSlug: "offline-mobile-app-field-operations",
    seoTitle: "DevOps Deployment Infrastructure Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches modernising deployment infrastructure — containerisation, CI/CD pipelines, staging environments, monitoring, and rollback capability.",
    ogTitle: "Modern DevOps Deployment Infrastructure — Ceasiun Case Study",
    ogDescription:
      "A SaaS startup deploying manually to production needed automated, reliable deployments. This case study covers the CI/CD architecture and outcome.",
  },

  {
    id: "cs-10",
    slug: "offline-mobile-app-field-operations",
    title: "Developing an Offline-Capable Mobile Application for Field Operations",
    shortTitle: "Offline Field Operations App",
    industry: "Field Services / Operations",
    serviceCategory: "React Native Development",
    clientIndustry: "Field Services",
    services: [
      "React Native Development",
      "iOS App Development",
      "Android App Development",
    ],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "software",
    summary:
      "A field services company needed a mobile application for technicians working in locations with unreliable internet — where existing tools simply stopped working the moment connectivity dropped.",
    problem:
      "Technicians couldn't access work orders, complete forms, or update job status when connectivity was poor — which was exactly when they most needed the app to work.",
    approach:
      "Built an offline-first React Native application with local data persistence, background synchronisation, and conflict resolution logic.",
    result:
      "Technicians could work normally without connectivity, with all data synchronised automatically when connection was restored — no manual reconciliation required.",
    is_visible: true,
    featured: false,
    heroTagline: "An app that stops working in the field isn't a field app.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "Field Technicians Working Where the Network Doesn't Reach",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A field services company deployed technicians to customer sites for installation, maintenance, and inspection work. Many of these sites — industrial premises, remote locations, basements, and large commercial buildings — had poor or no mobile data connectivity. The company had invested in a mobile application for job management, but technicians had largely stopped using it because it was unreliable in the field.",
          "The result was a regression to paper: technicians carried printed work orders, completed paper forms on site, and manually re-entered data back at the office. This created delays in job status visibility, frequent transcription errors, and a process that required significant back-office administrative time.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Offline-First Is a Different Architecture, Not an Add-On Feature",
        body: [
          "Many mobile applications treat offline capability as an afterthought: the app works online, and an offline mode is added to handle the edge case of lost connectivity. This approach produces applications that degrade ungracefully — the user loses functionality gradually and unpredictably, without clear indication of what works and what doesn't.",
          "A properly offline-first application inverts this design: the app works against a local data store as its primary operation, and connectivity is used to synchronise that local store with the server. The key technical challenges are defining what data to cache locally, how to handle writes that happen on a device before they reach the server, and what to do when two devices have modified the same record offline.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Connectivity Mapping and Data Access Pattern Analysis",
        body: [
          "We began by mapping the connectivity conditions technicians actually encountered: which sites reliably had signal, which were intermittent, and which were essentially always offline. We also analysed what data each technician needed during a typical job: work order details, customer history, inspection checklists, photo capture, and form submission.",
          "This analysis defined the local cache requirements: not every piece of data the system held needed to be on-device, but the subset required for a technician's day needed to be available offline with confidence. We also identified the write patterns: a technician might update a job status, complete a form, and add photos during a site visit — these writes needed to queue locally and sync reliably when connectivity returned.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "SQLite Local Store with Background Sync and Conflict Resolution",
        body: [
          "We built the application using React Native with SQLite as the local data store. Work orders and customer data were pre-fetched to the device at the start of each day based on the technician's assigned jobs. During the working day, all reads and writes operated against the local store regardless of connectivity — the technician's experience was identical whether they had signal or not.",
          "Background synchronisation ran continuously when connectivity was available, uploading queued writes and refreshing cached data. Conflict resolution logic handled the scenario where two technicians had updated the same record offline — the resolution strategy differed by field type, with status updates taking the latest change and form fields flagging conflicts for dispatcher review.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Authentication, Push Notifications, and Role-Based Functionality",
        body: [
          "Authentication used a long-lived token strategy suited to offline operation: once a technician authenticated with valid credentials, their session persisted through connectivity gaps without requiring re-login. Token refresh happened in the background when connectivity allowed.",
          "Push notifications handled assignment delivery — when a dispatcher added an urgent job to a technician's queue, a notification fired when the device had connectivity. Role-based logic ensured technicians only saw their own jobs and customer data, while supervisors had access to their whole team's status across all active jobs.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Reliable Field Operations Regardless of Connectivity",
        body: [
          "Technicians adopted the application fully because it worked the same way at an office with strong WiFi and at an industrial site with no signal. The paper process was retired. Job status became visible to dispatch as soon as a technician's device reconnected, reducing the lag between work completion and system update from hours to seconds.",
          "The company gained accurate, timestamped records of every job completion, inspection result, and status update. These records supported billing, customer dispute resolution, and operational performance analysis in ways that paper forms never could.",
        ],
      },
    ],
    technologies: [
      "React Native",
      "Expo",
      "SQLite",
      "React Query",
      "Background Sync",
      "Push notifications",
      "JWT auth",
    ],
    relatedSlugs: [
      "logistics-saas-platform",
      "devops-deployment-infrastructure",
      "crm-data-consolidation",
    ],
    deliverables: [
      "Offline-first React Native app (iOS & Android)",
      "SQLite local data store",
      "Background synchronisation engine",
      "Conflict resolution system",
      "Role-based access control",
      "Push notification delivery",
    ],
    nextSlug: "brand-digital-presence-consolidation",
    seoTitle: "Offline Mobile App Field Operations Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches offline-first React Native mobile app development — local data persistence, background sync, conflict resolution, and field operations.",
    ogTitle: "Offline-First Field Operations Mobile App — Ceasiun Case Study",
    ogDescription:
      "A field services company needed a mobile app that worked without connectivity. This case study covers the offline-first architecture and outcome.",
  },

  {
    id: "cs-11",
    slug: "brand-digital-presence-consolidation",
    title: "Building a Consistent Brand and Digital Presence Across Multiple Channels",
    shortTitle: "Brand & Digital Presence",
    industry: "Retail / Consumer Business",
    serviceCategory: "Branding & Brand Identity",
    clientIndustry: "Retail",
    services: [
      "Branding & Brand Identity",
      "Social Media Management",
      "Website Development",
    ],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "branding",
    summary:
      "A consumer retail business had evolved its visual identity informally over three years, ending up with inconsistent logos, incompatible colours, and different brand personalities across its website and social platforms.",
    problem:
      "The brand didn't feel like a coherent business — it felt like different people had made different design decisions in isolation, which undermined customer trust.",
    approach:
      "Conducted a brand audit, developed a consolidated brand system, and deployed it systematically across all digital touchpoints.",
    result:
      "The brand presented consistently across the website, Instagram, and packaging — with a Figma brand book that enabled the team to maintain consistency independently.",
    is_visible: true,
    featured: false,
    heroTagline: "A brand is a promise. Inconsistency is a broken promise.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A Retail Brand Whose Visuals Had Evolved Without Direction",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A consumer retail business selling premium lifestyle products had grown primarily through Instagram over its first two years. The brand had been created by its founder using Canva and stock assets, with updates made whenever something needed refreshing rather than as part of a deliberate visual strategy. By the time the business had grown to the point of taking branding seriously, it had accumulated three different logo variants, two incompatible colour palettes, and an Instagram presence that looked markedly different from the website.",
          "The inconsistency was noticed by customers. Reviews occasionally mentioned confusion about whether the website and Instagram account were the same brand. The founder's instinct — that the brand needed to be consolidated before the business could grow further — was correct.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Consolidation Without Losing What Was Working",
        body: [
          "Brand consolidation projects carry a specific risk: in the process of imposing consistency, you can lose the character and energy that made the brand resonate with its audience in the first place. The Instagram presence had genuine warmth and authenticity despite its visual inconsistency. Any new brand system needed to preserve those qualities while adding the structure and professionalism that the business required.",
          "There was also a practical constraint: the marketing was run by a small team who weren't designers. The brand system had to be simple enough to apply correctly without specialist design knowledge. A twenty-page brand book with complex rules would not be followed; a focused system with clear examples would be.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Brand Audit Across Every Customer Touchpoint",
        body: [
          "We began with a systematic audit of every digital touchpoint: the website, Instagram, Facebook, the email newsletter template, and the product packaging. For each, we documented the current logo usage, colours, typography, and tone of voice. This audit made the inconsistencies visible in a structured way and helped the founder see the problem through the eyes of a new customer encountering the brand across different channels.",
          "We also reviewed the audience's response to different content types on Instagram, identifying which visual and tone-of-voice approaches correlated with engagement. This gave us evidence-based input into the character elements of the brand that were worth preserving.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "A Brand System Built for a Small Team",
        body: [
          "We developed a consolidated brand identity: a single refined logo with defined usage rules, a primary and secondary colour palette with WCAG-compliant contrast ratios, two typefaces with a clear hierarchy between them, and an image style guide. The system was designed around simplicity — every element had a specific use case, nothing was left ambiguous.",
          "Social media templates were created in Canva — not Figma — because the team used Canva for their daily content and would actually open it. Each template was locked so that only text and images could be changed, preventing accidental deviations from the brand system.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Phased Rollout Starting with the Website",
        body: [
          "The website was updated first because it was the highest-authority brand touchpoint — the place most likely to be seen by a customer who had encountered the brand elsewhere and wanted to verify its legitimacy. The updated branding established the visual benchmark against which everything else would be aligned.",
          "Instagram content was transitioned gradually rather than through a sudden change. New posts used the new system, with older content remaining in the archive. The newsletter template was updated at the next send. Physical packaging updates were planned on a production timeline that aligned with the next print run.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Visual Coherence That Earns Credibility",
        body: [
          "Following the rollout, the brand presented consistently across all digital channels. Customers encountering the brand on Instagram and then visiting the website recognised it as the same business. The design system was documented clearly enough that the team could add new content types — a podcast cover, a new product range — without requiring external design input for every decision.",
          "Brand consistency is not a cosmetic concern for consumer businesses: it directly affects the perception of quality and trustworthiness that determines whether a customer feels comfortable making a purchase. A brand that looks like it has its act together suggests a business that has its act together.",
        ],
      },
    ],
    technologies: [
      "Figma",
      "Canva",
      "Adobe Illustrator",
      "Next.js",
      "CSS design system",
      "WCAG contrast tools",
    ],
    relatedSlugs: [
      "b2b-digital-platform",
      "multi-location-lead-generation",
      "seo-infrastructure-recovery",
    ],
    deliverables: [
      "Consolidated logo suite with usage rules",
      "Primary and secondary colour palette",
      "Typography hierarchy system",
      "Social media template library (Canva)",
      "Brand guidelines document (Figma)",
      "Website brand implementation",
    ],
    nextSlug: "b2b-digital-platform",
    seoTitle: "Brand & Digital Presence Consolidation Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches building a consistent digital brand identity — logo systems, colour palettes, social templates, and cross-channel consistency.",
    ogTitle: "Brand Consolidation & Digital Presence — Ceasiun Case Study",
    ogDescription:
      "A retail brand with inconsistent visuals across channels needed a coherent identity system. This case study covers the audit, design, and rollout.",
  },

  {
    id: "cs-12",
    slug: "b2b-digital-platform",
    title: "Designing a High-Performance Digital Platform for a Complex B2B Business",
    shortTitle: "B2B Digital Platform",
    industry: "B2B / Enterprise Services",
    serviceCategory: "Website Development",
    clientIndustry: "B2B / Enterprise",
    services: ["Website Development", "SEO"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "software",
    summary:
      "A B2B services company offering multiple specialised services was struggling to communicate its value proposition online — visitors couldn't understand what the company did or whether it was relevant to their need.",
    problem:
      "The website's information architecture didn't match how buyers thought about the problem — leading to high bounce rates and low-quality enquiry volumes.",
    approach:
      "Rebuilt the website architecture around buyer journeys and service categories, with conversion-focused UX and SEO-optimised page structures.",
    result:
      "Visitors could orient themselves quickly, find the right service, and reach the right enquiry path — with better-qualified leads reaching the sales team.",
    is_visible: true,
    featured: false,
    heroTagline: "If visitors can't understand what you do in ten seconds, they won't stay to find out.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A Complex B2B Business with a Website That Didn't Explain It",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "An enterprise services company offered seven distinct service lines to clients in three different sectors. Each service line had its own delivery methodology, pricing model, and target buyer profile. The company was well-regarded within its industry and won most of the business it was referred to — but the website was generating almost no inbound enquiries.",
          "When we reviewed the site, the problem was immediate: the homepage described the company's history and stated its values but gave no concrete indication of what it actually did. Service pages existed but were titled with the company's internal names for its offerings rather than the vocabulary a buyer would use when searching for them. Navigation required a visitor to already know the company's service terminology to find the right page.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Communicating Complexity Without Oversimplifying",
        body: [
          "The genuine complexity of the business was both the problem and the constraint. Oversimplifying the website to 'we do X' would misrepresent the range and would alienate the sophisticated buyers who represented the company's highest-value clients. But a website that presented every nuance of every service line in full technical depth would lose visitors before they reached the information relevant to them.",
          "The design challenge was to create a clear entry path for different buyer types — a first-time visitor with a general business problem, a returning visitor who already knew the company and needed a specific service page, and an enterprise procurement team conducting detailed due diligence — without overwhelming any of them in their first encounter with the site.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Understanding the Buyer's Mental Model",
        body: [
          "We interviewed a sample of the company's existing clients, asking them to describe the problem they had come to the company with, in their own words, before they knew the company's service terminology. This produced the vocabulary and problem framing that actual buyers used — which was significantly different from the company's internal service names.",
          "We also analysed the search queries that were driving what little organic traffic existed, and examined competitor websites to understand how comparable companies structured their navigation and service descriptions. The goal was to understand the buyer's mental model and design the information architecture to match it.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "Information Architecture That Guides Rather Than Instructs",
        body: [
          "We restructured the website's information architecture around three entry points: by problem ('I need help with X'), by sector ('I work in Y industry'), and by specific service ('I know I need service Z'). Each path led to the same underlying service pages, but the navigation respected different levels of buyer knowledge.",
          "Service pages were rebuilt to open with a clear statement of the problem the service solved, written in buyer language. The company's methodology and differentiation were explained in context, after the visitor had confirmed the page was relevant to their need. Every service page ended with a qualified enquiry form that asked enough contextual questions to route the submission to the right person.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Technical Performance and SEO Structure",
        body: [
          "The rebuilt website was developed on Next.js with static generation for all service and content pages, giving fast initial load times and excellent Core Web Vitals. All pages received unique, buyer-language SEO titles and meta descriptions. Structured data was added for the organisation and service pages, and an XML sitemap ensured all pages were included in search engine indexing.",
          "Page load performance was treated as a business requirement rather than a technical preference: a slow page communicates incompetence before the visitor has read a word. Image optimisation, font loading strategy, and JavaScript bundle management were all reviewed as part of the build.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "A Website That Does Sales Work on Behalf of the Business",
        body: [
          "Following the relaunch, visitors spent longer on the site and followed more deliberate paths to service pages. Enquiry volume increased, and critically, the quality of enquiries improved — buyers were arriving at the contact form with a clearer understanding of which service they needed and why, reducing the qualification work required from the sales team.",
          "A B2B website is not a brochure — it is the first salesperson a prospect encounters. If that encounter doesn't communicate competence, relevance, and trustworthiness quickly, the prospect will seek that confidence from a competitor.",
        ],
      },
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "PostgreSQL",
      "Cloudflare Workers",
      "Schema.org",
      "Core Web Vitals",
    ],
    relatedSlugs: [
      "website-performance-conversion",
      "seo-infrastructure-recovery",
      "marketing-attribution-fix",
    ],
    deliverables: [
      "Rebuilt website information architecture",
      "Buyer-journey-oriented navigation",
      "Service page content and structure",
      "Lead capture and routing system",
      "Schema.org structured data",
      "SEO metadata framework",
    ],
    nextSlug: "multi-location-lead-generation",
    seoTitle: "B2B Digital Platform Design Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches designing digital platforms for complex B2B businesses — information architecture, buyer journey mapping, conversion-focused UX.",
    ogTitle: "High-Performance B2B Digital Platform — Ceasiun Case Study",
    ogDescription:
      "A B2B company whose website didn't communicate its value needed a rebuilt digital platform. This case study covers the architecture and outcome.",
  },

  {
    id: "cs-13",
    slug: "multi-location-lead-generation",
    title: "Creating a Multi-Location Digital Lead Generation Infrastructure",
    shortTitle: "Multi-Location Lead Generation",
    industry: "Local Business / Multi-Location Services",
    serviceCategory: "SEO",
    clientIndustry: "Local Business",
    services: ["Website Development", "SEO", "Digital Marketing"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "marketing",
    summary:
      "A service business operating across multiple cities had a single generic website that couldn't rank for local searches or route leads to the right location.",
    problem:
      "The business was invisible in local search for every city it operated in, and leads that did come through the website often reached the wrong team.",
    approach:
      "Built a scalable location page architecture with local SEO optimisation, structured data, and centralised lead routing to the correct branch.",
    result:
      "Each location gained dedicated search visibility, leads were automatically routed to the correct team, and the marketing infrastructure could be extended to new locations without bespoke development.",
    is_visible: true,
    featured: false,
    heroTagline: "Local businesses need local visibility — not a national website.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A Multi-Location Business with No Local Online Presence",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A service business had expanded from one location to six city-based branches over four years. Each branch had its own manager and team, served a local customer base, and operated largely independently. But the digital presence had not kept pace with the operational expansion: there was one website, one phone number, and one enquiry form that directed all submissions to a central inbox with no routing logic.",
          "The local search problem was significant. When a potential customer in any of the six cities searched for the type of service the business provided, the website rarely appeared — because a single generic location page couldn't compete with local businesses that had pages specifically optimised for each city.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Scaling Local Presence Without Creating Six Separate Websites",
        body: [
          "One response to this problem is to build separate websites for each location — but this creates a maintenance nightmare, splits any domain authority the main site has accumulated, and requires duplicated effort for every piece of content that is relevant to all locations. The better approach is a single website with a scalable location page architecture that can serve all branches from one codebase.",
          "The challenge is that Google's criteria for local search relevance require pages to be genuinely specific to each location — not simply copies of a template with the city name replaced. Each location page needed real local content: the address, the team, the specific services offered at that branch, and locally relevant context.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Local Search Audit and Competitive Analysis",
        body: [
          "We conducted a local search audit for each city, identifying which queries potential customers were using and which competitors were appearing for them. We also audited the existing Google Business Profile presence: some branches had unclaimed profiles, some had incorrect information, and none had the kind of detailed attributes that help search engines match a business to specific local queries.",
          "Lead routing was analysed by reviewing three months of historical enquiries. We mapped the percentage of enquiries that had reached the wrong team and the resulting resolution time, establishing a baseline for the routing improvement.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "A Location Page Architecture Built for Scale",
        body: [
          "We designed a location page architecture using dynamic routing: a data structure held the unique information for each branch — address, service area, team details, specific services, and local copy — and the page template rendered this information in a consistent structure. Adding a new branch required only adding a new data entry, not custom development.",
          "Each location page included LocalBusiness schema markup with accurate NAP (name, address, phone) data, embedded Google Maps, and locally-specific service descriptions. The enquiry form on each location page submitted to a routing endpoint that directed the lead to the correct branch inbox based on the page it was submitted from.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Google Business Profile Optimisation and Citation Consistency",
        body: [
          "We claimed and optimised the Google Business Profile for each branch: standardised business names, accurate addresses and phone numbers, correct business categories, and completed service menus. NAP consistency was verified across the main data sources Google uses for local authority signals.",
          "Each location page was submitted to the XML sitemap with correct location-specific metadata. We also set up UTM tracking on location-specific campaigns so that lead attribution could be tied to specific locations and channels.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Local Visibility and Correct Lead Routing",
        body: [
          "Following the implementation, each location gained search visibility for city-specific queries it had been absent from before. Leads submitted through the website were routed correctly to the relevant branch team, eliminating the category of miscommunication where a customer had been in conversation with the wrong office.",
          "The scalable architecture meant that when the business opened a seventh location, the digital presence was live within a day of the branch data being added — rather than requiring a bespoke web development engagement for each new branch.",
        ],
      },
    ],
    technologies: [
      "Next.js",
      "Google My Business API",
      "Schema.org LocalBusiness",
      "PostgreSQL",
      "Cloudflare Workers",
      "Dynamic routing",
    ],
    relatedSlugs: [
      "seo-infrastructure-recovery",
      "b2b-digital-platform",
      "crm-data-consolidation",
    ],
    deliverables: [
      "Scalable location page architecture",
      "Location-specific schema markup",
      "Google Business Profile optimisation",
      "Centralised lead routing system",
      "Location-based UTM tracking",
      "XML sitemap with location metadata",
    ],
    nextSlug: "website-performance-conversion",
    seoTitle: "Multi-Location Lead Generation Infrastructure Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches building multi-location lead generation — scalable location pages, local SEO, structured data, and centralised lead routing.",
    ogTitle: "Multi-Location Digital Lead Generation — Ceasiun Case Study",
    ogDescription:
      "A six-branch service business was invisible in local search with no lead routing. This case study covers the location page architecture and outcome.",
  },

  {
    id: "cs-14",
    slug: "website-performance-conversion",
    title: "Solving Website Performance and Conversion Problems at the Infrastructure Level",
    shortTitle: "Performance & Conversion Optimisation",
    industry: "E-commerce / Digital Services",
    serviceCategory: "Website Development",
    clientIndustry: "E-commerce",
    services: ["Website Development", "E-commerce Development"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "software",
    summary:
      "A digital services website was suffering from slow loading, poor mobile experience, and friction in its core conversion flows — problems that were accumulating quietly in the background while affecting revenue.",
    problem:
      "Pages took over five seconds to become interactive on mobile, the checkout had unnecessary friction steps, and Core Web Vitals were failing across the board.",
    approach:
      "Profiled performance from the infrastructure up, identified the root causes of each bottleneck, and rebuilt the rendering strategy and asset delivery.",
    result:
      "LCP dropped below two seconds, CLS reached zero, and the conversion funnel was simplified without removing any necessary step.",
    is_visible: true,
    featured: false,
    heroTagline: "Every second of loading time is customers leaving.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "A Website That Looked Good but Performed Poorly",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A digital services company had invested in a visually polished website built by a design-focused agency. The design was strong, the content was well-written, and the brand was well-represented. But conversion rates were lower than industry benchmarks, mobile bounce rates were high, and the sales team reported that prospects who had visited the website before enquiring often mentioned that it felt slow.",
          "When we ran an initial diagnostic, the numbers confirmed what the feedback was suggesting: LCP over five seconds on mobile, Total Blocking Time exceeding three seconds, and a Cumulative Layout Shift that was causing visible content jumps as the page loaded. These weren't minor performance issues — they were fundamental problems with how the page was being delivered.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Performance Problems That Multiply Each Other",
        body: [
          "Website performance problems rarely have a single cause. The five-second LCP was the product of several compounding factors: unoptimised hero images delivered without responsive sizing, a JavaScript bundle that included libraries for features not used on the homepage, web fonts loaded synchronously without fallback configuration, and a hosting configuration without proper CDN coverage.",
          "The conversion funnel analysis revealed a separate but related problem: the primary call-to-action flow required visitors to pass through three pages before reaching the form. Analytics data showed significant drop-off at the second page — a step that, on closer inspection, didn't add any information the form couldn't collect on the same page.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Profiling from the Network Level Up",
        body: [
          "We used Lighthouse and WebPageTest to capture detailed performance profiles from multiple network conditions and device types. The network waterfall chart was particularly revealing: a seven-second load sequence where the first four seconds were consumed by sequential resource requests that could have been parallelised.",
          "JavaScript bundle analysis showed that the homepage was loading several hundred kilobytes of dashboard code that was only needed in the authenticated application area. This was an architectural issue — the build configuration wasn't code-splitting effectively, and authenticated-only code was being included in the public-facing bundle.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "A Performance Budget and Infrastructure Rebuild",
        body: [
          "We set a performance budget as the first step: specific target metrics for LCP, TBT, and CLS that the rebuilt site would need to meet before launch. Having explicit targets kept every technical decision anchored to measurable outcomes rather than vague improvement.",
          "Images were converted to WebP format with responsive srcset attributes, served via Cloudflare's image resizing capabilities. The JavaScript bundle was split to exclude application code from public pages. Web fonts were loaded with font-display: swap and preloaded for critical typefaces. The CDN configuration was reviewed to ensure aggressive caching was applied to static assets.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Conversion Funnel Simplification and Mobile UX",
        body: [
          "The conversion funnel was simplified from three steps to one: the intermediate page was merged into the final form, which was given a conversational multi-step layout that collected information progressively rather than presenting all fields simultaneously. This reduced the cognitive load and eliminated the intermediate drop-off point.",
          "Mobile-specific UX improvements addressed tap target sizes, form field spacing, and keyboard behaviour on mobile devices. These details are frequently overlooked in desktop-first design processes but are significant on mobile, where the interaction model is fundamentally different.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Infrastructure That Earns the Visitor's Time",
        body: [
          "Following the rebuild, Lighthouse scores improved across all Core Web Vitals. LCP dropped below two seconds on mobile, TBT was reduced significantly through code splitting, and CLS reached zero through proper image dimension declarations and stable layout composition.",
          "The connection between performance and conversion is not coincidental — it reflects the fact that a visitor's first impression of a business is now often formed through the experience of loading its website. A slow website communicates that the business doesn't value its visitors' time, regardless of how good the content is once it finally appears.",
        ],
      },
    ],
    technologies: [
      "Next.js",
      "Lighthouse",
      "WebPageTest",
      "Cloudflare CDN",
      "WebP images",
      "Code splitting",
      "Core Web Vitals",
    ],
    relatedSlugs: [
      "ecommerce-payment-infrastructure",
      "b2b-digital-platform",
      "seo-infrastructure-recovery",
    ],
    deliverables: [
      "Performance audit and profiling report",
      "Image optimisation pipeline",
      "JavaScript bundle splitting",
      "CDN caching configuration",
      "Simplified conversion funnel",
      "Core Web Vitals monitoring",
    ],
    nextSlug: "client-project-management-portal",
    seoTitle: "Website Performance & Conversion Optimisation Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches fixing website performance and conversion problems — Core Web Vitals, bundle optimisation, CDN, and funnel simplification.",
    ogTitle: "Website Performance & Conversion Optimisation — Ceasiun Case Study",
    ogDescription:
      "A slow website with high mobile bounce rates needed performance engineering. This case study covers the profiling, rebuild, and outcome.",
  },

  {
    id: "cs-15",
    slug: "client-project-management-portal",
    title: "Building a Centralized Client and Project Management Portal",
    shortTitle: "Client Project Portal",
    industry: "Agencies / Professional Services",
    serviceCategory: "SaaS Development",
    clientIndustry: "Professional Services",
    services: ["Custom Software Development", "SaaS Development"],
    projectType: "Concept Case Study",
    status: "concept",
    discipline: "software",
    summary:
      "A digital agency was managing all client communication through email and WhatsApp, with project status, documents, and invoices scattered across disconnected tools.",
    problem:
      "Clients were frustrated by opacity — they couldn't see what was happening with their projects without calling, and the agency was spending hours each week in status update conversations.",
    approach:
      "Built a client portal with authenticated access to project timelines, documents, invoices, and a structured communication thread — all in one place.",
    result:
      "Clients could check project status at any time without contacting the agency. Project managers spent less time on status communications and more time on delivery.",
    is_visible: true,
    featured: false,
    heroTagline: "A client who can't see the work doesn't feel confident in it.",
    sections: [
      {
        id: "s1",
        label: "01 — Business Context",
        heading: "An Agency Running on Email Threads and WhatsApp Groups",
        body: [
          "Illustrative case study: This scenario demonstrates Ceasiun's approach to solving a realistic business and technology challenge. It is not presented as a verified client engagement.",
          "A digital agency managing twelve active client projects was conducting all client communication through email and a WhatsApp group per client. Project files lived in Google Drive folders organised inconsistently by project manager. Invoices were sent as PDF attachments through email and tracked in a separate spreadsheet. There was no single place where a client could see all of these things together.",
          "The agency's project managers were each spending several hours per week on status update calls and messages — conversations that existed not because there was anything substantive to discuss but because clients had no independent way to check their project's progress.",
        ],
      },
      {
        id: "s2",
        label: "02 — The Challenge",
        heading: "Client Confidence Requires Visible Progress",
        body: [
          "The agency had a good delivery track record — projects generally shipped on time and to quality. But client satisfaction didn't always reflect delivery quality because the experience of being a client was characterised by uncertainty. When you can't see what's happening with a project you've paid for, you fill that uncertainty with anxiety rather than confidence.",
          "An existing project management tool (Asana) was used internally but had not been extended to clients because the internal task structures weren't suitable for external sharing. Clients didn't need to see internal sub-tasks and development notes — they needed a simplified, relevant view of project status, deliverables, and upcoming milestones.",
        ],
      },
      {
        id: "s3",
        label: "03 — Investigation",
        heading: "Friction Mapping the Client Experience",
        body: [
          "We conducted short interviews with five active clients, asking them to describe the experience of working with the agency from their perspective. The consistent theme was not dissatisfaction with the work but with communication — specifically, the need to reach out to find out what was happening, and the occasional lag before receiving a response.",
          "We also mapped the agency's internal communication load: how many status update messages were sent per client per week, how long invoice-related conversations typically ran, and what percentage of project manager time was spent on communication rather than delivery management. The numbers were higher than the team had realised.",
        ],
      },
      {
        id: "s4",
        label: "04 — The Solution",
        heading: "A Dedicated Client-Facing Portal with Role-Based Access",
        body: [
          "We built a client portal where each client accessed their own authenticated workspace containing: a project status view with current phase and upcoming milestones, a document library with version-controlled access to deliverables, an invoice history with payment status, and a structured message thread for formal project communication.",
          "Role-based access controlled what each user could see: clients saw only their own projects and documents; project managers saw their client portfolio; agency administrators had full visibility across all accounts. Document sharing through the portal replaced email attachment chains and eliminated the problem of clients working from outdated file versions.",
        ],
      },
      {
        id: "s5",
        label: "05 — Implementation",
        heading: "Authentication, Notifications, and Administrative Tools",
        body: [
          "Client authentication was implemented using secure invite-based onboarding: clients received an invitation link that created their account and connected them to their project. Magic link authentication was available as an alternative to password-based login to reduce friction for clients who might use the portal infrequently.",
          "Automated email notifications were triggered at key project milestones: when a new deliverable was uploaded, when an invoice was issued, and when the project phase advanced. These notifications reduced the need for the agency to send manual updates while ensuring clients were kept informed of progress.",
        ],
      },
      {
        id: "s6",
        label: "06 — Outcome",
        heading: "Transparency as a Competitive Differentiator",
        body: [
          "Following the portal launch, inbound status inquiry messages dropped substantially. Clients used the portal to check project status at their own pace rather than contacting their project manager. Invoice-related back-and-forth was reduced because clients could see the invoice history and payment status in context.",
          "The less obvious benefit was to the agency's positioning: a professional client portal communicates a level of operational maturity that differentiates an agency from competitors running the same processes through email. Clients who can trust that the work is being managed carefully are more likely to provide referrals and engage for follow-on projects.",
        ],
      },
    ],
    technologies: [
      "Next.js",
      "PostgreSQL",
      "Prisma",
      "Magic link auth",
      "AWS S3",
      "Role-based access control",
      "Email notifications",
    ],
    relatedSlugs: [
      "logistics-saas-platform",
      "crm-data-consolidation",
      "devops-deployment-infrastructure",
    ],
    deliverables: [
      "Authenticated client workspace",
      "Project status and milestone tracking",
      "Document library with version control",
      "Invoice history and payment status",
      "Structured message thread system",
      "Admin management interface",
    ],
    nextSlug: "ecommerce-payment-infrastructure",
    seoTitle: "Client Project Management Portal Case Study — Ceasiun",
    seoDescription:
      "How Ceasiun approaches building client project portals — authenticated access, project timelines, document management, invoicing, and role-based permissions.",
    ogTitle: "Client & Project Management Portal — Ceasiun Case Study",
    ogDescription:
      "An agency managing clients through email and WhatsApp needed a centralised portal. This case study covers the portal architecture and outcome.",
  },
];
