export type ClientStatus = "Active" | "Completed" | "Prospect";
export type ClientType = "Individual" | "Organization";
export type ClientAccountStatus = "Active" | "Completed" | "On Hold";
export type ClientProjectStatus =
    "In Progress" | "Active" | "Completed" | "Pending" | "On Hold";
export type MilestoneStatus =
    "Not Started" | "In Progress" | "Completed" | "On Hold";
export type FinancialStatus = "Paid" | "Pending" | "Overdue" | "Partially Paid";

export type ClientDocument = {
    id: string;
    name: string;
    type: string;
    reference: string;
    addedAt: string;
};
export type ClientRecord = {
    id: string;
    type: ClientType;
    name: string;
    organizationName: string;
    website: string;
    industry: string;
    businessDescription: string;
    organizationSize: string;
    businessAddress: string;
    city: string;
    country: string;
    contactPerson: string;
    email: string;
    phone: string;
    whatsapp: string;
    secondaryPhone: string;
    alternativeEmail: string;
    designation: string;
    offerings: string;
    requirements: string;
    goals: string;
    businessNotes: string;
    billingAddress: string;
    taxNumber: string;
    bankName: string;
    bankAccountTitle: string;
    bankAccount: string;
    paymentPreferences: string;
    currency: string;
    source: string;
    assignedTeamMember: string;
    internalNotes: string;
    status: ClientStatus;
    clientSince: string;
    registeredAt: string;
    documents: ClientDocument[];
};
export type ClientAccount = {
    id: string;
    clientId: string;
    name: string;
    reference: string;
    type: string;
    status: ClientAccountStatus;
    startDate: string;
    endDate: string;
    accountManager: string;
    teamMembers: string[];
    contractId: string;
    services: string[];
    progress: number;
    notes: string;
    deliveryStatus: string;
    serverStatus: string;
    hostingStatus: string;
    websiteStatus: string;
    domainStatus: string;
    domain: string;
    hostingProvider: string;
    renewalDate: string;
};
export type ProjectMilestone = {
    id: string;
    name: string;
    description: string;
    startDate: string;
    dueDate: string;
    status: MilestoneStatus;
    completion: number;
    assignedTo: string;
    completedAt: string;
};
export type ClientProject = {
    id: string;
    clientId: string;
    accountId: string;
    name: string;
    description: string;
    type: string;
    status: ClientProjectStatus;
    startDate: string;
    deadline: string;
    budget: number;
    assignedMembers: string[];
    services: string[];
    milestones: ProjectMilestone[];
};
export type ClientInvoice = {
    id: string;
    clientId: string;
    accountId: string;
    projectId: string;
    number: string;
    date: string;
    dueDate: string;
    amount: number;
    currency: string;
    status: FinancialStatus;
    sourceId?: string;
};
export type ClientQuotation = {
    id: string;
    clientId: string;
    accountId: string;
    projectId: string;
    number: string;
    issueDate: string;
    expiryDate: string;
    amount: number;
    currency: string;
    status: string;
    sourceId?: string;
};
export type ClientContract = {
    id: string;
    clientId: string;
    accountId: string;
    title: string;
    number: string;
    startDate: string;
    endDate: string;
    value: number;
    currency: string;
    paymentTerms: string;
    status: string;
    documentReference: string;
};
export type ClientActivity = {
    id: string;
    clientId: string;
    date: string;
    title: string;
    detail: string;
};

export type ClientManagementData = {
    version: 1;
    clients: ClientRecord[];
    accounts: ClientAccount[];
    projects: ClientProject[];
    invoices: ClientInvoice[];
    quotations: ClientQuotation[];
    contracts: ClientContract[];
    activities: ClientActivity[];
};

export const CLIENT_STORAGE_KEY = "ceasiun:client-management:v1";
export const CLIENT_INDUSTRIES = [
    "Technology",
    "Retail & E-commerce",
    "Real Estate",
    "Food & Hospitality",
    "Education",
    "Healthcare",
    "Professional Services",
    "Finance",
    "Manufacturing",
    "Other",
];
export const CLIENT_STATUSES: ClientStatus[] = [
    "Active",
    "Completed",
    "Prospect",
];
export const SERVICE_OPTIONS = [
    "Website Development",
    "Digital Marketing",
    "Graphic Designing",
    "Social Media Management",
    "Brand Identity",
    "AI / Automation",
    "Cyber Security",
    "Website Management",
    "Managed Services",
];

export function projectProgress(project: ClientProject) {
    if (!project.milestones.length) return 0;
    return Math.round(
        project.milestones.reduce(
            (sum, milestone) =>
                sum + Math.max(0, Math.min(100, milestone.completion)),
            0,
        ) / project.milestones.length,
    );
}

export function accountProjectCounts(projects: ClientProject[]) {
    return {
        total: projects.length,
        active: projects.filter((project) => project.status === "Active")
            .length,
        inProgress: projects.filter(
            (project) => project.status === "In Progress",
        ).length,
        completed: projects.filter((project) => project.status === "Completed")
            .length,
        pending: projects.filter(
            (project) =>
                project.status === "Pending" || project.status === "On Hold",
        ).length,
    };
}
