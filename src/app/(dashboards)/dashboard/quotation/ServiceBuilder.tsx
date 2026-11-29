"use client";
import { PremiumSelect } from "@/components/ui/premium-select";
import { DatePickerInput } from "@/components/ui/date-picker-input";

import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import type { QuotationField, QuotationLine, QuotationService } from "@/invoify/lib/quotation";
import { QUOTATION_SERVICES, serviceById } from "@/invoify/lib/quotationServices";

const label = "mb-1 block text-xs font-medium text-slate-400";
const input = "w-full rounded-lg border border-white/10 bg-[#121923] px-3 py-2 text-sm text-white outline-none focus:border-[#00e5bf]";
const OPTIONAL_DETAIL_FIELDS = new Set([
  "technology", "knowledgeSource", "provider", "workflows", "agentPurpose", "dataSources",
  "database", "api", "authentication", "deployment", "maintenance", "operatingSystems", "cloud", "duration", "notes",
]);

export function ServiceBuilder({ services, money, onAdd, onUpdate, onRemove, onMove, onUpdateField, onAddLine, onUpdateLine, onAddCustomField }: {
  services: QuotationService[]; money: (amount: number) => string; onAdd: (catalogId: string) => void;
  onUpdate: (id: string, update: Partial<QuotationService>) => void; onRemove: (id: string) => void; onMove: (id: string, direction: -1 | 1) => void;
  onUpdateField: (serviceId: string, fieldId: string, value: string | string[] | number | boolean) => void;
  onAddLine: (serviceId: string) => void; onUpdateLine: (serviceId: string, lineId: string, key: keyof QuotationLine, value: string | number) => void;
  onAddCustomField: (serviceId: string) => void;
}) {
  return <div className="space-y-4">
    <div className="flex flex-wrap items-end justify-between gap-2"><div><h3 className="font-medium">Services in this quotation</h3><p className="mt-1 text-xs text-slate-500">Each service has its own requirements, deliverables, and pricing.</p></div><PremiumSelect aria-label="Add a service" className={`${input} max-w-xs`} value="" onChange={(event) => { if (event.target.value) onAdd(event.target.value); event.target.value = ""; }}><option value="">+ Add a service…</option>{QUOTATION_SERVICES.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</PremiumSelect></div>
    {services.map((service, index) => {
      const definition = serviceById(service.catalogId);
      const selectedType = String(service.fields.aiType ?? service.fields.websiteType ?? service.fields.applicationType ?? service.projectType);
      let configuredFields = definition?.fields ?? [];
      if (service.catalogId === "ai_automation") {
        const chatbot = /chatbot|assistant/i.test(selectedType);
        const workflow = /workflow|automation/i.test(selectedType);
        const agent = /agent/i.test(selectedType);
        const visible = chatbot ? ["aiType", "channels", "knowledgeSource", "provider", "functionality", "integrations"]
          : workflow ? ["aiType", "workflows", "integrations", "provider", "functionality"]
          : agent ? ["aiType", "agentPurpose", "integrations", "dataSources", "provider"]
          : ["aiType", "provider", "functionality", "integrations"];
        configuredFields = configuredFields.filter((field) => visible.includes(field.id));
      }
      const selectorField = service.catalogId === "website" ? "websiteType" : service.catalogId === "ai_automation" ? "aiType" : service.catalogId === "mobile" || service.catalogId === "desktop" ? "applicationType" : "";
      configuredFields = configuredFields.filter((field) => field.id !== selectorField);
      const fields = [...configuredFields, ...service.customFields];
      const mainFields = fields.filter((field) => !OPTIONAL_DETAIL_FIELDS.has(field.id));
      const optionalFields = fields.filter((field) => OPTIONAL_DETAIL_FIELDS.has(field.id));
      const renderField = (field: QuotationField) => service.customFields.some((custom) => custom.id === field.id) ? <div key={field.id} className="space-y-2"><label><span className={label}>Custom field label</span><input className={input} value={field.label} onChange={(e) => onUpdate(service.id, { customFields: service.customFields.map((custom) => custom.id === field.id ? { ...custom, label: e.target.value } : custom) })}/></label><Field field={field} value={service.fields[field.id]} onChange={(value) => onUpdateField(service.id, field.id, value)}/></div> : <Field key={field.id} field={field} value={service.fields[field.id]} onChange={(value) => onUpdateField(service.id, field.id, value)}/>;
      return <article key={service.id} className="space-y-3 rounded-lg border border-white/10 bg-[#121923] p-3">
        <header className="flex items-center justify-between gap-2"><strong>{service.name || "Custom service"}</strong><div className="flex gap-1"><button title="Move service up" disabled={index === 0} onClick={() => onMove(service.id, -1)} className="rounded p-1 text-slate-300 disabled:opacity-30"><ChevronUp size={16}/></button><button title="Move service down" disabled={index === services.length - 1} onClick={() => onMove(service.id, 1)} className="rounded p-1 text-slate-300 disabled:opacity-30"><ChevronDown size={16}/></button><button title="Remove service" onClick={() => onRemove(service.id)} className="rounded p-1 text-red-300"><Trash2 size={16}/></button></div></header>
        {service.catalogId === "custom" && <div className="grid gap-3 sm:grid-cols-2"><label><span className={label}>Custom service name</span><input className={input} value={service.name} onChange={(e) => onUpdate(service.id, { name: e.target.value })}/></label><label><span className={label}>Category</span><input className={input} value={service.category} onChange={(e) => onUpdate(service.id, { category: e.target.value })}/></label></div>}
        <div className="grid gap-3 sm:grid-cols-2"><label><span className={label}>Service / project type</span><PremiumSelect aria-label="Service or project type" className={input} value={service.projectType} onChange={(e) => onUpdate(service.id, { projectType: e.target.value })}><option value="">Select a type…</option>{(definition?.projectTypes ?? ["Custom service"]).map((type) => <option key={type}>{type}</option>)}</PremiumSelect></label><label><span className={label}>Service description</span><input className={input} value={service.description} onChange={(e) => onUpdate(service.id, { description: e.target.value })} placeholder="Describe the service group"/></label></div>
        {mainFields.length > 0 && <div className="grid gap-3 sm:grid-cols-2">{mainFields.map(renderField)}</div>}
        {optionalFields.length > 0 && <details className="rounded-md border border-white/10 px-3 py-2"><summary className="cursor-pointer text-sm font-medium text-slate-300">Optional technical details <span className="font-normal text-slate-500">(add only if useful to the client)</span></summary><div className="mt-3 grid gap-3 sm:grid-cols-2">{optionalFields.map(renderField)}</div></details>}
        <div><div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-medium">Deliverables and pricing</h4><button onClick={() => onAddLine(service.id)} className="text-xs text-[#00e5bf]">+ Add deliverable</button></div>{service.deliverables.map((line) => <div key={line.id} className="mb-2 grid gap-2 rounded bg-[#171e28] p-2 sm:grid-cols-2"><input aria-label="Deliverable name" className={input} value={line.name} onChange={(e) => onUpdateLine(service.id, line.id, "name", e.target.value)} placeholder="Deliverable"/><input aria-label="Deliverable description" className={input} value={line.description} onChange={(e) => onUpdateLine(service.id, line.id, "description", e.target.value)} placeholder="Description"/><label><span className={label}>Quantity</span><input type="number" min="0" className={input} value={line.quantity} onChange={(e) => onUpdateLine(service.id, line.id, "quantity", Math.max(0, Number(e.target.value) || 0))}/></label><label><span className={label}>Rate</span><input type="number" min="0" step="0.01" className={input} value={line.unitPrice} onChange={(e) => onUpdateLine(service.id, line.id, "unitPrice", Math.max(0, Number(e.target.value) || 0))}/></label><div className="flex items-center justify-between text-xs sm:col-span-2"><span>Amount: {money(line.quantity * line.unitPrice)}</span><button aria-label="Remove deliverable" className="text-red-300" onClick={() => onUpdate(service.id, { deliverables: service.deliverables.filter((item) => item.id !== line.id) })}>Remove</button></div></div>)}</div>
        {service.catalogId === "custom" && <button onClick={() => onAddCustomField(service.id)} className="text-xs text-[#00e5bf]">+ Add custom service field</button>}
      </article>;
    })}
  </div>;
}

function Field({ field, value, onChange }: { field: QuotationField; value: string | string[] | number | boolean | undefined; onChange: (value: string | string[] | number | boolean) => void }) {
  const options = field.options ?? [];
  if (field.type === "checkbox") return <label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)}/>{field.label}</label>;
  return <label><span className={label}>{field.label}</span>{field.type === "textarea" ? <textarea rows={2} className={input} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}/> : field.type === "select" ? <PremiumSelect className={input} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}><option value="">Select…</option>{options.map((item) => <option key={item}>{item}</option>)}</PremiumSelect> : field.type === "multiselect" ? <PremiumSelect multiple className={`${input} min-h-24`} value={Array.isArray(value) ? value : []} onChange={(e) => onChange(Array.from(e.target.selectedOptions, (option) => option.value))}>{options.map((item) => <option key={item}>{item}</option>)}</PremiumSelect> : field.type === "date" ? <DatePickerInput className={input} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}/> : <input type={field.type === "number" ? "number" : "text"} className={input} value={String(value ?? "")} onChange={(e) => onChange(field.type === "number" ? Math.max(0, Number(e.target.value) || 0) : e.target.value)}/>}</label>;
}
