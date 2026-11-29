export type ProjectStatus = "In Progress" | "Active" | "Archived";
export type ProjectFieldValue = string | string[] | number | boolean;

export type ProjectService = {
    slug: string;
    name: string;
    details: string;
    quotationCatalogId?: string;
    projectType: string;
    fields: Record<string, ProjectFieldValue>;
};

export type TeamProject = {
    id: string;
    clientAccountId: string | null;
    name: string;
    organization: string;
    status: ProjectStatus;
    services: ProjectService[];
    createdAt: string;
    updatedAt: string;
};

export const PROJECT_STATUS_INFO: Record<ProjectStatus, string> = {
    "In Progress":
        "Work is underway and agreed deliverables are still being completed.",
    Active: "Initial deliverables are complete, with ongoing services or management still provided to the client.",
    Archived:
        "The full client engagement has ended and no ongoing services or responsibilities remain.",
};
