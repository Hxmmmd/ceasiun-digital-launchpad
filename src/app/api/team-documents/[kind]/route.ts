import React from "react";
import { NextRequest, NextResponse } from "next/server";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import { z } from "zod";
import { ceasiunLogoDataUrl } from "@/lib/ceasiun-logo";
import { DocumentPdf } from "@/app/(dashboards)/dashboard/documents/DocumentPdf";
import {
    calculateVoucherTotals,
    RECEIPT_TEMPLATES,
    VOUCHER_CATEGORY_FIELDS,
    VOUCHER_TEMPLATES,
} from "@/app/(dashboards)/dashboard/documents/model";
import { PDF_TAILWIND_CSS } from "@/invoify/lib/pdfStyles.generated";
import { withPdfPage } from "@/invoify/services/invoice/server/pdfPage";

export const runtime = "nodejs";
export const maxDuration = 60;
const str = z.string().max(20_000).optional().default("");
const base = {
    id: z.string().max(100),
    number: z.string().trim().min(1).max(100),
    currency: z.string().trim().min(3).max(3).default("PKR"),
    templateId: z.string().max(100),
};
const receiptSchema = z.object({
    ...base,
    receiptDate: str,
    paymentDate: str,
    status: z.enum(["received", "partial"]),
    clientName: z.string().trim().min(1).max(500),
    companyName: str,
    email: str,
    phone: str,
    address: str,
    clientCity: str,
    clientZipCode: str,
    clientCountry: str,
    invoiceId: str,
    invoiceNumber: str,
    invoiceDate: str,
    quotationNumber: str,
    project: str,
    service: str,
    description: str,
    invoiceTotal: z.number().finite().nonnegative(),
    previouslyPaid: z.number().finite().nonnegative(),
    amountReceived: z.number().finite().positive(),
    remaining: z.number().finite().nonnegative(),
    paymentType: str,
    method: str,
    transaction: str,
    referenceNumber: str,
    issuerName: str,
    issuerPhone: str,
    amountWords: str,
    signatoryName: str,
    signatoryTitle: str,
    receivedBy: str,
    notes: str,
});
const nonnegative = z.number().finite().nonnegative().optional().default(0);
const voucherSchema = z.object({
    ...base,
    voucherDate: str,
    paymentDate: str,
    status: z.enum([
        "Draft",
        "Pending",
        "Paid",
        "Approved",
        "Pending Approval",
    ]),
    category: z.enum([
        "Affiliate Commission",
        "Contractor Payment",
        "Employee Payment",
        "Partner Revenue Share",
        "Equipment Purchase",
        "Other",
    ]),
    payeeName: z.string().trim().min(1).max(500),
    payeeType: str,
    email: str,
    phone: str,
    payeeId: str,
    account: str,
    affiliateName: str,
    affiliateId: str,
    clientName: str,
    project: str,
    service: str,
    invoiceNumber: str,
    closeDate: str,
    dealReference: str,
    dealAmount: nonnegative,
    rate: z.number().finite().min(0).max(100),
    commission: nonnegative,
    adjustments: z.number().finite(),
    adjustmentMode: z.enum(["amount", "percentage"]).optional(),
    adjustmentDirection: z.enum(["add", "less"]).optional(),
    finalAmount: nonnegative,
    amountPaid: nonnegative,
    method: str,
    transaction: str,
    paidFrom: str,
    paidBy: str,
    approvedBy: str,
    notes: str,
    referenceNumber: str,
    bank: str,
    payeeAddress: str,
    payeeCity: str,
    payeeZipCode: str,
    payeeCountry: str,
    receivedBy: str,
    grossAmount: nonnegative,
    additionalCharges: nonnegative,
    additionalChargeMode: z.enum(["amount", "percentage"]).optional(),
    deductions: nonnegative,
    deductionMode: z.enum(["amount", "percentage"]).optional(),
    withholdingTax: nonnegative,
    withholdingMode: z.enum(["amount", "percentage"]).optional(),
    additionalChargeLabel: str,
    deductionLabel: str,
    withholdingLabel: str,
    amountWords: str,
    description: str,
    employeeId: str,
    designation: str,
    department: str,
    payType: str,
    salaryPeriod: str,
    basicSalary: nonnegative,
    allowances: nonnegative,
    referralDate: str,
    commissionBasisAmount: nonnegative,
    partnerAgreementRef: str,
    shareType: str,
    activity: str,
    sharePeriod: str,
    totalRevenue: nonnegative,
    sharePercent: z.number().finite().min(0).max(100).optional().default(0),
    purchaseCategory: str,
    purchaseOrderRef: str,
    vendorInvoiceRef: str,
    contactPerson: str,
    items: z
        .array(
            z.object({
                id: z.string().max(100),
                name: str,
                specs: str,
                quantity: nonnegative,
                unit: str,
                unitPrice: nonnegative,
            }),
        )
        .max(100)
        .optional()
        .default([]),
    preparedBy: str,
    preparedTitle: str,
    preparedDate: str,
    authorizationDate: str,
    checkedBy: str,
    checkedTitle: str,
    checkedDate: str,
    approvedTitle: str,
    approvedDate: str,
    receivedTitle: str,
    receivedDate: str,
});
const templateSchema = z.object({
    id: z.string().max(100),
    name: z.string().trim().min(1).max(100),
    style: z.enum(["classic", "modern"]),
    kind: z.enum(["receipt", "voucher"]),
});

export async function POST(
    request: NextRequest,
    context: RouteContext<"/api/team-documents/[kind]">,
) {
    if (!isAuthEnabled)
        return NextResponse.json({ error: "Authentication is temporarily unavailable." }, { status: 503 });
    const { kind } = await context.params;
    if (kind !== "receipt" && kind !== "voucher")
        return NextResponse.json(
            { error: "Unknown document type" },
            { status: 404 },
        );
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid JSON body" },
            { status: 400 },
        );
    }
    const wrapper = z
        .object({
            data: kind === "receipt" ? receiptSchema : voucherSchema,
            template: templateSchema,
            logo: z.string().max(3_000_000).optional().default(""),
            company: z
                .object({
                    name: z.string().max(500).optional(),
                    tagline: z.string().max(500).optional(),
                    email: z.string().max(500).optional(),
                    phone: z.string().max(200).optional(),
                    address: z.string().max(1000).optional(),
                    zipCode: z.string().max(100).optional(),
                    city: z.string().max(500).optional(),
                    country: z.string().max(500).optional(),
                    website: z.string().max(500).optional(),
                })
                .optional(),
        })
        .safeParse(body);
    if (!wrapper.success)
        return NextResponse.json(
            {
                error: "Document fields are incomplete or invalid",
                issues: wrapper.error.issues.map((issue) => ({
                    path: issue.path,
                    message: issue.message,
                })),
            },
            { status: 400 },
        );
    const {
        data,
        template: requestedTemplate,
        logo: customLogo,
        company,
    } = wrapper.data;
    const templateList =
        kind === "receipt" ? RECEIPT_TEMPLATES : VOUCHER_TEMPLATES;
    const template = templateList.find(
        (item) =>
            item.id === requestedTemplate.id &&
            item.style === requestedTemplate.style &&
            item.kind === kind,
    );
    // User-created named templates are allowed, but their style and document type are constrained.
    const safeTemplate =
        template ??
        (requestedTemplate.kind === kind ? requestedTemplate : null);
    if (!safeTemplate)
        return NextResponse.json(
            { error: "Template does not match this document" },
            { status: 400 },
        );
    const logo = /^data:image\/(png|jpe?g|svg\+xml|webp);base64,/i.test(
        customLogo,
    )
        ? customLogo
        : ceasiunLogoDataUrl;
    if (kind === "voucher") {
        const voucher = data as z.infer<typeof voucherSchema>;
        const totals = calculateVoucherTotals(voucher as any);
        const requirements = VOUCHER_CATEGORY_FIELDS[voucher.category];
        const missing = requirements?.required.find((key) => {
            const value = (voucher as any)[key];
            return typeof value === "number"
                ? value <= 0
                : !String(value ?? "").trim();
        });
        if (!voucher.method || !totals.net || missing)
            return NextResponse.json(
                { error: "Complete the required payment and category fields" },
                { status: 400 },
            );
        if (
            voucher.category === "Equipment Purchase" &&
            (!voucher.items?.length ||
                voucher.items.some(
                    (item: any) => !item.name.trim() || item.quantity <= 0,
                ))
        )
            return NextResponse.json(
                { error: "Add purchased items with a name and quantity" },
                { status: 400 },
            );
        const calculated = totals.net;
        if (
            voucher.status === "Paid" &&
            (!voucher.paymentDate ||
                !voucher.method ||
                voucher.amountPaid <= 0 ||
                !voucher.paidBy.trim())
        )
            return NextResponse.json(
                {
                    error: "Paid vouchers require payment date, method, amount paid, and paid by",
                },
                { status: 400 },
            );
        if (
            voucher.status === "Paid" &&
            Math.abs(voucher.amountPaid - calculated) > 0.01
        )
            return NextResponse.json(
                {
                    error: "Paid vouchers must record the full final payable amount",
                },
                { status: 400 },
            );
    }
    try {
        const html = (await import("react-dom/server")).renderToStaticMarkup(
            React.createElement(DocumentPdf, {
                kind,
                data: data as any,
                template: safeTemplate,
                logo,
                company,
            }),
        );
        const pdf = await withPdfPage(async (page) => {
            await page.setViewport({
                width: 794,
                height: 1123,
                deviceScaleFactor: 1,
            });
            await page.emulateMediaType("print");
            await page.setContent(
                `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${html}</body></html>`,
                { waitUntil: "domcontentloaded", timeout: 30000 },
            );
            await page.addStyleTag({ content: PDF_TAILWIND_CSS });
            await page
                .evaluate(() => document.fonts.ready.then(() => undefined))
                .catch(() => undefined);
            return page.pdf({
                format: "a4",
                printBackground: true,
                preferCSSPageSize: true,
                scale: kind === "voucher" ? 0.92 : 0.96,
                margin: { top: 0, right: 0, bottom: 0, left: 0 },
            });
        });
        const filename = `${data.number.replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;
        return new NextResponse(new Uint8Array(pdf), {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `inline; filename="${filename}"`,
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        console.error(`${kind} PDF generation error:`, error);
        return NextResponse.json(
            { error: "Failed to generate document PDF" },
            { status: 500 },
        );
    }
}
