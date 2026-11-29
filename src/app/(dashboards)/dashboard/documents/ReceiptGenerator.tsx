"use client";
import { PremiumSelect } from "@/components/ui/premium-select";

import { useEffect, useMemo, useState } from "react";
import { Check, Download, MoreHorizontal, Plus, Printer, RotateCcw, Save, Trash2 } from "lucide-react";
import { outfit } from "@/invoify/lib/fonts";
import type { InvoiceType } from "@/types";
import { FORM_DEFAULT_VALUES, LOCAL_STORAGE_INVOICE_DRAFT_KEY } from "@/invoify/lib/variables";
import { createReceiptNumber, updateReceiptNumberClient } from "@/invoify/lib/invoiceNumber";
import { readSecure, writeSecure } from "@/invoify/lib/secureStore";
import { DocumentPdf } from "./DocumentPdf";
import { receiptFromInvoice, today, type DocumentTemplate, type Receipt } from "./model";
import "../quotation/quotation.css";

const receiptKey = "invoify:receipts";
const input = "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2 text-sm text-white outline-none focus:border-[#00e5bf]";
const fieldLabel = "mb-1 block text-xs font-medium text-slate-400";
const steps = ["Receipt", "Issued By & Received From", "Payment Details", "Payment Description", "Payment Summary"] as const;
const fixedTemplate: DocumentTemplate = { id: "receipt-classic", name: "Payment Receipt", style: "classic", kind: "receipt" };

const blankReceipt = (number = createReceiptNumber("")): Receipt => ({
  id: crypto.randomUUID(), number,
  receiptDate: today(), paymentDate: today(), status: "partial", clientName: "", email: "", phone: "", address: "", invoiceId: "",
  invoiceNumber: "", invoiceDate: "", project: "", service: "", description: "", invoiceTotal: 0, previouslyPaid: 0,
  amountReceived: 0, remaining: 0, paymentType: "Partial Payment", method: "Bank Transfer", transaction: "", currency: "PKR",
  receivedBy: "", notes: "", templateId: fixedTemplate.id, referenceNumber: "", issuerName: "Ceasiun", issuerPhone: "03140262087",
  amountWords: "", quotationNumber: "", signatoryName: "Hammad Hanif", signatoryTitle: "Founder & CEO", companyName: "",
});

const sampleReceipt = (): Receipt => ({
  ...blankReceipt("CRE-1794528000-AK-01"), id: "sample-payment-receipt", receiptDate: "2026-11-13", paymentDate: "2026-11-12",
  clientName: "Ayesha Khan", companyName: "Khan Retail Store", email: "ayesha@example.com", phone: "+92 300 1234567",
  address: "Main Boulevard", clientCity: "Lahore", clientZipCode: "54000", clientCountry: "Pakistan", invoiceNumber: "CZN-INV-0042", quotationNumber: "CZN-QT-0031",
  project: "Corporate Website Redesign", service: "Website Development",
  description: "Partial payment towards Milestone 2 (UI design approval) of the agreed project schedule.",
  invoiceTotal: 100000, previouslyPaid: 20000, amountReceived: 30000, remaining: 50000,
  paymentType: "Partial Payment", method: "Bank Transfer", transaction: "TRX-884213907", referenceNumber: "PR-2026-001",
  amountWords: "Thirty Thousand Rupees Only", issuerName: "Ceasiun", issuerPhone: "03140262087", currency: "PKR",
  receivedBy: "", signatoryName: "Hammad Hanif", signatoryTitle: "Founder & CEO",
});

export default function ReceiptGenerator() {
  const [record, setRecord] = useState<Receipt>(sampleReceipt);
  const [records, setRecords] = useState<Receipt[]>([]);
  const [invoices, setInvoices] = useState<InvoiceType[]>([]);
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [company, setCompany] = useState({ name: FORM_DEFAULT_VALUES.sender.name, tagline: "Your digital growth partner", email: FORM_DEFAULT_VALUES.sender.email, phone: FORM_DEFAULT_VALUES.sender.phone, address: FORM_DEFAULT_VALUES.sender.address, zipCode: FORM_DEFAULT_VALUES.sender.zipCode, city: FORM_DEFAULT_VALUES.sender.city, country: FORM_DEFAULT_VALUES.sender.country, website: "" });

  useEffect(() => {
    let active = true;
    Promise.all([
      readSecure<Receipt[]>(receiptKey),
      readSecure<InvoiceType[]>("savedInvoices"),
      readSecure<InvoiceType>(LOCAL_STORAGE_INVOICE_DRAFT_KEY),
    ]).then(([savedReceipts, savedInvoices, draft]) => {
      if (!active) return;
      const list = Array.isArray(savedInvoices) ? savedInvoices : [];
      setRecords(Array.isArray(savedReceipts) ? savedReceipts : []);
      setInvoices([...list, ...(draft?.details?.invoiceNumber ? [draft] : [])]);
      const brandSource = draft ?? list[0];
      if (brandSource?.sender) setCompany((current) => ({ ...current, ...brandSource.sender, website: brandSource.sender.customInputs?.find((item) => item.key.toLowerCase() === "website")?.value ?? "" }));
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const updatedNumber = updateReceiptNumberClient(record.number, record.clientName);
    if (updatedNumber && updatedNumber !== record.number) {
      setRecord((current) => current.number === record.number ? { ...current, number: updatedNumber } : current);
    }
  }, [record.clientName, record.number, ready]);

  const patch = (key: keyof Receipt, value: string | number) => setRecord((current) => {
    const next = { ...current, [key]: value };
    if (["invoiceTotal", "previouslyPaid", "amountReceived"].includes(key)) {
      next.remaining = Math.max(0, Number(next.invoiceTotal || 0) - Number(next.previouslyPaid || 0) - Number(next.amountReceived || 0));
    }
    return next;
  });

  const patchInvoice = (rawIndex: string) => {
    if (rawIndex === "") { patch("invoiceId", ""); return; }
    const index = Number(rawIndex);
    const invoice = invoices[index];
    if (!invoice) return;
    const mapped = receiptFromInvoice(invoice, index);
    setRecord((current) => ({ ...current, ...mapped, invoiceId: String(index), previouslyPaid: 0, amountReceived: 0, remaining: mapped.invoiceTotal || 0, paymentType: "Partial Payment" }));
  };

  const save = async () => {
    if (!record.number.trim() || !record.clientName.trim() || Number(record.amountReceived) <= 0) {
      setNotice("Enter a receipt number, client name, and a positive amount received."); return;
    }
    if (records.some((item) => item.id !== record.id && item.number.toLowerCase() === record.number.toLowerCase())) {
      setNotice("This receipt number is already in use. Enter a unique number before saving."); return;
    }
    const saved = { ...record, status: record.remaining > 0 ? "partial" as const : "received" as const };
    const list = [saved, ...records.filter((item) => item.id !== saved.id)];
    const ok = await writeSecure(receiptKey, list);
    setRecords(list); setRecord(saved);
    setNotice(ok ? "Receipt saved securely in this browser." : "Could not save. Browser secure storage is unavailable.");
  };

  const startNewReceipt = (reset = false) => {
    if (reset && !window.confirm("Reset the current receipt and clear its form?")) return;
    setRecord(blankReceipt());
    setStep(0);
    setNotice(reset ? "Receipt form reset." : "New receipt started.");
    setActionsOpen(false);
  };

  const download = async (print = false) => {
    const printWindow = print ? window.open("about:blank", "_blank") : null;
    setBusy(true);
    try {
      const source = { ...record, status: record.remaining > 0 ? "partial" as const : "received" as const };
      const response = await fetch("/api/team-documents/receipt", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: source, template: fixedTemplate, company }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || "PDF generation failed. Check the document fields and try again.");
      }
      const url = URL.createObjectURL(await response.blob());
      if (print) {
        if (printWindow) { printWindow.addEventListener("load", () => printWindow.print(), { once: true }); printWindow.location.href = url; }
        else setNotice("Allow pop-ups to print this PDF.");
      } else {
        const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${source.number}.pdf`; anchor.click();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      printWindow?.close(); setNotice(error instanceof Error ? error.message : "Could not generate PDF.");
    } finally { setBusy(false); }
  };

  const field = (label: string, key: keyof Receipt, options: { type?: string; step?: string; placeholder?: string } = {}) => <label className="block"><span className={fieldLabel}>{label}</span><input className={input} type={options.type ?? "text"} step={options.step} placeholder={options.placeholder} value={record[key] ?? ""} onChange={(event) => patch(key, options.type === "number" ? Number(event.target.value) : event.target.value)} /></label>;
  const companyField = (label: string, key: keyof typeof company) => <label className="block"><span className={fieldLabel}>{label}</span><input className={input} value={company[key]} onChange={(event) => setCompany((current) => ({ ...current, [key]: event.target.value }))} /></label>;
  const area = (label: string, key: keyof Receipt) => <label className="block"><span className={fieldLabel}>{label}</span><textarea className={`${input} min-h-24 resize-y`} value={record[key] ?? ""} onChange={(event) => patch(key, event.target.value)} /></label>;
  const select = (label: string, key: keyof Receipt, choices: string[]) => <label className="block"><span className={fieldLabel}>{label}</span><PremiumSelect className={input} value={record[key] ?? ""} onChange={(event) => patch(key, event.target.value)}>{choices.map((choice) => <option key={choice}>{choice}</option>)}</PremiumSelect></label>;
  const existing = useMemo(() => records.map((item) => ({ id: item.id, label: `${item.number} · ${item.clientName}` })), [records]);

  if (!ready) return <div className="flex min-h-[500px] items-center justify-center text-sm text-slate-400">Loading payment receipts…</div>;

  const form = <div className="grid gap-4 sm:grid-cols-2">
    {step === 0 && <>{field("Receipt number", "number")}{field("Receipt date", "receiptDate", { type: "date" })}{field("Payment received date", "paymentDate", { type: "date" })}{field("Reference number", "referenceNumber")}</>}
    {step === 1 && <><div className="sm:col-span-2 border-t border-white/10 pt-3"><h3 className="mb-2 text-sm font-semibold">Issued By: Company details</h3><div className="grid gap-4 sm:grid-cols-2">{companyField("Company name", "name")}{companyField("Phone", "phone")}{companyField("Address", "address")}{companyField("City", "city")}{companyField("Zip / postal code", "zipCode")}{companyField("Country", "country")}{companyField("Email", "email")}</div></div><div className="sm:col-span-2 border-t border-white/10 pt-3"><h3 className="mb-2 text-sm font-semibold">Received From</h3><div className="grid gap-4 sm:grid-cols-2">{field("Recipient name", "clientName")}{field("Business name", "companyName")}{field("Address", "address")}{field("City", "clientCity")}{field("Zip / postal code", "clientZipCode")}{field("Country", "clientCountry")}{field("Email", "email", { type: "email" })}{field("Phone", "phone", { type: "tel" })}</div></div></>}
    {step === 2 && <>{field("Amount received", "amountReceived", { type: "number", step: "0.01" })}{field("Amount in words", "amountWords", { placeholder: "Generated automatically when blank" })}{select("Payment type", "paymentType", ["Advance", "Partial Payment", "Final Payment", "Full Payment"])}{select("Payment method", "method", ["Bank Transfer", "Cash", "Easypaisa", "JazzCash", "Card", "Other"])}{field("Transaction / reference ID", "transaction")}{select("Currency", "currency", ["PKR", "USD", "GBP", "EUR", "AED"])}</>}
    {step === 3 && <><label className="block sm:col-span-2"><span className={fieldLabel}>Fill from existing invoice</span><PremiumSelect className={input} value={record.invoiceId} onChange={(event) => patchInvoice(event.target.value)}><option value="">Select an invoice (optional)</option>{invoices.map((invoice, index) => <option key={`${invoice.details.invoiceNumber}-${index}`} value={index}>{invoice.details.invoiceNumber || "Unnumbered"} · {invoice.receiver?.name || "Client"}</option>)}</PremiumSelect></label>{field("Project name", "project")}{field("Service name", "service")}{field("Related invoice number", "invoiceNumber")}{field("Related quotation number", "quotationNumber")}<div className="sm:col-span-2">{area("Description", "description")}</div></>}
    {step === 4 && <>{field("Total project / invoice amount", "invoiceTotal", { type: "number", step: "0.01" })}{field("Previously paid", "previouslyPaid", { type: "number", step: "0.01" })}{field("Current payment received", "amountReceived", { type: "number", step: "0.01" })}{field("Remaining balance", "remaining", { type: "number", step: "0.01" })}{field("Received by", "receivedBy")}{field("Authorized signatory", "signatoryName")}{field("Signatory title", "signatoryTitle")}</>}
  </div>;

  const progress = ((step + 1) / steps.length) * 100;
  const deleteSaved = async () => {
    const list = records.filter((item) => item.id !== record.id);
    await writeSecure(receiptKey, list);
    setRecords(list); setRecord(blankReceipt()); setStep(0); setNotice("Saved receipt deleted.");
  };
  return <div className={`quote-workspace ${outfit.variable}`}>
    {notice && <p role="status" className="quote-notice">{notice}</p>}
    <div className="quote-workspace-columns">
      <section className="quote-editor-pane">
        <header className="quote-editor-heading">
          <div className="quote-save-line"><span className="quote-save-state"><Check size={14}/>{record.id === "sample-payment-receipt" ? "Prefilled sample · ready to edit" : "Receipt ready to edit"}</span><span className="quote-number">#{record.number}</span></div>
          <div className="quote-step-title"><strong>{steps[step]}</strong><span>Step {step + 1} / {steps.length}</span></div>
          <div className="quote-progress-track"><span style={{ width: `${progress}%` }}/></div>
          <nav aria-label="Receipt form steps" className="quote-step-nav">{steps.map((title, index) => <button key={title} onClick={() => setStep(index)} aria-current={step === index ? "step" : undefined} className={index === step ? "active" : index < step ? "complete" : ""}><span>{index < step ? <Check size={13}/> : index + 1}</span><b>{title}</b></button>)}</nav>
          <div className="quote-save-actions"><PremiumSelect aria-label="Open saved receipt" className={input} value="" onChange={(event) => { const item = records.find((receipt) => receipt.id === event.target.value); if (item) { setRecord(item); setStep(0); setNotice("Saved receipt opened for editing."); } }}><option value="">Open saved receipt…</option>{existing.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</PremiumSelect><button onClick={() => void save()} className="quote-secondary-action"><Save size={15}/>Save receipt</button>{records.some((item) => item.id === record.id) && <button onClick={() => void deleteSaved()} className="quote-secondary-action" aria-label="Delete saved receipt"><Trash2 size={15}/></button>}</div>
        </header>
        <section className="quote-editor-scroll space-y-4">{form}
          <div className="quote-step-actions"><button disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))} className="quote-secondary-action">Previous</button><span>{step + 1} of {steps.length}</span><button disabled={step === steps.length - 1} onClick={() => setStep((value) => Math.min(steps.length - 1, value + 1))} className="quote-next-action">{step === steps.length - 1 ? "Ready to generate" : "Continue"}</button></div>
        </section>
      </section>
      <section className="quote-preview-pane">
        <header className="quote-preview-heading"><div className="quote-toolbar"><div className="quote-toolbar-controls"><span className="quote-control-chip">Document · <b>Payment Receipt</b></span><span className="quote-control-chip">Accent · <b><i/></b></span><span className="quote-control-chip">Font · <b>Inter</b></span><span className="quote-control-chip">Paper · <b>A4</b></span></div><div className="quote-toolbar-actions"><div className="quote-overflow-wrap"><button className="quote-icon-action" aria-label="More receipt actions" aria-expanded={actionsOpen} onClick={() => setActionsOpen((open) => !open)}><MoreHorizontal size={20}/></button>{actionsOpen && <div className="quote-overflow-menu"><button onClick={() => startNewReceipt()}><Plus size={16}/>New Receipt</button><button className="danger" onClick={() => startNewReceipt(true)}><RotateCcw size={16}/>Reset Form</button></div>}</div><button onClick={() => void download(true)} disabled={busy} className="quote-secondary-action"><Printer size={16}/>Print</button><button onClick={() => void download()} disabled={busy} className="quote-generate-action"><Download size={16}/>{busy ? "Generating PDF…" : "Generate PDF"}</button></div></div><div className="quote-live-label">LIVE PREVIEW</div></header>
        <div className="quote-paper-scroll"><div className="quote-paper" style={{ width: "794px", minWidth: "794px" }}><DocumentPdf kind="receipt" data={record} template={fixedTemplate} logo="/ceasiun-logo-black.svg" company={company}/></div></div>
        <footer className="quote-preview-total"><span>{record.clientName || "Receipt recipient"}</span><strong>{record.currency} {Number(record.amountReceived || 0).toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></footer>
      </section>
    </div>
  </div>;
}
