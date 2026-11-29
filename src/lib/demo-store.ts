export type DemoRecord = Record<string, unknown> & { id: string };
export type DemoData = {
    version: 1;
    generatedAt: string;
    employees: DemoRecord[];
    clients: DemoRecord[];
    contacts: DemoRecord[];
    inquiries: DemoRecord[];
    leads: DemoRecord[];
    followUps: DemoRecord[];
    projects: DemoRecord[];
    tasks: DemoRecord[];
    milestones: DemoRecord[];
    timeEntries: DemoRecord[];
    quotations: DemoRecord[];
    contracts: DemoRecord[];
    expenses: DemoRecord[];
    transactions: DemoRecord[];
    vendors: DemoRecord[];
    purchaseOrders: DemoRecord[];
    attendance: DemoRecord[];
    leaveRequests: DemoRecord[];
    payroll: DemoRecord[];
    calendarEvents: DemoRecord[];
    conversations: DemoRecord[];
    supportTickets: DemoRecord[];
    documents: DemoRecord[];
    assets: DemoRecord[];
    auditEvents: DemoRecord[];
    notifications: DemoRecord[];
};
const id = (n: number) =>
    `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const now = () => new Date().toISOString();
const employeeNames = [
    [
        "Ayesha Rahman",
        "Super Admin",
        "Executive Leadership",
        "Chief Executive Officer",
    ],
    ["Hammad Ali", "Admin", "Executive Leadership", "Operations Director"],
    ["Mariam Khan", "Manager", "Project Management", "Delivery Manager"],
    [
        "Zain Qureshi",
        "Manager",
        "Sales & Business Development",
        "Sales Manager",
    ],
    ["Sara Malik", "Manager", "Finance & Accounting", "Finance Manager"],
    ["Bilal Ahmed", "Manager", "Human Resources", "People Operations Manager"],
    [
        "Noor Siddiqui",
        "Sales Representative",
        "Sales & Business Development",
        "Business Development Executive",
    ],
    [
        "Hamza Shah",
        "Sales Representative",
        "Sales & Business Development",
        "Sales Executive",
    ],
    [
        "Fatima Raza",
        "Sales Representative",
        "Sales & Business Development",
        "Account Executive",
    ],
    ["Omar Farooq", "Employee", "Project Management", "Project Manager"],
    ["Hira Javed", "Employee", "Web Development", "Senior Developer"],
    ["Daniyal Iqbal", "Employee", "Web Development", "Frontend Developer"],
    ["Mahnoor Yousaf", "Employee", "Design & Creative", "Product Designer"],
    ["Usman Tariq", "Employee", "Design & Creative", "Brand Designer"],
    ["Laiba Aslam", "Employee", "Digital Marketing", "Marketing Strategist"],
    ["Saad Mustafa", "Employee", "IT & Infrastructure", "DevOps Engineer"],
    ["Areeba Hassan", "Employee", "Cyber Security", "Security Analyst"],
    ["Kashif Nadeem", "Employee", "Finance & Accounting", "Accounts Officer"],
    ["Iqra Saleem", "Employee", "Human Resources", "HR Coordinator"],
    [
        "Rayan Mahmood",
        "Employee",
        "Customer Support",
        "Client Success Specialist",
    ],
    ["Eman Akhtar", "Employee", "AI & Automation", "Automation Engineer"],
];
const employees = employeeNames.map(([name, role, category, title], i) => ({
    id: id(i + 1),
    name,
    role,
    category,
    title,
    email: `team${i + 1}@ceasiun.demo`,
    managerId: [1, 2, 3, 4, 5, 6].includes(i + 1) ? null : id(i < 8 ? 4 : 3),
    active: true,
}));
const clients: DemoRecord[] = [
    {
        id: id(101),
        name: "Northstar Learning",
        industry: "Education",
        status: "Active",
        ownerId: id(7),
        website: "northstar.example",
        notes: "Monthly growth and website retainer.",
    },
    {
        id: id(102),
        name: "Verdant Market",
        industry: "Retail",
        status: "Active",
        ownerId: id(8),
        website: "verdant.example",
        notes: "E-commerce modernization.",
    },
    {
        id: id(103),
        name: "Saffron Health",
        industry: "Healthcare",
        status: "Onboarding",
        ownerId: id(9),
        website: "saffron.example",
        notes: "Patient portal discovery.",
    },
    {
        id: id(104),
        name: "Atlas Freight Co.",
        industry: "Logistics",
        status: "Active",
        ownerId: id(7),
        website: "atlas.example",
        notes: "Operations automation partner.",
    },
    {
        id: id(105),
        name: "Blue Oak Studio",
        industry: "Professional Services",
        status: "Former",
        ownerId: id(9),
        website: "blueoak.example",
        notes: "Completed brand refresh.",
    },
];
const inquiries: DemoRecord[] = [
    {
        id: id(201),
        name: "Mina Patel",
        email: "mina@northstar.example",
        companyName: "Northstar Learning",
        phone: "+92 300 555 0101",
        services: ["Website Development", "AI Automation"],
        description:
            "We need a student onboarding portal and reporting automation.",
        status: "Converted",
        assignedToId: id(7),
        createdAt: now(),
    },
    {
        id: id(202),
        name: "Danish Khan",
        email: "danish@verdant.example",
        companyName: "Verdant Market",
        phone: "+92 300 555 0102",
        services: ["Website Development"],
        description: "Improve mobile checkout and product discovery.",
        status: "Converted",
        assignedToId: id(8),
        createdAt: now(),
    },
    {
        id: id(203),
        name: "Amina Sheikh",
        email: "amina@saffron.example",
        companyName: "Saffron Health",
        phone: "+92 300 555 0103",
        services: ["AI Automation"],
        description: "Exploring a secure patient intake workflow.",
        status: "New",
        assignedToId: id(9),
        createdAt: now(),
    },
    {
        id: id(204),
        name: "Rizwan Bashir",
        email: "rizwan@peak.example",
        companyName: "Peak Fitness",
        phone: "+92 300 555 0104",
        services: ["Social Media Management"],
        description: "Looking for a launch campaign and ongoing content.",
        status: "New",
        assignedToId: id(7),
        createdAt: now(),
    },
    {
        id: id(205),
        name: "Dawood Rafi",
        email: "dawood@orbit.example",
        companyName: "Orbit Advisory",
        phone: "+92 300 555 0105",
        services: ["Branding"],
        description: "Planning a brand and website refresh for a new market.",
        status: "New",
        assignedToId: id(7),
        createdAt: now(),
    },
];
const leads: DemoRecord[] = [
    {
        id: id(301),
        inquiryId: id(201),
        ownerId: id(7),
        clientId: id(101),
        stage: "Won",
        temperature: "Hot",
        expectedValue: 2400000,
        currency: "PKR",
        notes: "Portal build plus quarterly optimization.",
    },
    {
        id: id(302),
        inquiryId: id(202),
        ownerId: id(8),
        clientId: id(102),
        stage: "Won",
        temperature: "Warm",
        expectedValue: 1650000,
        currency: "PKR",
        notes: "Checkout discovery completed.",
    },
    {
        id: id(303),
        inquiryId: id(203),
        ownerId: id(9),
        stage: "Discovery",
        temperature: "Hot",
        expectedValue: 3200000,
        currency: "PKR",
        notes: "Security requirements workshop booked.",
    },
    {
        id: id(304),
        inquiryId: id(204),
        ownerId: id(7),
        stage: "Qualified",
        temperature: "Warm",
        expectedValue: 480000,
        currency: "PKR",
        notes: "Waiting for campaign brief.",
    },
];
const projects: DemoRecord[] = [
    {
        id: id(401),
        name: "Northstar Student Portal",
        clientId: id(101),
        ownerId: id(10),
        status: "In Progress",
        budget: 2400000,
        currency: "PKR",
        progress: 62,
    },
    {
        id: id(402),
        name: "Verdant Commerce Refresh",
        clientId: id(102),
        ownerId: id(3),
        status: "Active",
        budget: 1650000,
        currency: "PKR",
        progress: 38,
    },
    {
        id: id(403),
        name: "Saffron Intake Discovery",
        clientId: id(103),
        ownerId: id(10),
        status: "Pending",
        budget: 320000,
        currency: "PKR",
        progress: 0,
    },
    {
        id: id(404),
        name: "Atlas Workflow Automation",
        clientId: id(104),
        ownerId: id(21),
        status: "Completed",
        budget: 950000,
        currency: "PKR",
        progress: 100,
    },
];
function seed(): DemoData {
    const created = now();
    return {
        version: 1,
        generatedAt: created,
        employees,
        clients,
        contacts: clients.map((c, i) => ({
            id: id(501 + i),
            clientId: c.id,
            name: [
                "Mina Patel",
                "Danish Khan",
                "Amina Sheikh",
                "Sana Ali",
                "Bilal Noor",
            ][i],
            email: `contact${i + 1}@client.demo`,
            title: "Primary contact",
        })),
        inquiries,
        leads,
        followUps: [
            {
                id: id(601),
                leadId: id(303),
                inquiryId: id(203),
                assignedToId: id(9),
                title: "Patient intake discovery call",
                dueAt: new Date(Date.now() + 86400000).toISOString(),
                status: "Open",
            },
            {
                id: id(602),
                leadId: id(304),
                inquiryId: id(204),
                assignedToId: id(7),
                title: "Review campaign brief",
                dueAt: new Date(Date.now() - 86400000).toISOString(),
                status: "Open",
            },
        ],
        projects,
        tasks: [
            {
                id: id(701),
                projectId: id(401),
                title: "Approve portal wireframes",
                ownerId: id(13),
                status: "In Review",
                dueAt: new Date(Date.now() + 3 * 86400000).toISOString(),
            },
            {
                id: id(702),
                projectId: id(402),
                title: "Optimize mobile checkout",
                ownerId: id(12),
                status: "In Progress",
                dueAt: new Date(Date.now() + 5 * 86400000).toISOString(),
            },
        ],
        milestones: [
            {
                id: id(711),
                projectId: id(401),
                title: "Discovery approved",
                status: "Completed",
            },
            {
                id: id(712),
                projectId: id(401),
                title: "Portal beta",
                status: "In Progress",
            },
        ],
        timeEntries: [
            {
                id: id(721),
                projectId: id(401),
                employeeId: id(11),
                hours: 3.5,
                date: created,
                note: "Student portal API review",
            },
        ],
        quotations: [
            {
                id: id(731),
                clientId: id(103),
                leadId: id(303),
                title: "Patient intake discovery",
                total: 320000,
                currency: "PKR",
                status: "Draft",
            },
        ],
        contracts: [
            {
                id: id(741),
                clientId: id(101),
                projectId: id(401),
                title: "Digital platform delivery",
                recurring: false,
                status: "Active",
            },
        ],
        expenses: [
            {
                id: id(751),
                projectId: id(401),
                vendorId: id(801),
                amount: 45000,
                currency: "PKR",
                category: "Cloud services",
                status: "Approved",
            },
        ],
        transactions: [
            {
                id: id(761),
                clientId: id(101),
                projectId: id(401),
                kind: "Income",
                amount: 600000,
                currency: "PKR",
                date: created,
                memo: "Portal milestone payment",
            },
        ],
        vendors: [
            {
                id: id(801),
                name: "Cloudline Hosting",
                category: "Cloud infrastructure",
                email: "billing@cloudline.demo",
                status: "Active",
            },
        ],
        purchaseOrders: [
            {
                id: id(811),
                vendorId: id(801),
                title: "Annual staging environment",
                amount: 120000,
                currency: "PKR",
                status: "Pending Approval",
            },
        ],
        attendance: [
            {
                id: id(821),
                employeeId: id(11),
                date: created.slice(0, 10),
                clockIn: "09:08",
                status: "Present",
            },
        ],
        leaveRequests: [
            {
                id: id(831),
                employeeId: id(12),
                type: "Annual",
                startDate: new Date(Date.now() + 14 * 86400000)
                    .toISOString()
                    .slice(0, 10),
                endDate: new Date(Date.now() + 15 * 86400000)
                    .toISOString()
                    .slice(0, 10),
                status: "Pending",
            },
        ],
        payroll: [
            {
                id: id(841),
                employeeId: id(18),
                period: created.slice(0, 7),
                gross: 165000,
                currency: "PKR",
                status: "Draft",
            },
        ],
        calendarEvents: [
            {
                id: id(851),
                title: "Saffron discovery call",
                clientId: id(103),
                leadId: id(303),
                ownerId: id(9),
                startsAt: new Date(Date.now() + 86400000).toISOString(),
                kind: "Meeting",
            },
        ],
        conversations: [
            {
                id: id(861),
                title: "Northstar delivery",
                members: [id(10), id(11), id(13)],
                updatedAt: created,
            },
        ],
        supportTickets: [
            {
                id: id(871),
                clientId: id(101),
                title: "Portal access question",
                priority: "Normal",
                status: "Open",
                assignedToId: id(20),
            },
        ],
        documents: [
            {
                id: id(881),
                clientId: id(101),
                projectId: id(401),
                title: "Portal scope and milestones",
                kind: "Statement of Work",
                status: "Approved",
            },
        ],
        assets: [
            {
                id: id(891),
                employeeId: id(11),
                name: "Developer laptop",
                assetTag: "DEMO-IT-001",
                status: "Assigned",
            },
        ],
        auditEvents: [
            {
                id: id(901),
                actorId: id(1),
                action: "demo.seeded",
                targetType: "Workspace",
                targetId: id(1),
                createdAt: created,
            },
        ],
        notifications: [
            {
                id: id(911),
                employeeId: id(7),
                title: "Follow-up due tomorrow",
                read: false,
                createdAt: created,
            },
        ],
    };
}
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const defaultFile = path.resolve(process.cwd(), ".data", "ceasiun-demo.json");
const getFile = () => process.env.CEASIUN_DEMO_DATA_FILE || defaultFile;
let writeQueue: Promise<unknown> = Promise.resolve();
async function write(data: DemoData) {
    const file = getFile();
    await mkdir(path.dirname(file), { recursive: true });
    const temp = `${file}.${process.pid}.tmp`;
    await writeFile(temp, JSON.stringify(data, null, 2), "utf8");
    await rename(temp, file);
}
export async function readDemoData(): Promise<DemoData> {
    try {
        return JSON.parse(
            await readFile(/*turbopackIgnore: true*/ getFile(), "utf8"),
        ) as DemoData;
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
        const data = seed();
        await write(data);
        return data;
    }
}
export async function updateDemoData<T>(
    mutate: (draft: DemoData) => T | Promise<T>,
): Promise<T> {
    const operation = writeQueue.then(async () => {
        const data = structuredClone(await readDemoData());
        const result = await mutate(data);
        data.generatedAt = now();
        await write(data);
        return result;
    });
    writeQueue = operation.catch(() => undefined);
    return operation;
}
export async function resetDemoData() {
    await writeQueue;
    const data = seed();
    await write(data);
    return data;
}
export async function exportDemoData() {
    return JSON.stringify(await readDemoData(), null, 2);
}
export async function importDemoData(raw: string) {
    let value: unknown;
    try {
        value = JSON.parse(raw);
    } catch {
        throw new Error("Invalid demo data JSON.");
    }
    if (
        !value ||
        typeof value !== "object" ||
        (value as { version?: unknown }).version !== 1
    )
        throw new Error("Unsupported demo data version.");
    const data = value as DemoData;
    const keys: (keyof DemoData)[] = [
        "employees",
        "clients",
        "contacts",
        "inquiries",
        "leads",
        "followUps",
        "projects",
        "tasks",
        "milestones",
        "timeEntries",
        "quotations",
        "contracts",
        "expenses",
        "transactions",
        "vendors",
        "purchaseOrders",
        "attendance",
        "leaveRequests",
        "payroll",
        "calendarEvents",
        "conversations",
        "supportTickets",
        "documents",
        "assets",
        "auditEvents",
        "notifications",
    ];
    if (
        keys.some((key) => !Array.isArray(data[key])) ||
        data.employees.length !== 21
    )
        throw new Error("Demo data is incomplete or invalid.");
    for (const project of data.projects)
        if (!data.clients.some((client) => client.id === project.clientId))
            throw new Error("Project references an unknown client.");
    await writeQueue;
    await write(data);
    return data;
}
