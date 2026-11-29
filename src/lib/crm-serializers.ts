export function serializeInquiry(inquiry: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    companyName: string | null;
    country: string | null;
    source: string;
    services: string[];
    serviceSelections: unknown;
    goals: string[];
    situation: string[];
    description: string;
    timeline: string | null;
    budget: string | null;
    projectType: string | null;
    platforms: string[];
    contactMethod: string | null;
    files: string[];
    status: string;
    internalNotes: string | null;
    assignedToId: string | null;
    createdAt: Date;
    lead?: { clientAccount?: { id: string } | null } | null;
}) {
    return {
        id: inquiry.id,
        name: inquiry.name,
        email: inquiry.email,
        phone: inquiry.phone || "",
        company: inquiry.companyName || "",
        country: inquiry.country || "",
        source: inquiry.source,
        assignedToId: inquiry.assignedToId,
        services: inquiry.services,
        serviceSelections: inquiry.serviceSelections,
        goals: inquiry.goals,
        situation: inquiry.situation,
        notes: inquiry.description,
        timeline: inquiry.timeline || "",
        budget: inquiry.budget || "",
        projectType: inquiry.projectType || "",
        platforms: inquiry.platforms,
        contactMethod: inquiry.contactMethod || "Email",
        files: inquiry.files,
        status: inquiry.status,
        internalNotes: inquiry.internalNotes || "",
        created_at: inquiry.createdAt.toISOString(),
        ...(inquiry.lead?.clientAccount?.id
            ? { convertedClientId: inquiry.lead.clientAccount.id }
            : {}),
    };
}
