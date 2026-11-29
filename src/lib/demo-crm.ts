import type { DemoData, DemoRecord } from "@/lib/demo-store";
import type { CrmActor } from "@/lib/team-crm";

const related = (items: DemoRecord[], id: unknown) =>
    items.find((item) => item.id === id) || null;
export const canSeeDemoInquiry = (record: DemoRecord, actor: CrmActor) =>
    actor.canManageTeam || record.assignedToId === actor.id;
export const canSeeDemoLead = (record: DemoRecord, actor: CrmActor) =>
    actor.canManageTeam || record.ownerId === actor.id;
export function demoLeadView(data: DemoData, lead: DemoRecord) {
    const inquiry =
        related(data.inquiries, lead.inquiryId) || ({} as DemoRecord);
    const owner = related(data.employees, lead.ownerId);
    const client = related(data.clients, lead.clientId);
    return {
        ...lead,
        estimatedBudget: lead.expectedValue ?? null,
        expectedValue: lead.expectedValue ?? null,
        currency: lead.currency || "PKR",
        notes: lead.notes || null,
        inquiry: {
            id: inquiry.id,
            name: inquiry.name,
            email: inquiry.email,
            phone: inquiry.phone,
            companyName: inquiry.companyName,
            services: inquiry.services || [],
            description: inquiry.description || "",
            createdAt: inquiry.createdAt,
        },
        owner: owner ? { id: owner.id, name: owner.name } : null,
        organization: client
            ? { id: client.id, name: client.name }
            : inquiry.companyName
              ? { id: null, name: inquiry.companyName }
              : null,
        clientAccount: client ? { id: client.id } : null,
        followUps: data.followUps
            .filter((item) => item.leadId === lead.id && item.status === "Open")
            .sort((a, b) => String(a.dueAt).localeCompare(String(b.dueAt)))
            .slice(0, 10),
    };
}
export function demoFollowUpView(data: DemoData, item: DemoRecord) {
    const lead = related(data.leads, item.leadId);
    const inquiry =
        related(data.inquiries, item.inquiryId) ||
        (lead && related(data.inquiries, lead.inquiryId));
    const owner = related(data.employees, item.assignedToId);
    return {
        ...item,
        assignedTo: owner ? { id: owner.id, name: owner.name } : null,
        inquiry: inquiry
            ? {
                  id: inquiry.id,
                  name: inquiry.name,
                  companyName: inquiry.companyName,
              }
            : null,
        lead: lead
            ? {
                  id: lead.id,
                  stage: lead.stage,
                  inquiry: inquiry
                      ? { name: inquiry.name, companyName: inquiry.companyName }
                      : null,
              }
            : null,
    };
}
