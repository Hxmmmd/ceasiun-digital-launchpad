"use client";
import { PremiumSelect } from "@/components/ui/premium-select";
import { DatePickerInput } from "@/components/ui/date-picker-input";

import { useEffect, useMemo, useState } from "react";
import { Check, Download, MoreHorizontal, Plus, Printer, RotateCcw, Save, Trash2 } from "lucide-react";
import { readSecure, writeSecure } from "@/invoify/lib/secureStore";
import { FORM_DEFAULT_VALUES } from "@/invoify/lib/variables";
import { createPaymentVoucherNumber, updatePaymentVoucherNumberClient } from "@/invoify/lib/invoiceNumber";
import { outfit } from "@/invoify/lib/fonts";
import { calculateVoucherTotals, today, VOUCHER_CATEGORIES, VOUCHER_CATEGORY_FIELDS, type DocumentTemplate, type PaymentVoucher, type VoucherItem } from "./model";
import { DocumentPdf } from "./DocumentPdf";
import "../quotation/quotation.css";

const storageKey = "invoify:paymentVouchers";
const input = "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2 text-sm text-white outline-none focus:border-[#00e5bf]";
const fieldLabel = "mb-1 block text-xs font-medium text-slate-400";
const steps = ["Voucher & Recipient", "Category Details", "Payment & Breakdown", "Authorization"];
const template: DocumentTemplate = { id: "voucher-classic", name: "Payment Voucher", style: "classic", kind: "voucher" };
const blankItem = (): VoucherItem => ({ id: crypto.randomUUID(), name: "", specs: "", quantity: 1, unit: "units", unitPrice: 0 });

const blankVoucher = (number = createPaymentVoucherNumber("")): PaymentVoucher => ({
  id: crypto.randomUUID(), number,
  voucherDate: today(), paymentDate: "", status: "Draft", category: "Employee Payment", payeeName: "", payeeType: "Employee",
  email: "", phone: "", payeeId: "", account: "", payeeAddress: "", payeeCity: "", payeeZipCode: "", payeeCountry: "", affiliateName: "", affiliateId: "", clientName: "", project: "",
  service: "", invoiceNumber: "", closeDate: "", dealReference: "", dealAmount: 0, rate: 0, commission: 0,
  adjustments: 0, finalAmount: 0, amountPaid: 0, currency: "PKR", method: "Bank Transfer", transaction: "",
  paidFrom: "", paidBy: "", approvedBy: "Hammad Hanif", notes: "", templateId: template.id, referenceNumber: "", bank: "",
  grossAmount: 0, additionalCharges: 0, additionalChargeMode: "amount", deductions: 0, deductionMode: "amount", withholdingTax: 0, withholdingMode: "amount", adjustmentMode: "amount", adjustmentDirection: "add", additionalChargeLabel: "Delivery & Installation", deductionLabel: "Other Deductions / Discount", withholdingLabel: "Withholding Tax", amountWords: "", description: "",
  employeeId: "", designation: "", department: "", payType: "Monthly Salary", salaryPeriod: "", basicSalary: 0, allowances: 0,
  referralDate: "", commissionBasisAmount: 0, partnerAgreementRef: "", shareType: "Revenue Share", activity: "", sharePeriod: "",
  totalRevenue: 0, sharePercent: 0, purchaseCategory: "", purchaseOrderRef: "", vendorInvoiceRef: "", contactPerson: "",
  items: [], preparedBy: "", preparedTitle: "", preparedDate: today(), checkedBy: "", checkedTitle: "", checkedDate: "", approvedTitle: "Founder & CEO",
  approvedDate: today(), authorizationDate: today(), receivedBy: "", receivedTitle: "Recipient signature", receivedDate: "",
});

const sampleVoucher = (): PaymentVoucher => ({
  ...blankVoucher("CVO-1794528000-UT-01"), id: "sample-payment-voucher", voucherDate: "2026-11-13", paymentDate: "2026-11-14",
  status: "Approved", category: "Employee Payment", payeeName: "Usman Tariq", payeeType: "Employee", email: "usman.tariq@example.com",
  phone: "+92 333 5550198", payeeAddress: "Johar Town", payeeCity: "Lahore", payeeZipCode: "54782", payeeCountry: "Pakistan", referenceNumber: "PAY-2026-0021",
  bank: "Sample Bank Ltd", account: "XXXX XXXX 6021", method: "Bank Transfer", transaction: "TRX-902114553",
  description: "Monthly salary for October 2026", employeeId: "CZN-EMP-014", designation: "Frontend Developer",
  department: "Development", payType: "Monthly Salary", salaryPeriod: "October 2026", basicSalary: 120000, allowances: 15000,
  additionalChargeLabel: "Additional Charges", additionalCharges: 0, additionalChargeMode: "amount", withholdingLabel: "Withholding Tax", withholdingTax: 8100, withholdingMode: "amount",
  deductionLabel: "Other Deductions", deductions: 2000, deductionMode: "amount", adjustments: 0, adjustmentMode: "amount", adjustmentDirection: "add",
  amountWords: "One Lakh Twenty Four Thousand Nine Hundred Rupees Only", preparedBy: "Sana Malik", preparedTitle: "Finance Executive", preparedDate: "2026-11-13", authorizationDate: "2026-11-13",
  checkedBy: "", checkedTitle: "", checkedDate: "", approvedBy: "Hammad Hanif", approvedTitle: "Founder & CEO",
  approvedDate: "2026-11-13", receivedBy: "Usman Tariq", receivedTitle: "Recipient signature", receivedDate: "",
});

const categoryKeys = Array.from(new Set(Object.values(VOUCHER_CATEGORY_FIELDS).flatMap((category) => category.fields.map((field) => field.key))));

export default function PaymentVoucherGenerator() {
  const [voucher, setVoucher] = useState<PaymentVoucher>(sampleVoucher);
  const [saved, setSaved] = useState<PaymentVoucher[]>([]);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionsOpen, setActionsOpen] = useState(false);
  const [company, setCompany] = useState({ name: FORM_DEFAULT_VALUES.sender.name, tagline: "Your digital growth partner", email: FORM_DEFAULT_VALUES.sender.email, phone: FORM_DEFAULT_VALUES.sender.phone, address: FORM_DEFAULT_VALUES.sender.address, zipCode: FORM_DEFAULT_VALUES.sender.zipCode, city: FORM_DEFAULT_VALUES.sender.city, country: FORM_DEFAULT_VALUES.sender.country, website: "" });
  const totals = useMemo(() => calculateVoucherTotals(voucher), [voucher]);
  const config = VOUCHER_CATEGORY_FIELDS[voucher.category] ?? VOUCHER_CATEGORY_FIELDS.Other;
  const savedOptions = useMemo(() => saved.map((item) => ({ id: item.id, label: `${item.number} · ${item.payeeName}` })), [saved]);

  useEffect(() => {
    let active = true;
    Promise.all([readSecure<PaymentVoucher[]>(storageKey), readSecure<any>("invoify:quotationDraft"), readSecure<any>("savedInvoices")]).then(([records, draft, invoices]) => {
      if (!active) return;
      setSaved(Array.isArray(records) ? records.map((record) => ({ ...blankVoucher(), ...record, referenceNumber: record.referenceNumber || record.purchaseOrderRef || record.vendorInvoiceRef || "", description: record.description || record.dealReference || "", commissionBasisAmount: record.commissionBasisAmount || record.dealAmount || 0, grossAmount: record.grossAmount ?? (record.category === "Affiliate Commission" ? 0 : record.finalAmount || 0), items: Array.isArray(record.items) ? record.items : [] })) : []);
      const source = draft?.company ?? (Array.isArray(invoices) ? invoices[0]?.sender : undefined);
      if (source) setCompany((current) => ({ ...current, ...source, website: source.website ?? source.customInputs?.find((field: { key: string; value: string }) => field.key.toLowerCase() === "website")?.value ?? "" }));
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const updatedNumber = updatePaymentVoucherNumberClient(voucher.number, voucher.payeeName);
    if (updatedNumber && updatedNumber !== voucher.number) {
      setVoucher((current) => current.number === voucher.number ? { ...current, number: updatedNumber } : current);
    }
  }, [voucher.number, voucher.payeeName, ready]);

  const patch = (key: keyof PaymentVoucher, value: string | number) => setVoucher((current) => {
    if (key === "payeeName") {
      const nextPayee = String(value);
      const shouldSyncRecipient = !current.receivedBy || current.receivedBy === current.payeeName;
      return { ...current, payeeName: nextPayee, ...(shouldSyncRecipient ? { receivedBy: nextPayee } : {}) };
    }
    return { ...current, [key]: value };
  });
  const changeCategory = (category: string) => {
    const empty = Object.fromEntries(categoryKeys.map((key) => [key, typeof voucher[key] === "number" ? 0 : ""]));
    setVoucher((current) => ({ ...current, ...empty, category, payeeName: "", receivedBy: "", approvedBy: current.approvedBy || "Hammad Hanif", payeeType: VOUCHER_CATEGORY_FIELDS[category]?.recipientType ?? "Other", email: "", phone: "", payeeAddress: "", payeeCity: "", payeeZipCode: "", payeeCountry: "", bank: "", account: "", grossAmount: 0, additionalCharges: 0, deductions: 0, withholdingTax: 0, additionalChargeLabel: "Additional Charges", deductionLabel: category === "Equipment Purchase" ? "Supplier Discount" : "Other Deductions", withholdingLabel: "Withholding Tax", adjustments: 0, amountWords: "", items: category === "Equipment Purchase" ? [blankItem()] : [], rate: category === "Affiliate Commission" ? 10 : 0 }));
  };
  const updateItem = (id: string, key: keyof VoucherItem, value: string | number) => setVoucher((current) => ({ ...current, items: (current.items ?? []).map((item) => item.id === id ? { ...item, [key]: value } : item) }));
  const addItem = () => setVoucher((current) => ({ ...current, items: [...(current.items ?? []), blankItem()] }));
  const removeItem = (id: string) => setVoucher((current) => ({ ...current, items: (current.items ?? []).filter((item) => item.id !== id) }));

  const normalized = (): PaymentVoucher => ({ ...voucher, grossAmount: totals.gross, commission: voucher.category === "Affiliate Commission" ? totals.gross : voucher.commission, finalAmount: totals.net, amountPaid: voucher.status === "Paid" ? totals.net : voucher.amountPaid, paidBy: voucher.paidBy || voucher.approvedBy || (voucher.status === "Paid" ? "Authorized signatory" : ""), status: voucher.status });
  const validate = () => {
    if (!voucher.number.trim() || !voucher.payeeName.trim()) return "Enter a voucher number and recipient name.";
    if (!voucher.method) return "Choose a payment method.";
    const missing = config.required.find((key) => {
      const value = voucher[key];
      return typeof value === "number" ? value <= 0 : !String(value ?? "").trim();
    });
    if (missing) return `Complete the required ${config.fields.find((field) => field.key === missing)?.label ?? String(missing)} field.`;
    if (voucher.category === "Equipment Purchase" && (!(voucher.items?.length) || voucher.items.some((item) => !item.name.trim() || item.quantity <= 0))) return "Add at least one purchased item with a name and quantity.";
    if (totals.net <= 0) return "The net amount must be greater than zero.";
    if (voucher.status === "Paid" && !voucher.paymentDate) return "Enter the payment date for a Paid voucher.";
    return "";
  };
  const save = async () => {
    const error = validate();
    if (error) { setNotice(error); return; }
    if (saved.some((item) => item.id !== voucher.id && item.number.toLowerCase() === voucher.number.toLowerCase())) { setNotice("This voucher number is already in use."); return; }
    const next = normalized();
    const list = [next, ...saved.filter((item) => item.id !== next.id)];
    const ok = await writeSecure(storageKey, list);
    setSaved(list); setVoucher(next); setNotice(ok ? "Payment voucher saved securely in this browser." : "Could not save. Browser secure storage is unavailable.");
  };
  const remove = async () => {
    const list = saved.filter((item) => item.id !== voucher.id);
    await writeSecure(storageKey, list); setSaved(list); setVoucher(blankVoucher()); setStep(0); setNotice("Saved voucher deleted.");
  };
  const startNewVoucher = (reset = false) => {
    if (reset && !window.confirm("Reset the current voucher and clear its form?")) return;
    setVoucher(blankVoucher());
    setStep(0);
    setNotice(reset ? "Voucher form reset." : "New voucher started.");
    setActionsOpen(false);
  };
  const download = async (print = false) => {
    const error = validate();
    if (error) { setNotice(error); return; }
    const printWindow = print ? window.open("about:blank", "_blank") : null;
    setBusy(true);
    try {
      const response = await fetch("/api/team-documents/voucher", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: normalized(), template, company }) });
      if (!response.ok) { const result = await response.json().catch(() => null); throw new Error(result?.error || "PDF generation failed. Check the voucher details and try again."); }
      const url = URL.createObjectURL(await response.blob());
      if (print) {
        if (printWindow) { printWindow.addEventListener("load", () => printWindow.print(), { once: true }); printWindow.location.href = url; }
        else setNotice("Allow pop-ups to print this PDF.");
      } else { const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${voucher.number}.pdf`; anchor.click(); }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) { printWindow?.close(); setNotice(error instanceof Error ? error.message : "Could not generate PDF."); }
    finally { setBusy(false); }
  };

  const field = (label: string, key: keyof PaymentVoucher, type = "text", stepValue = "0.01") => <label className="block" key={String(key)}><span className={fieldLabel}>{label}</span>{type === "date" ? <DatePickerInput className={input} value={String(voucher[key] ?? "")} onChange={(event) => patch(key, event.target.value)} /> : <input className={input} type={type} min={type === "number" && key !== "adjustments" ? 0 : undefined} max={type === "number" && ((key === "additionalCharges" && voucher.additionalChargeMode === "percentage") || (key === "withholdingTax" && voucher.withholdingMode === "percentage") || (key === "deductions" && voucher.deductionMode === "percentage") || (key === "adjustments" && voucher.adjustmentMode === "percentage")) ? 100 : undefined} step={type === "number" ? stepValue : undefined} value={typeof voucher[key] === "string" || typeof voucher[key] === "number" ? voucher[key] : ""} onChange={(event) => patch(key, type === "number" ? Number(event.target.value) : event.target.value)} />}</label>;
  const companyField = (label: string, key: keyof typeof company) => <label className="block"><span className={fieldLabel}>{label}</span><input className={input} value={company[key]} onChange={(event) => setCompany((current) => ({ ...current, [key]: event.target.value }))} /></label>;
  const area = (label: string, key: keyof PaymentVoucher) => <label className="block" key={String(key)}><span className={fieldLabel}>{label}</span><textarea className={`${input} min-h-20 resize-y`} value={typeof voucher[key] === "string" || typeof voucher[key] === "number" ? voucher[key] : ""} onChange={(event) => patch(key, event.target.value)} /></label>;
  const select = (label: string, key: keyof PaymentVoucher, options: string[], onChange?: (value: string) => void) => <label className="block" key={String(key)}><span className={fieldLabel}>{label}</span><PremiumSelect className={input} value={typeof voucher[key] === "string" || typeof voucher[key] === "number" ? voucher[key] : ""} onChange={(event) => onChange ? onChange(event.target.value) : patch(key, event.target.value)}>{options.map((option) => <option key={option} value={option}>{option === "add" ? "Add to payment" : option === "less" ? "Deduct from payment" : option}</option>)}</PremiumSelect></label>;
  const modeSelect = (label: string, key: "additionalChargeMode" | "withholdingMode" | "deductionMode" | "adjustmentMode") => <label className="block" key={key}><span className={fieldLabel}>{label}</span><PremiumSelect className={input} value={voucher[key] ?? "amount"} onChange={(event) => patch(key, event.target.value)}><option value="amount">Fixed amount</option><option value="percentage">Percentage of gross</option></PremiumSelect></label>;

  if (!ready) return <div className="flex min-h-[500px] items-center justify-center text-sm text-slate-400">Loading payment vouchers…</div>;

  const categoryFields = config.fields.map((item) => item.type === "select" ? select(item.label, item.key, item.options ?? []) : field(item.label, item.key, item.type === "number" ? "number" : item.type === "date" ? "date" : "text"));
  const itemsEditor = voucher.category === "Equipment Purchase" && <div className="space-y-3 sm:col-span-2"><div className="flex items-center justify-between"><h3 className="text-sm font-semibold">Items Purchased</h3><button onClick={addItem} className="inline-flex items-center gap-1 text-xs font-medium text-[#00e5bf]"><Plus size={14}/>Add item</button></div>{(voucher.items ?? []).map((item, index) => <div key={item.id} className="rounded-lg border border-white/10 p-3"><div className="mb-2 flex items-center justify-between"><p className="text-xs font-medium text-slate-400">Item {index + 1}</p><button aria-label={`Remove item ${index + 1}`} onClick={() => removeItem(item.id)} className="text-slate-400 hover:text-red-300"><Trash2 size={15}/></button></div><div className="grid gap-3 sm:grid-cols-2">{([["Item name", "name", "text"], ["Specifications / model", "specs", "text"], ["Quantity", "quantity", "number"], ["Unit", "unit", "text"], ["Unit price", "unitPrice", "number"]] as const).map(([label, key, type]) => <label key={key}><span className={fieldLabel}>{label}</span><input className={input} type={type} min={type === "number" ? 0 : undefined} step={type === "number" ? "0.01" : undefined} value={item[key]} onChange={(event) => updateItem(item.id, key, type === "number" ? Number(event.target.value) : event.target.value)} /></label>)}<div><span className={fieldLabel}>Line total</span><div className="rounded-lg bg-white/5 px-3 py-2 text-sm">{voucher.currency} {(item.quantity * item.unitPrice).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></div></div></div>)}</div>;

  const progress = ((step + 1) / steps.length) * 100;
  return <div className={`quote-workspace ${outfit.variable}`}>
    {notice && <p role="status" className="quote-notice">{notice}</p>}
    <div className="quote-workspace-columns">
      <section className="quote-editor-pane">
        <header className="quote-editor-heading">
          <div className="quote-save-line"><span className="quote-save-state"><Check size={14}/>{voucher.id === "sample-payment-voucher" ? "Prefilled employee sample · ready to edit" : "Voucher ready to edit"}</span><span className="quote-number">#{voucher.number}</span></div>
          <div className="quote-step-title"><strong>{steps[step]}</strong><span>Step {step + 1} / {steps.length}</span></div>
          <div className="quote-progress-track"><span style={{ width: `${progress}%` }}/></div>
          <nav aria-label="Payment voucher steps" className="quote-step-nav">{steps.map((title, index) => <button key={title} onClick={() => setStep(index)} aria-current={step === index ? "step" : undefined} className={index === step ? "active" : index < step ? "complete" : ""}><span>{index < step ? <Check size={13}/> : index + 1}</span><b>{title}</b></button>)}</nav>
          <div className="quote-save-actions"><PremiumSelect aria-label="Open saved payment voucher" className={input} value="" onChange={(event) => { const item = saved.find((savedVoucher) => savedVoucher.id === event.target.value); if (item) { setVoucher(item); setStep(0); setNotice("Saved voucher opened for editing."); } }}><option value="">Open saved voucher…</option>{savedOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</PremiumSelect><button onClick={() => void save()} className="quote-secondary-action"><Save size={15}/>Save voucher</button>{saved.some((item) => item.id === voucher.id) && <button onClick={() => void remove()} className="quote-secondary-action" aria-label="Delete saved voucher"><Trash2 size={15}/></button>}</div>
        </header>
        <section className="quote-editor-scroll space-y-4">
          {step === 0 && <div className="grid gap-3 sm:grid-cols-2">{select("Payment category", "category", [...VOUCHER_CATEGORIES], changeCategory)}{field("Voucher number", "number")}{field("Voucher date", "voucherDate", "date")}{field("Related invoice / PO / claim number", "referenceNumber")}<div className="sm:col-span-2 border-t border-white/10 pt-3"><h2 className="mb-2 text-sm font-semibold">Issued By: Company details</h2><div className="grid gap-3 sm:grid-cols-2">{companyField("Company name", "name")}{companyField("Address", "address")}{companyField("City", "city")}{companyField("Zip / postal code", "zipCode")}{companyField("Country", "country")}{companyField("Email", "email")}{companyField("Phone", "phone")}</div></div><div className="sm:col-span-2 border-t border-white/10 pt-3"><h2 className="mb-2 text-sm font-semibold">Recipient</h2><div className="grid gap-3 sm:grid-cols-2">{field(config.recipientType === "Employee" ? "Employee name *" : config.recipientType === "Affiliate" ? "Affiliate name *" : config.recipientType === "Vendor" ? "Vendor / supplier name *" : config.recipientType === "Partner" ? "Partner name *" : "Payee name *", "payeeName")}{field("Recipient type", "payeeType")}<div className="sm:col-span-2">{area("Address", "payeeAddress")}</div>{field("City", "payeeCity")}{field("Zip / postal code", "payeeZipCode")}{field("Country", "payeeCountry")}{field("Email", "email", "email")}{field("Phone", "phone", "tel")}{field("Recipient bank", "bank")}{field("Recipient account (masked)", "account")}</div></div></div>}
          {step === 1 && <div className="grid gap-3 sm:grid-cols-2">{categoryFields}{itemsEditor}</div>}
          {step === 2 && <div className="grid gap-3 sm:grid-cols-2">{select("Status", "status", ["Draft", "Pending", "Pending Approval", "Approved", "Paid"])}{field("Payment date", "paymentDate", "date")}{select("Payment method", "method", ["Bank Transfer", "Cash", "Easypaisa", "JazzCash", "Card", "Other"])}{field("Bank transaction ID", "transaction")}{select("Currency", "currency", ["PKR", "USD", "GBP", "EUR", "AED", "SAR", "CAD", "AUD"])}<div className="sm:col-span-2">{area("Payment description", "description")}</div><div className="sm:col-span-2 mt-2 border-t border-white/10 pt-3"><h2>Payment Breakdown</h2><div className="grid gap-3 sm:grid-cols-2"><label><span className={fieldLabel}>{["Other", "Contractor Payment"].includes(voucher.category) ? "Gross amount" : "Gross amount (calculated)"}</span><div className="rounded-lg bg-white/5 px-3 py-2 text-sm">{voucher.currency} {totals.gross.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></label>{field("Additional charge label", "additionalChargeLabel")}{field("Additional charges", "additionalCharges", "number")}{modeSelect("Charge entry", "additionalChargeMode")}{field("Withholding label", "withholdingLabel")}{field("Withholding tax", "withholdingTax", "number")}{modeSelect("Withholding entry", "withholdingMode")}{field("Deduction label", "deductionLabel")}{field("Deductions / discounts / bank charges", "deductions", "number")}{modeSelect("Deduction entry", "deductionMode")}{field("Adjustment", "adjustments", "number")}{modeSelect("Adjustment entry", "adjustmentMode")}{select("Adjustment direction", "adjustmentDirection", ["add", "less"], (value) => patch("adjustmentDirection", value as "add" | "less"))}<label><span className={fieldLabel}>Net amount paid</span><div className="rounded-lg bg-[#00e5bf]/10 px-3 py-2 text-sm font-semibold text-[#9af5e6]">{voucher.currency} {totals.net.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></label></div><p className="mt-2 text-xs text-slate-400">Net = gross + charges + adjustments − withholding − deductions. Gross is calculated from the selected category.</p></div></div>}
          {step === 3 && <div className="grid gap-3 sm:grid-cols-2">{field("Prepared by", "preparedBy")}{field("Prepared by position / title", "preparedTitle")}{field("Checked & approved by", "approvedBy")}{field("Approver position / title", "approvedTitle")}{field("Received by", "receivedBy")}{field("Recipient signature label", "receivedTitle")}{field("Authorization date", "authorizationDate", "date")}</div>}
          <div className="quote-step-actions"><button disabled={step === 0} onClick={() => setStep((current) => Math.max(0, current - 1))} className="quote-secondary-action">Previous</button><span>{step + 1} of {steps.length}</span><button disabled={step === steps.length - 1} onClick={() => setStep((current) => Math.min(steps.length - 1, current + 1))} className="quote-next-action">{step === steps.length - 1 ? "Ready to generate" : "Continue"}</button></div>
        </section>
      </section>
      <section className="quote-preview-pane">
        <header className="quote-preview-heading"><div className="quote-toolbar"><div className="quote-toolbar-controls"><span className="quote-control-chip">Document · <b>Payment Voucher</b></span><span className="quote-control-chip">Accent · <b><i/></b></span><span className="quote-control-chip">Font · <b>Inter</b></span><span className="quote-control-chip">Paper · <b>A4</b></span></div><div className="quote-toolbar-actions"><div className="quote-overflow-wrap"><button className="quote-icon-action" aria-label="More payment voucher actions" aria-expanded={actionsOpen} onClick={() => setActionsOpen((open) => !open)}><MoreHorizontal size={20}/></button>{actionsOpen && <div className="quote-overflow-menu"><button onClick={() => startNewVoucher()}><Plus size={16}/>New Payment Voucher</button><button className="danger" onClick={() => startNewVoucher(true)}><RotateCcw size={16}/>Reset Form</button></div>}</div><button onClick={() => void download(true)} disabled={busy} className="quote-secondary-action"><Printer size={16}/>Print</button><button onClick={() => void download()} disabled={busy} className="quote-generate-action"><Download size={16}/>{busy ? "Generating PDF…" : "Generate PDF"}</button></div></div><div className="quote-live-label">LIVE PREVIEW</div></header>
        <div className="quote-paper-scroll"><div className="quote-paper" style={{ width: "794px", minWidth: "794px" }}><DocumentPdf kind="voucher" data={normalized()} template={template} logo="/ceasiun-logo-black.svg" company={company}/></div></div>
        <footer className="quote-preview-total"><span>{voucher.payeeName || "Voucher recipient"} · {voucher.category}</span><strong>{voucher.currency} {totals.net.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></footer>
      </section>
    </div>
  </div>;
}
