import dotenv from "dotenv";
import pg from "pg";

dotenv.config({ path: ".env.local" });
dotenv.config();

if (process.env.NODE_ENV === "production") {
    throw new Error("Demo projects can only be seeded outside production.");
}

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");
const databaseHost = new URL(connectionString).hostname;
if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(databaseHost)) {
    throw new Error(
        "Demo project seeding is restricted to a localhost database.",
    );
}

const project = (id, name, organization, status, createdAt, services) => ({
    id,
    name,
    organization,
    status,
    createdAt: new Date(createdAt),
    services: services.map((service) => ({
        ...service,
        fields: service.fields ?? {},
    })),
});

const demoProjects = [
    project(
        "demo_project_in_progress_01",
        "Maple Market Online Store",
        "Maple & Main Grocers",
        "In Progress",
        "2026-10-21T09:00:00.000Z",
        [
            {
                slug: "web-development",
                name: "Website Development",
                details:
                    "Build is underway. Product catalogue and checkout are in implementation; launch QA and payment gateway handover are still outstanding.",
                quotationCatalogId: "website",
                projectType: "E-commerce Website",
                fields: {
                    websiteType: "E-commerce Website",
                    technology: ["Shopify", "React"],
                    pages: 18,
                    responsive: true,
                    features: [
                        "Frontend development",
                        "Backend development",
                        "Payment gateway",
                        "Deployment",
                    ],
                },
            },
            {
                slug: "branding",
                name: "Brand Identity",
                details:
                    "Apply the approved visual direction to the storefront after the final brand guide is signed off.",
                quotationCatalogId: "branding",
                projectType: "Brand Identity",
                fields: {
                    deliverableTypes: [
                        "Brand Identity",
                        "Brand Guidelines",
                        "Color Palette",
                        "Typography",
                    ],
                    style: "Warm, produce-forward palette with clear accessibility contrast.",
                },
            },
        ],
    ),
    project(
        "demo_project_in_progress_02",
        "Stonegate Property Brand Refresh",
        "Stonegate Homes Group",
        "In Progress",
        "2026-10-28T10:30:00.000Z",
        [
            {
                slug: "branding",
                name: "Brand Identity",
                details:
                    "Brand strategy and visual system are in progress. Final guideline review and source file handover remain.",
                quotationCatalogId: "branding",
                projectType: "Brand Identity",
                fields: {
                    deliverableTypes: [
                        "Logo Design",
                        "Brand Identity",
                        "Brand Guidelines",
                        "Typography",
                    ],
                    style: "Contemporary residential identity using a calm stone and evergreen palette.",
                },
            },
            {
                slug: "design",
                name: "Graphic Designing",
                details:
                    "Property brochure layouts and listing templates are being designed against the new identity.",
            },
        ],
    ),
    project(
        "demo_project_in_progress_03",
        "LearnLoop Study Assistant",
        "LearnLoop Academy",
        "In Progress",
        "2026-11-03T08:15:00.000Z",
        [
            {
                slug: "automation",
                name: "AI / Automation",
                details:
                    "The assistant is being configured against approved course materials. Testing, staff review, and deployment are not complete.",
                quotationCatalogId: "ai_automation",
                projectType: "AI Chatbot",
                fields: {
                    aiType: "AI Chatbot",
                    channels: ["Website"],
                    knowledgeSource:
                        "Approved course catalog, study guides, and academy FAQs.",
                    provider: "OpenAI",
                    functionality:
                        "Answer course and enrollment questions, cite the supplied learning materials, and route uncertain requests to staff.",
                    integrations: ["Google Sheets", "Email"],
                    workflows: 3,
                    agentPurpose:
                        "Help prospective students find relevant courses.",
                    dataSources:
                        "Academy course pages and approved PDF study guides.",
                },
            },
        ],
    ),
    project(
        "demo_project_active_01",
        "Oak & Olive Restaurant Website",
        "Oak & Olive Kitchen",
        "Active",
        "2026-05-14T11:00:00.000Z",
        [
            {
                slug: "web-development",
                name: "Website Development",
                details:
                    "The restaurant website and online menu have been delivered and are in use. Initial implementation is complete.",
                quotationCatalogId: "website",
                projectType: "Business Website",
                fields: {
                    websiteType: "Business Website",
                    technology: ["Next.js"],
                    pages: 9,
                    responsive: true,
                    features: ["Frontend development", "Deployment"],
                },
            },
            {
                slug: "management",
                name: "Website Management",
                details:
                    "Ongoing monthly updates, uptime monitoring, backups, and menu/content changes remain active under the service contract.",
            },
        ],
    ),
    project(
        "demo_project_active_02",
        "MeridianOS Client Operations Portal",
        "Meridian Software Works",
        "Active",
        "2026-04-07T09:45:00.000Z",
        [
            {
                slug: "web-development",
                name: "Website Development",
                details:
                    "The client operations portal has been delivered and adopted by the support team. Initial build and handover are complete.",
                quotationCatalogId: "website",
                projectType: "Web Application",
                fields: {
                    websiteType: "Web Application",
                    technology: ["React", "Next.js"],
                    pages: 12,
                    responsive: true,
                    features: [
                        "Admin dashboard",
                        "Authentication",
                        "API integrations",
                        "Deployment",
                    ],
                },
            },
            {
                slug: "managed",
                name: "Managed Services",
                details:
                    "The ongoing operations agreement covers deployment support, monitoring, and monthly maintenance; the client relationship remains active.",
                quotationCatalogId: "devops",
                projectType: "Infrastructure Management",
                fields: {
                    serviceType: [
                        "Infrastructure Management",
                        "Monitoring",
                        "Backup Management",
                    ],
                    cloud: "AWS",
                    duration: "Monthly renewable service",
                    notes: "Production monitoring, release support, and scheduled maintenance.",
                },
            },
        ],
    ),
    project(
        "demo_project_active_03",
        "Verde Bowl Social Channel Management",
        "Verde Bowl Foods",
        "Active",
        "2026-07-01T12:00:00.000Z",
        [
            {
                slug: "social",
                name: "Social Media Management",
                details:
                    "Initial channel setup and content direction are complete. Monthly publishing, inbox moderation, and reporting continue.",
                quotationCatalogId: "social",
                projectType: "Monthly Management",
                fields: {
                    platforms: ["Instagram", "Facebook", "TikTok"],
                    posts: 12,
                    videos: 4,
                    calendar: true,
                    accountManagement: true,
                    reporting: true,
                },
            },
        ],
    ),
    project(
        "demo_project_archived_01",
        "Harborlight Realty Corporate Website",
        "Harborlight Realty Partners",
        "Archived",
        "2025-09-15T08:30:00.000Z",
        [
            {
                slug: "web-development",
                name: "Website Development",
                details:
                    "The property listings website was delivered, accepted, and handed over with documentation. The contracted work and support period have ended.",
                quotationCatalogId: "website",
                projectType: "Corporate Website",
                fields: {
                    websiteType: "Corporate Website",
                    technology: ["WordPress"],
                    pages: 14,
                    responsive: true,
                    features: [
                        "Frontend development",
                        "Database integration",
                        "Deployment",
                    ],
                },
            },
        ],
    ),
    project(
        "demo_project_archived_02",
        "Morrow Studio Visual Identity",
        "Morrow House Studio",
        "Archived",
        "2026-01-19T13:15:00.000Z",
        [
            {
                slug: "branding",
                name: "Brand Identity",
                details:
                    "All agreed identity concepts, final logo files, color palette, and brand guidelines were approved and handed over. No ongoing engagement remains.",
                quotationCatalogId: "branding",
                projectType: "Brand Guidelines",
                fields: {
                    deliverableTypes: [
                        "Logo Design",
                        "Brand Guidelines",
                        "Color Palette",
                        "Typography",
                    ],
                    style: "Editorial identity with a muted clay and ink palette.",
                },
            },
            {
                slug: "design",
                name: "Graphic Designing",
                details:
                    "The agreed launch graphics and stationery artwork were delivered with editable source files; the contract is complete.",
            },
        ],
    ),
    project(
        "demo_project_archived_03",
        "BrightPath Enrollment Campaign",
        "BrightPath Learning Centre",
        "Archived",
        "2026-03-02T07:45:00.000Z",
        [
            {
                slug: "marketing",
                name: "Digital Marketing",
                details:
                    "The agreed search and paid campaign setup, landing page recommendations, and final performance report were delivered. Campaign contract ended and no ongoing management is provided.",
            },
        ],
    ),
];

const client = new pg.Client({ connectionString });
await client.connect();
try {
    await client.query("BEGIN");
    for (const sample of demoProjects) {
        const existing = await client.query(
            "SELECT name, organization FROM team_project WHERE id = $1 FOR UPDATE",
            [sample.id],
        );
        if (
            existing.rows[0] &&
            (existing.rows[0].name !== sample.name ||
                existing.rows[0].organization !== sample.organization)
        ) {
            throw new Error(
                `Refusing to overwrite a non-demo project with id ${sample.id}.`,
            );
        }
        await client.query(
            'INSERT INTO team_project (id, name, organization, status, services, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5::jsonb, $6, $6) ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, organization = EXCLUDED.organization, status = EXCLUDED.status, services = EXCLUDED.services, "createdAt" = EXCLUDED."createdAt", "updatedAt" = EXCLUDED."updatedAt"',
            [
                sample.id,
                sample.name,
                sample.organization,
                sample.status,
                JSON.stringify(sample.services),
                sample.createdAt,
            ],
        );
    }
    const counts = await client.query(
        "SELECT status, COUNT(*)::int AS count FROM team_project WHERE id = ANY($1::text[]) GROUP BY status",
        [demoProjects.map((sample) => sample.id)],
    );
    const byStatus = Object.fromEntries(
        counts.rows.map((row) => [row.status, row.count]),
    );
    if (
        byStatus["In Progress"] !== 3 ||
        byStatus.Active !== 3 ||
        byStatus.Archived !== 3
    ) {
        throw new Error(
            "Demo project verification failed; expected three records per status.",
        );
    }
    await client.query("COMMIT");
    process.stdout.write(
        "Seeded 9 demo projects: 3 In Progress, 3 Active, 3 Archived.\n",
    );
} catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
} finally {
    await client.end();
}
