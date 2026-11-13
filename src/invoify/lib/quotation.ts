import { z } from "zod";
import { createQuotationNumber } from "./invoiceNumber";

export type QuotationStatus = "draft" | "sent" | "accepted" | "rejected" | "expired";
export type QuotationField = { id: string; label: string; type: "text" | "textarea" | "number" | "date" | "select" | "multiselect" | "checkbox"; options?: string[]; placeholder?: string };
export type QuotationLine = { id: string; name: string; description: string; quantity: number; unitPrice: number };
export type QuotationService = { id: string; catalogId: string; category: string; name: string; projectType: string; description: string; fields: Record<string, string | string[] | number | boolean>; customFields: QuotationField[]; deliverables: QuotationLine[] };
export type QuotationTemplateDetails = {
  projectName: string; category: string; services: string[]; description: string; timeline: string;
  estimatedCompletion: string; platforms: string[]; included: string[]; excluded: string[];
  deliverables: { name: string; description: string }[];
  milestones: { name: string; description: string; dueDate: string; amount: number }[];
  clientApproval: { clientName: string; statement: string; notes: string };
};
export type Quotation = {
  id: string; quotationNumber: string; issueDate: string; validUntil: string; status: QuotationStatus;
  company: { name: string; tagline: string; email: string; phone: string; website: string; logo: string; address: string; zipCode: string; city: string; country: string };
  client: { name: string; companyName: string; email: string; phone: string; address: string; zipCode: string; city: string; country: string };
  project: { name: string; category: string; services: string[]; description: string; objective: string; challenge: string; proposal: string; timeline: string; estimatedCompletion: string; targetPlatforms: string[]; scopeIncluded: string[]; scopeExcluded: string[]; deliverables: { id: string; name: string; description: string }[]; serviceItems: QuotationService[]; deliveryPhases: { id: string; name: string; duration: string; description: string }[]; customFields: QuotationField[]; customValues: Record<string, string | string[] | number | boolean> };
  pricing: { serviceType: string; deliveryPlan: string; basePrice: number; lineItems: QuotationLine[]; additionalItems: QuotationLine[]; hourlyRate: number; estimatedHours: number; monthlyPrice: number; durationMonths: number; billingFrequency: string; discountType: "percentage" | "fixed"; discountValue: number; currency: string };
  paymentTerms: { advancePercentage: number; advanceFixedAmount: number; dueAfterInvoice: string; customDueAfterInvoice?: string; paymentMethods: string[]; latePaymentPercentage: number; gracePeriodDays: number; bankDetails: { bankName: string; accountTitle: string; accountNumber: string; iban: string } };
  milestones: { id: string; name: string; description: string; dueDate: string; duration: string; percentage: number; amount: number }[];
  termsAndConditions: string; additionalPolicies: string; confidentialityClause: string;
  clientApproval: { acceptanceStatement: string; notes: string; companyRepresentativeName: string; companyRepresentativeTitle: string; clientRepresentativeName: string; clientRepresentativeTitle: string }; sectionVisibility: Record<string, boolean>; footerNote: string; pdfTemplate: number;
};

const text = z.string().max(20000);
const lineSchema = z.object({ id: text, name: text, description: text, quantity: z.number().finite().nonnegative(), unitPrice: z.number().finite().nonnegative() });
const fieldSchema = z.object({ id: text, label: text, type: z.enum(["text", "textarea", "number", "date", "select", "multiselect", "checkbox"]), options: z.array(text).max(100).optional(), placeholder: text.optional() });
const valueSchema = z.union([text, z.array(text).max(100), z.number().finite(), z.boolean()]);
const serviceSchema = z.object({ id: text, catalogId: text, category: text, name: text, projectType: text, description: text, fields: z.record(z.string(), valueSchema), customFields: z.array(fieldSchema).max(100), deliverables: z.array(lineSchema).max(100) });
export const QuotationSchema = z.object({
  id: z.string().max(100), quotationNumber: z.string().min(1).max(100), issueDate: z.string().max(40), validUntil: z.string().max(40),
  company: z.object({ name: text, tagline: text.optional().default(""), email: text, phone: text, website: text, logo: z.string().max(3_000_000).refine((v) => v === "" || /^data:image\/[a-z0-9.+-]+;base64,/i.test(v), "Logo must be an embedded image"), address: text, zipCode: text, city: text, country: text }),
  client: z.object({ name: text, companyName: text, email: text, phone: text, address: text, zipCode: text, city: text, country: text }),
  project: z.object({ name: text, category: text, services: z.array(text).max(30).optional().default([]), description: text, objective: z.string().trim().min(1).max(20000), challenge: z.string().trim().min(1).max(20000), proposal: z.string().trim().min(1).max(20000), timeline: text, estimatedCompletion: text, targetPlatforms: z.array(text).max(20), scopeIncluded: z.array(text).max(100), scopeExcluded: z.array(text).max(100), deliverables: z.array(z.object({ id: text, name: text, description: text })).max(100), serviceItems: z.array(serviceSchema).max(50).optional().default([]), deliveryPhases: z.array(z.object({ id: text, name: text, duration: text, description: text })).max(100).optional().default([]), customFields: z.array(fieldSchema).max(100).optional().default([]), customValues: z.record(z.string(), valueSchema).optional().default({}) }),
  pricing: z.object({ serviceType: text, deliveryPlan: text, basePrice: z.number().finite().nonnegative(), lineItems: z.array(lineSchema).max(100), additionalItems: z.array(lineSchema).max(100).optional().default([]), hourlyRate: z.number().nonnegative().optional().default(0), estimatedHours: z.number().nonnegative().optional().default(0), monthlyPrice: z.number().nonnegative().optional().default(0), durationMonths: z.number().nonnegative().optional().default(0), billingFrequency: text.optional().default("Monthly"), discountType: z.enum(["percentage", "fixed"]), discountValue: z.number().finite().nonnegative(), currency: z.string().min(3).max(3) }),
  paymentTerms: z.object({ advancePercentage: z.number().min(0).max(100), advanceFixedAmount: z.number().nonnegative().optional().default(0), dueAfterInvoice: text, customDueAfterInvoice: text.optional(), paymentMethods: z.array(text).max(20), latePaymentPercentage: z.number().min(0).max(100), gracePeriodDays: z.number().int().min(0).max(3650), bankDetails: z.object({ bankName: text, accountTitle: text, accountNumber: text, iban: text }).optional().default({ bankName: "", accountTitle: "", accountNumber: "", iban: "" }) }),
  milestones: z.array(z.object({ id: text, name: text, description: text, dueDate: text, duration: text.optional().default(""), percentage: z.number().min(0).max(100).optional().default(0), amount: z.number().finite().nonnegative() })).max(100),
  termsAndConditions: text, additionalPolicies: text, confidentialityClause: text, clientApproval: z.object({ acceptanceStatement: text, notes: text, companyRepresentativeName: text.optional().default(""), companyRepresentativeTitle: text.optional().default(""), clientRepresentativeName: text.optional().default(""), clientRepresentativeTitle: text.optional().default("") }), sectionVisibility: z.record(z.string(), z.boolean()).optional().default({}), footerNote: text.optional().default(""), pdfTemplate: z.number().int().min(1).max(13),
}).passthrough();

export const moneyRound = (value: number) => Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
const sumLines = (items: QuotationLine[] = []) => moneyRound(items.reduce((sum, item) => sum + Math.max(0, item.quantity) * Math.max(0, item.unitPrice), 0));
export function calculateQuotation(q: Quotation) {
  const modelBase = q.pricing.serviceType === "Hourly engagement" ? q.pricing.hourlyRate * q.pricing.estimatedHours : q.pricing.serviceType === "Monthly retainer" ? q.pricing.monthlyPrice * q.pricing.durationMonths : q.pricing.basePrice;
  const serviceSubtotal = q.project.serviceItems?.length
    ? moneyRound(Math.max(0, modelBase) + q.project.serviceItems.reduce((sum, service) => sum + sumLines(service.deliverables), 0) + sumLines(q.pricing.lineItems))
    : moneyRound(Math.max(0, modelBase) + sumLines(q.pricing.lineItems));
  const additionalSubtotal = sumLines(q.pricing.additionalItems);
  const subtotal = moneyRound(serviceSubtotal + additionalSubtotal);
  const rawDiscount = q.pricing.discountType === "percentage" ? subtotal * Math.min(100, Math.max(0, q.pricing.discountValue)) / 100 : Math.max(0, q.pricing.discountValue);
  const discount = moneyRound(Math.min(subtotal, rawDiscount));
  const total = moneyRound(Math.max(0, subtotal - discount));
  const advanceAmount = q.paymentTerms.advanceFixedAmount > 0 ? Math.min(total, moneyRound(q.paymentTerms.advanceFixedAmount)) : moneyRound(total * Math.min(100, Math.max(0, q.paymentTerms.advancePercentage)) / 100);
  return { serviceSubtotal, additionalSubtotal, lineItems: q.pricing.lineItems.map((item) => moneyRound(item.quantity * item.unitPrice)), subtotal, discount, total, advanceAmount, remainingAmount: moneyRound(total - advanceAmount) };
}

export function createQuotation(quotationNumber = createQuotationNumber("")): Quotation {
  const today = new Date().toISOString().slice(0, 10); const valid = new Date(); valid.setDate(valid.getDate() + 30); const completion = new Date(); completion.setDate(completion.getDate() + 28); const kickoff = new Date(); kickoff.setDate(kickoff.getDate() + 7); const build = new Date(); build.setDate(build.getDate() + 21); const completionDate = completion.toISOString().slice(0, 10); const kickoffDate = kickoff.toISOString().slice(0, 10); const buildDate = build.toISOString().slice(0, 10);
  return {
    id: crypto.randomUUID(), quotationNumber, issueDate: today, validUntil: valid.toISOString().slice(0, 10), status: "draft",
    company: { name: "Ceasiun", tagline: "Your digital growth partner", email: "ceasiun@gmail.com", phone: "+92-314-0268076", website: "", logo: "", address: "Suite #1020, 10th Floor, Uni Plaza", zipCode: "74000", city: "Karachi", country: "Pakistan" },
    client: { name: "Alex Morgan", companyName: "Northstar Retail", email: "alex.morgan@example.com", phone: "+92-300-0000000", address: "45 Clifton Road", zipCode: "75600", city: "Karachi", country: "Pakistan" },
    project: {
      name: "AI Customer Support Assistant", category: "AI & Automation", services: ["AI & Automation"],
      description: "A website and WhatsApp assistant that answers common customer questions using the company's approved product and support information.",
      objective: "Reduce response time and help customers find accurate answers at any time.",
      challenge: "Support requests arrive across multiple channels and repeat the same questions.",
      proposal: "Configure an AI assistant, connect the approved knowledge sources, and test the handoff to the support team.",
      timeline: "Standard · 3–4 Weeks", estimatedCompletion: completionDate,
      targetPlatforms: ["Web", "Cross-platform"],
      scopeIncluded: ["Discovery and conversation flow", "Knowledge base setup", "Website chatbot integration", "WhatsApp channel configuration", "Testing and team handover"],
      scopeExcluded: ["Paid third-party subscriptions", "Ongoing content writing", "Support after the included handover period"],
      deliverables: [
        { id: crypto.randomUUID(), name: "Conversation design", description: "Approved chatbot flows and escalation paths." },
        { id: crypto.randomUUID(), name: "Configured AI assistant", description: "Assistant connected to the agreed knowledge sources." },
        { id: crypto.randomUUID(), name: "Launch and handover", description: "Tested channels, admin walkthrough, and handover notes." },
      ],
      serviceItems: [{
        id: crypto.randomUUID(), catalogId: "ai_automation", category: "AI & Automation", name: "AI & Automation", projectType: "AI Chatbot",
        description: "AI customer support assistant for website and WhatsApp.",
        fields: {
          channels: ["Website", "WhatsApp"],
          knowledgeSource: "", provider: "",
          functionality: "Answer common questions, share relevant product information, and route complex requests to the support team.",
          integrations: [], workflows: "",
          agentPurpose: "", dataSources: "",
        }, customFields: [], deliverables: [
          { id: crypto.randomUUID(), name: "Solution design", description: "Conversation flow, prompts, and escalation rules.", quantity: 1, unitPrice: 45000 },
          { id: crypto.randomUUID(), name: "Configuration and integrations", description: "Knowledge setup and agreed channel integrations.", quantity: 1, unitPrice: 65000 },
          { id: crypto.randomUUID(), name: "Testing and handover", description: "Acceptance checks, team walkthrough, and handover notes.", quantity: 1, unitPrice: 30000 },
        ],
      }],
      deliveryPhases: [
        { id: crypto.randomUUID(), name: "Discovery and design", duration: "Week 1", description: "Confirm use cases, knowledge sources, and conversation flows." },
        { id: crypto.randomUUID(), name: "Build and integration", duration: "Weeks 2–3", description: "Configure the assistant and connect the approved channels." },
        { id: crypto.randomUUID(), name: "Testing and handover", duration: "Week 4", description: "Run acceptance checks and train the client team." },
      ],
      customFields: [],
      customValues: {},
    },
    pricing: {
      serviceType: "Fixed project price", deliveryPlan: "Standard · 3–4 Weeks", basePrice: 0,
      lineItems: [{ id: crypto.randomUUID(), name: "Analytics and reporting setup", description: "Basic usage and handoff reporting.", quantity: 1, unitPrice: 15000 }],
      additionalItems: [{ id: crypto.randomUUID(), name: "Launch support", description: "Additional launch-week support.", quantity: 1, unitPrice: 10000 }],
      hourlyRate: 5000, estimatedHours: 40, monthlyPrice: 85000, durationMonths: 3, billingFrequency: "Monthly",
      discountType: "percentage", discountValue: 5, currency: "PKR",
    },
    paymentTerms: {
      advancePercentage: 40, advanceFixedAmount: 0, dueAfterInvoice: "Custom terms",
      customDueAfterInvoice: "40% advance; remaining balance due within 7 days of final delivery.",
      paymentMethods: ["Bank Transfer", "Wise"], latePaymentPercentage: 2, gracePeriodDays: 7,
      bankDetails: { bankName: "EasyPaisa", accountTitle: "Ceasiun Demo", accountNumber: "PKR-TEST-001", iban: "PK00CEAS0000000000000000" },
    },
    milestones: [
      { id: crypto.randomUUID(), name: "Project kickoff", description: "Advance payment and discovery start.", dueDate: kickoffDate, duration: "Week 1", percentage: 40, amount: 62700 },
      { id: crypto.randomUUID(), name: "Build approval", description: "Assistant configuration and integrations ready for review.", dueDate: buildDate, duration: "Weeks 2–3", percentage: 40, amount: 62700 },
      { id: crypto.randomUUID(), name: "Launch and handover", description: "Final acceptance and team walkthrough.", dueDate: completionDate, duration: "Week 4", percentage: 20, amount: 31350 },
    ],
    termsAndConditions: "Work begins after written approval and receipt of the advance payment. The client will provide timely access to approved content and accounts. Changes outside the agreed scope require written approval and may affect price or delivery dates.",
    additionalPolicies: "Third-party subscriptions and usage fees are billed directly to the client. The client is responsible for reviewing AI responses and approving source content before launch.",
    confidentialityClause: "Both parties will keep non-public project, customer, and business information confidential and use it only to deliver this project.",
    clientApproval: { acceptanceStatement: "I approve this quotation and authorize the work described above.", notes: "Please sign and date below to confirm approval.", companyRepresentativeName: "Muhammad Hammad Hanif", companyRepresentativeTitle: "Authorized Representative", clientRepresentativeName: "Alex Morgan", clientRepresentativeTitle: "Operations Manager" },
    sectionVisibility: {}, footerNote: "Thank you for considering Ceasiun for your project.", pdfTemplate: 1,  };
}
