import type { InvoiceType } from "@/types";

export type DocumentTemplate = { id: string; name: string; style: "classic" | "modern"; kind: "receipt" | "voucher" };
export type Receipt = {
  id: string; number: string; receiptDate: string; paymentDate: string; status: "received" | "partial";
  clientName: string; email: string; phone: string; address: string; clientCity?: string; clientZipCode?: string; clientCountry?: string; invoiceId: string; invoiceNumber: string;
  invoiceDate: string; project: string; service: string; description: string; invoiceTotal: number;
  previouslyPaid: number; amountReceived: number; remaining: number; paymentType: string; method: string;
  transaction: string; currency: string; receivedBy: string; notes: string; templateId: string;
  referenceNumber?: string; issuerName?: string; issuerPhone?: string; amountWords?: string;
  quotationNumber?: string; signatoryName?: string; signatoryTitle?: string; companyName?: string;
};
export type PaymentVoucher = {
  id: string; number: string; voucherDate: string; paymentDate: string; status: "Draft" | "Pending" | "Paid" | "Approved" | "Pending Approval";
  category: string; payeeName: string; payeeType: string; email: string; phone: string; payeeId: string; account: string;
  affiliateName: string; affiliateId: string; clientName: string; project: string; service: string; invoiceNumber: string;
  closeDate: string; dealReference: string; dealAmount: number; rate: number; commission: number; adjustments: number;
  finalAmount: number; amountPaid: number; currency: string; method: string; transaction: string; paidFrom: string;
  paidBy: string; approvedBy: string; notes: string; templateId: string;
  referenceNumber?: string; bank?: string; payeeAddress?: string; payeeCity?: string; payeeZipCode?: string; payeeCountry?: string; receivedBy?: string; grossAmount?: number; additionalCharges?: number; deductions?: number;
  additionalChargeMode?: "amount" | "percentage"; withholdingMode?: "amount" | "percentage"; deductionMode?: "amount" | "percentage"; adjustmentMode?: "amount" | "percentage"; adjustmentDirection?: "add" | "less";
  additionalChargeLabel?: string; deductionLabel?: string; withholdingLabel?: string;
  withholdingTax?: number; amountWords?: string; description?: string; employeeId?: string; designation?: string;
  department?: string; payType?: string; salaryPeriod?: string; basicSalary?: number; allowances?: number;
  referralDate?: string; commissionBasisAmount?: number; partnerAgreementRef?: string; shareType?: string;
  activity?: string; sharePeriod?: string; totalRevenue?: number; sharePercent?: number; purchaseCategory?: string;
  purchaseOrderRef?: string; vendorInvoiceRef?: string; contactPerson?: string; items?: VoucherItem[];
  preparedBy?: string; preparedTitle?: string; preparedDate?: string; checkedBy?: string; checkedTitle?: string; checkedDate?: string;
  authorizationDate?: string;
  approvedTitle?: string; approvedDate?: string; receivedTitle?: string; receivedDate?: string;
};
export type VoucherItem = { id: string; name: string; specs: string; quantity: number; unit: string; unitPrice: number };

export const VOUCHER_CATEGORIES = ["Employee Payment", "Affiliate Commission", "Partner Revenue Share", "Equipment Purchase", "Contractor Payment", "Other"] as const;
export const VOUCHER_CATEGORY_FIELDS: Record<string, { section: string; recipientType: string; required: (keyof PaymentVoucher)[]; fields: { key: keyof PaymentVoucher; label: string; type?: "text" | "number" | "date" | "select"; options?: string[] }[] }> = {
  "Employee Payment": { section: "Employee Details", recipientType: "Employee", required: ["employeeId", "salaryPeriod"], fields: [
    { key: "employeeId", label: "Employee ID" }, { key: "designation", label: "Designation / Job Title" },
    { key: "department", label: "Department" }, { key: "payType", label: "Payment Type", type: "select", options: ["Monthly Salary", "Advance", "Bonus", "Reimbursement", "Other"] },
    { key: "salaryPeriod", label: "Salary Period" }, { key: "basicSalary", label: "Basic Salary", type: "number" },
    { key: "allowances", label: "Allowances", type: "number" },
  ] },
  "Affiliate Commission": { section: "Affiliate & Referral Details", recipientType: "Affiliate", required: ["affiliateId", "clientName", "commissionBasisAmount", "rate"], fields: [
    { key: "affiliateId", label: "Affiliate ID" }, { key: "clientName", label: "Referred Client" },
    { key: "project", label: "Related Project" }, { key: "service", label: "Related Service" },
    { key: "referralDate", label: "Referral Date", type: "date" },
    { key: "commissionBasisAmount", label: "Commission Basis / Revenue Amount", type: "number" },
    { key: "rate", label: "Commission Rate (%)", type: "number" },
  ] },
  "Partner Revenue Share": { section: "Partner Share Details", recipientType: "Partner", required: ["partnerAgreementRef", "totalRevenue", "sharePercent"], fields: [
    { key: "partnerAgreementRef", label: "Partnership Agreement Reference" },
    { key: "shareType", label: "Share Type", type: "select", options: ["Revenue Share", "Profit Share", "Fixed Share"] },
    { key: "activity", label: "Related Project / Activity" }, { key: "sharePeriod", label: "Period" },
    { key: "totalRevenue", label: "Total Revenue / Profit", type: "number" },
    { key: "sharePercent", label: "Agreed Percentage (%)", type: "number" },
  ] },
  "Equipment Purchase": { section: "Purchase Details", recipientType: "Vendor", required: ["purchaseOrderRef"], fields: [
    { key: "purchaseCategory", label: "Purchase Category" }, { key: "purchaseOrderRef", label: "Purchase Order Reference" },
    { key: "vendorInvoiceRef", label: "Vendor Invoice Reference" }, { key: "contactPerson", label: "Contact Person" },
  ] },
  "Contractor Payment": { section: "Contractor Details", recipientType: "Contractor", required: ["grossAmount"], fields: [
    { key: "project", label: "Project / Activity" }, { key: "service", label: "Service" },
    { key: "dealReference", label: "Work / Contract Reference" }, { key: "grossAmount", label: "Gross Amount", type: "number" },
  ] },
  Other: { section: "Payment Details", recipientType: "Other", required: ["grossAmount"], fields: [
    { key: "dealReference", label: "Payment Reference" }, { key: "grossAmount", label: "Gross Amount", type: "number" },
  ] },
};

export function calculateVoucherTotals(voucher: PaymentVoucher) {
  const amount = (value: unknown) => Math.max(0, Number(value) || 0);
  let gross: number;
  switch (voucher.category) {
    case "Employee Payment": gross = amount(voucher.basicSalary) + amount(voucher.allowances); break;
    case "Affiliate Commission": gross = Math.round((amount(voucher.commissionBasisAmount) || amount(voucher.dealAmount)) * amount(voucher.rate)) / 100; break;
    case "Partner Revenue Share": gross = Math.round(amount(voucher.totalRevenue) * amount(voucher.sharePercent)) / 100; break;
    case "Equipment Purchase": gross = (voucher.items ?? []).reduce((sum, item) => sum + amount(item.quantity) * amount(item.unitPrice), 0); break;
    default: gross = amount(voucher.grossAmount ?? voucher.dealAmount ?? voucher.finalAmount);
  }
  const resolve = (value: unknown, mode: "amount" | "percentage" | undefined) => {
    const raw = amount(value);
    return mode === "percentage" ? Math.round(gross * raw) / 100 : raw;
  };
  const charges = resolve(voucher.additionalCharges, voucher.additionalChargeMode);
  const deductions = resolve(voucher.deductions, voucher.deductionMode);
  const tax = resolve(voucher.withholdingTax, voucher.withholdingMode);
  const rawAdjustment = Number(voucher.adjustments) || 0;
  const adjustmentAmount = resolve(Math.abs(rawAdjustment), voucher.adjustmentMode);
  const adjustments = voucher.adjustmentDirection ? adjustmentAmount * (voucher.adjustmentDirection === "less" ? -1 : 1) : rawAdjustment;
  return { gross, charges, deductions, tax, adjustments, net: Math.max(0, gross + charges + adjustments - deductions - tax) };
}

export const RECEIPT_TEMPLATES: DocumentTemplate[] = [
  { id: "receipt-classic", name: "Default Receipt", style: "classic", kind: "receipt" },
  { id: "receipt-modern", name: "Modern Receipt", style: "modern", kind: "receipt" },
];
export const VOUCHER_TEMPLATES: DocumentTemplate[] = [
  { id: "voucher-classic", name: "Default Payment Voucher", style: "classic", kind: "voucher" },
  { id: "voucher-modern", name: "Premium Payment Voucher", style: "modern", kind: "voucher" },
];

export const today = () => new Date().toISOString().slice(0, 10);
export const money = (currency: string, amount: number) => `${currency || "PKR"} ${new Intl.NumberFormat("en-PK", { maximumFractionDigits: 2 }).format(Number.isFinite(amount) ? amount : 0)}`;
export function receiptFromInvoice(invoice: InvoiceType, index: number): Partial<Receipt> {
  const d = invoice.details as any;
  const receiver = invoice.receiver;
  const items = invoice.details.items ?? [];
  return {
    invoiceId: d.invoiceNumber ?? String(index), invoiceNumber: d.invoiceNumber ?? "", invoiceDate: d.invoiceDate ?? "",
    clientName: receiver?.name ?? "", email: receiver?.email ?? "", phone: receiver?.phone ?? "",
    address: receiver?.address ?? "", clientCity: receiver?.city ?? "", clientZipCode: receiver?.zipCode ?? "", clientCountry: receiver?.country ?? "",
    project: d.subject ?? d.invoiceTitle ?? "", service: items.map((item) => item.name).filter(Boolean).join(", "),
    description: items.map((item) => item.description).filter(Boolean).join(" "),
    invoiceTotal: Number(d.totalAmount ?? items.reduce((sum: number, item: any) => sum + Number(item.total || Number(item.quantity || 0) * Number(item.unitPrice || 0)), 0)),
    currency: d.currency ?? "PKR",
  };
}

