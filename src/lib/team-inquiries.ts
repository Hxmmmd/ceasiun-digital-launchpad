export type InquiryStatus =
    | "New"
    | "Under Review"
    | "Contacted"
    | "Quotation Sent"
    | "Converted"
    | "Rejected";

export type InquiryRecord = {
    id: string;
    name: string;
    company: string;
    email: string;
    phone: string;
    contactMethod: string;
    services: string[];
    serviceSelections: Record<string, unknown>;
    goals: string[];
    situation: string[];
    timeline: string;
    budget: string;
    projectType: string;
    platforms: string[];
    notes: string;
    files: string[];
    created_at: string;
    status: InquiryStatus;
    internalNotes: string;
    convertedClientId?: string;
};

export type JobApplicationStatus =
    "New" | "Reviewing" | "Shortlisted" | "Interview" | "Hired" | "Rejected";

export type JobApplication = {
    id: string;
    applicantName: string;
    position: string;
    positionId: string;
    email: string;
    phone: string;
    experience: string;
    applicationDate: string;
    status: JobApplicationStatus;
    resumeName: string;
    resumeDataUrl: string;
    coverLetter: string;
    internalNotes: string;
    // Affiliate-specific fields
    country?: string;
    city?: string;
    outreachArea?: string;
    experienceLevel?: string;
    businessTypes?: string[];
    serviceComfort?: string[];
    acquisitionStrategy?: string;
    motivation?: string;
    additionalInfo?: string;
};

export const INQUIRY_STORAGE_KEY = "ceasiun_contact_submissions";
export const JOB_APPLICATION_STORAGE_KEY = "ceasiun:job-applications:v1";
export const INQUIRY_UPDATE_EVENT = "ceasiun:inquiries-updated";
export const JOB_APPLICATION_UPDATE_EVENT = "ceasiun:applications-updated";

const emptySubmission = (
    values: Partial<InquiryRecord> &
        Pick<InquiryRecord, "id" | "name" | "email" | "created_at">,
): InquiryRecord => ({
    company: "",
    phone: "",
    contactMethod: "Email",
    services: [],
    serviceSelections: {},
    goals: [],
    situation: [],
    timeline: "",
    budget: "",
    projectType: "",
    platforms: [],
    notes: "",
    files: [],
    status: "New",
    internalNotes: "",
    ...values,
});

const sampleInquiries: InquiryRecord[] = [
    emptySubmission({
        id: "demo-inquiry-cedar",
        name: "Amna Siddiqui",
        company: "Cedar & Stone Interiors",
        email: "amna@cedarstone.example",
        phone: "+92 300 110 2040",
        contactMethod: "Email",
        services: ["Website Development", "Branding"],
        serviceSelections: {
            "Website Development": {
                subservices: ["Business Website", "Portfolio Website"],
                goals: { "Business Website": ["Generate enquiries"] },
                context: {
                    "Business Website": ["Existing domain and hosting"],
                },
                scope: { "Business Website": ["Pages and content", "CMS"] },
            },
        },
        goals: ["Generate enquiries", "Improve credibility"],
        situation: ["Existing business"],
        timeline: "Within 1 month",
        budget: "Mid-range",
        projectType: "Interior design portfolio",
        platforms: ["Website"],
        notes: "We need a polished portfolio website for our residential projects, with a simple way to publish completed work and receive consultation enquiries.",
        files: ["cedar-project-references.pdf"],
        created_at: "2026-11-14T10:20:00.000Z",
        status: "New",
    }),
    emptySubmission({
        id: "demo-inquiry-meridian",
        name: "Farhan Qureshi",
        company: "Meridian Software Works",
        email: "farhan@meridian.example",
        phone: "+92 300 220 3150",
        contactMethod: "Phone call",
        services: ["AI / Automation", "Managed Services"],
        goals: ["Automate repetitive tasks", "Connect business systems"],
        situation: ["Existing CRM or database"],
        timeline: "1–3 months",
        budget: "Higher investment",
        projectType: "Lead operations automation",
        platforms: ["HubSpot", "WhatsApp"],
        notes: "Please review our lead qualification and handoff process. We want enquiries routed to the right team and activity captured in our CRM.",
        created_at: "2026-11-13T08:45:00.000Z",
        status: "Under Review",
        internalNotes:
            "Technical discovery call requested; prepare a short workflow map.",
    }),
    emptySubmission({
        id: "demo-inquiry-olive",
        name: "Sara Javed",
        company: "Olive Table Kitchen",
        email: "sara@olivetable.example",
        phone: "+92 300 330 4260",
        services: ["Social Media Management", "Digital Marketing"],
        goals: ["Grow brand visibility", "Increase online orders"],
        timeline: "ASAP",
        budget: "Prefer to discuss",
        projectType: "Restaurant growth campaign",
        notes: "We are opening a second location and would like consistent social content and a local campaign to introduce it.",
        created_at: "2026-11-12T14:05:00.000Z",
        status: "Contacted",
    }),
    emptySubmission({
        id: "demo-inquiry-atlas",
        name: "Omar Nadeem",
        company: "Atlas Learning Institute",
        email: "omar@atlaslearn.example",
        phone: "+92 300 440 5370",
        contactMethod: "WhatsApp",
        services: ["Website Development", "Digital Marketing"],
        goals: ["Make it easier for students to apply", "Increase enrolments"],
        timeline: "1–3 months",
        budget: "Mid-range",
        projectType: "Admissions website refresh",
        notes: "Our admissions information is spread across several pages. We need a simpler application path and clearer programme pages.",
        created_at: "2026-11-10T09:30:00.000Z",
        status: "Quotation Sent",
        internalNotes: "Quote CQ-2026-118 shared; follow up next week.",
    }),
    emptySubmission({
        id: "demo-inquiry-northstar",
        name: "Zainab Tariq",
        company: "Northstar Commerce",
        email: "zainab@northstar.example",
        phone: "+92 300 550 6480",
        services: ["Website Management", "Digital Marketing"],
        goals: ["Improve performance", "Increase online sales"],
        timeline: "ASAP",
        budget: "Higher investment",
        projectType: "E-commerce growth support",
        notes: "We are looking for ongoing website support and performance reporting as our catalogue grows.",
        created_at: "2026-11-08T11:10:00.000Z",
        status: "Converted",
        convertedClientId: "cli-northstar",
    }),
    emptySubmission({
        id: "demo-inquiry-stonegate",
        name: "Bilal Rauf",
        company: "Stonegate Homes Group",
        email: "bilal@stonegate.example",
        phone: "+92 301 710 1260",
        services: ["Branding"],
        timeline: "3–6 months",
        budget: "Not sure yet",
        projectType: "Property brand refresh",
        notes: "We are exploring a brand refresh before starting our next residential development project.",
        created_at: "2026-11-06T07:40:00.000Z",
        status: "Rejected",
        internalNotes: "Timing did not align with this quarter's planned work.",
    }),
    emptySubmission({
        id: "demo-inquiry-harbor",
        name: "Mariam Khan",
        company: "Harbor Health Studio",
        email: "mariam@harborhealth.example",
        phone: "+92 302 820 2370",
        services: ["Website Development", "Cyber Security"],
        timeline: "1–3 months",
        budget: "Prefer to discuss",
        projectType: "Clinic website and security review",
        notes: "We need a clear service website and guidance on securing our existing online booking workflow.",
        created_at: "2026-11-04T13:00:00.000Z",
        status: "Under Review",
    }),
    emptySubmission({
        id: "demo-inquiry-morrow",
        name: "Ayesha Raza",
        company: "Morrow & Co. Retail",
        email: "ayesha@morrow.example",
        phone: "+92 303 930 3480",
        services: ["Graphic Designing", "Social Media Management"],
        timeline: "Flexible",
        budget: "Under a certain range",
        projectType: "Seasonal campaign creative",
        notes: "We need a small seasonal creative package for social and in-store promotion. Please share available options.",
        created_at: "2026-11-02T16:25:00.000Z",
        status: "New",
    }),
];

const sampleApplications: JobApplication[] = [
    {
        id: "demo-app-01",
        applicantName: "Haris Mahmood",
        positionId: "career-1",
        position: "Full-Stack Web Developer (MERN)",
        email: "haris.mahmood@example.com",
        phone: "+92 300 775 1101",
        experience: "4 years",
        applicationDate: "2026-11-15T11:30:00.000Z",
        status: "New",
        resumeName: "Haris-Mahmood-CV.txt",
        resumeDataUrl:
            "data:text/plain;charset=utf-8,Haris%20Mahmood%20%E2%80%94%20Full-Stack%20Developer%0A4%20years%20of%20React%2C%20Node.js%2C%20MongoDB%20and%20TypeScript%20experience.",
        coverLetter:
            "I build maintainable web products and enjoy working closely with design and product teams. I would welcome the opportunity to contribute to Ceasiun's client-facing projects.",
        internalNotes: "",
    },
    {
        id: "demo-app-02",
        applicantName: "Iqra Shah",
        positionId: "career-1",
        position: "Full-Stack Web Developer (MERN)",
        email: "iqra.shah@example.com",
        phone: "+92 301 884 2202",
        experience: "3 years",
        applicationDate: "2026-11-13T08:15:00.000Z",
        status: "Reviewing",
        resumeName: "Iqra-Shah-Resume.txt",
        resumeDataUrl:
            "data:text/plain;charset=utf-8,Iqra%20Shah%20%E2%80%94%20Software%20Engineer%0A3%20years%20building%20React%20and%20Node%20applications%2C%20REST%20APIs%20and%20accessible%20interfaces.",
        coverLetter:
            "My recent work includes e-commerce storefronts, internal dashboards, and API integrations. I value clear communication and thoughtful code review.",
        internalNotes: "Check portfolio links during initial review.",
    },
    {
        id: "demo-app-03",
        applicantName: "Daniyal Aslam",
        positionId: "career-1",
        position: "Full-Stack Web Developer (MERN)",
        email: "daniyal.aslam@example.com",
        phone: "+92 302 995 3303",
        experience: "5 years",
        applicationDate: "2026-11-11T15:40:00.000Z",
        status: "Shortlisted",
        resumeName: "Daniyal-Aslam-CV.txt",
        resumeDataUrl:
            "data:text/plain;charset=utf-8,Daniyal%20Aslam%20%E2%80%94%20Senior%20Web%20Developer%0A5%20years%20of%20MERN%20development%2C%20cloud%20deployments%20and%20team%20mentoring.",
        coverLetter:
            "I have led small delivery teams and shipped production applications for education and retail clients. I am especially interested in automation and SaaS work.",
        internalNotes: "Strong technical profile; schedule first interview.",
    },
    {
        id: "demo-app-04",
        applicantName: "Mahnoor Ali",
        positionId: "career-1",
        position: "Full-Stack Web Developer (MERN)",
        email: "mahnoor.ali@example.com",
        phone: "+92 303 116 4404",
        experience: "2 years",
        applicationDate: "2026-11-09T10:00:00.000Z",
        status: "Interview",
        resumeName: "Mahnoor-Ali-Profile.txt",
        resumeDataUrl:
            "data:text/plain;charset=utf-8,Mahnoor%20Ali%20%E2%80%94%20MERN%20Developer%0A2%20years%20of%20React%2C%20Express%2C%20MongoDB%20and%20UI%20implementation.",
        coverLetter:
            "I enjoy turning detailed designs into fast, user-friendly interfaces and learning from experienced engineers.",
        internalNotes: "Interview booked for Thursday afternoon.",
    },
    {
        id: "demo-app-05",
        applicantName: "Usman Riaz",
        positionId: "career-1",
        position: "Full-Stack Web Developer (MERN)",
        email: "usman.riaz@example.com",
        phone: "+92 304 227 5505",
        experience: "6 years",
        applicationDate: "2026-11-05T09:20:00.000Z",
        status: "Rejected",
        resumeName: "Usman-Riaz-CV.txt",
        resumeDataUrl:
            "data:text/plain;charset=utf-8,Usman%20Riaz%20%E2%80%94%20Full-Stack%20Engineer%0A6%20years%20across%20React%2C%20Node.js%2C%20MongoDB%20and%20AWS.",
        coverLetter:
            "I am looking for a role where I can own technical architecture and help a growing engineering team.",
        internalNotes: "Experience is outside the current role level.",
    },
    {
        id: "demo-app-06",
        applicantName: "Rida Hassan",
        positionId: "career-1",
        position: "Full-Stack Web Developer (MERN)",
        email: "rida.hassan@example.com",
        phone: "+92 305 338 6606",
        experience: "1 year",
        applicationDate: "2026-11-01T12:10:00.000Z",
        status: "Hired",
        resumeName: "Rida-Hassan-CV.txt",
        resumeDataUrl:
            "data:text/plain;charset=utf-8,Rida%20Hassan%20%E2%80%94%20Junior%20Developer%0A1%20year%20of%20React%20and%20Node.js%20experience%20with%20internship%20projects.",
        coverLetter:
            "I have built several full-stack projects and am excited to grow in a collaborative product team.",
        internalNotes: "Demo hired record for dashboard preview.",
    },
];

function dispatchUpdate(eventName: string) {
    if (typeof window !== "undefined")
        window.dispatchEvent(new Event(eventName));
}

export function loadClientInquiries(): InquiryRecord[] {
    if (typeof window === "undefined") return sampleInquiries;
    const raw = localStorage.getItem(INQUIRY_STORAGE_KEY);
    if (raw === null) {
        localStorage.setItem(
            INQUIRY_STORAGE_KEY,
            JSON.stringify(sampleInquiries),
        );
        return sampleInquiries;
    }
    try {
        const stored = JSON.parse(raw) as Record<string, unknown>[];
        return stored.map((value, index) =>
            emptySubmission({
                ...value,
                id:
                    typeof value.id === "string"
                        ? value.id
                        : `inquiry-${index + 1}-${String(value.created_at ?? "legacy")}`,
                name: String(value.name ?? ""),
                email: String(value.email ?? ""),
                created_at: String(
                    value.created_at ?? new Date(0).toISOString(),
                ),
                company: String(value.company ?? ""),
                services: Array.isArray(value.services)
                    ? value.services.map(String)
                    : [],
                status: isInquiryStatus(value.status) ? value.status : "New",
                internalNotes: String(value.internalNotes ?? ""),
            } as InquiryRecord),
        );
    } catch {
        return [];
    }
}

function isInquiryStatus(value: unknown): value is InquiryStatus {
    return [
        "New",
        "Under Review",
        "Contacted",
        "Quotation Sent",
        "Converted",
        "Rejected",
    ].includes(String(value));
}

export function saveClientInquiries(records: InquiryRecord[]) {
    localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(records));
    dispatchUpdate(INQUIRY_UPDATE_EVENT);
}

export function saveContactSubmission(
    payload: Omit<
        InquiryRecord,
        "id" | "status" | "internalNotes" | "created_at"
    >,
) {
    const now = new Date().toISOString();
    const record = emptySubmission({
        ...payload,
        id: `inquiry-${crypto.randomUUID()}`,
        created_at: now,
        status: "New",
        internalNotes: "",
    });
    const existing = loadClientInquiries();
    saveClientInquiries([record, ...existing]);
    return record;
}

export function loadJobApplications(): JobApplication[] {
    if (typeof window === "undefined") return sampleApplications;
    const raw = localStorage.getItem(JOB_APPLICATION_STORAGE_KEY);
    if (raw === null) {
        localStorage.setItem(
            JOB_APPLICATION_STORAGE_KEY,
            JSON.stringify(sampleApplications),
        );
        return sampleApplications;
    }
    try {
        const value = JSON.parse(raw);
        return Array.isArray(value) ? (value as JobApplication[]) : [];
    } catch {
        return [];
    }
}

export function saveJobApplications(records: JobApplication[]) {
    localStorage.setItem(JOB_APPLICATION_STORAGE_KEY, JSON.stringify(records));
    dispatchUpdate(JOB_APPLICATION_UPDATE_EVENT);
}

export function createJobApplication(application: JobApplication) {
    const records = loadJobApplications();
    saveJobApplications([application, ...records]);
}
