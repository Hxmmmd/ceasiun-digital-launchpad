import { NextRequest, NextResponse } from "next/server";
import { isAuthEnabled } from "@/lib/auth-maintenance";
import React from "react";
import { ceasiunLogoDataUrl } from "@/lib/ceasiun-logo";
import { QuotationDocument } from "@/app/(dashboards)/dashboard/quotation/QuotationDocument";
import {
    calculateQuotation,
    QuotationSchema,
    type Quotation,
} from "@/invoify/lib/quotation";
import { parseJsonBody } from "@/invoify/lib/server/validateRequest";
import { withPdfPage } from "@/invoify/services/invoice/server/pdfPage";
import { PDF_TAILWIND_CSS } from "@/invoify/lib/pdfStyles.generated";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
    if (!isAuthEnabled)
        return NextResponse.json({ error: "Authentication is temporarily unavailable." }, { status: 503 });
    const parsed = await parseJsonBody(req, QuotationSchema);
    if (!parsed.ok) return parsed.response;
    const quote = parsed.data as Quotation;
    const totals = calculateQuotation(quote);
    const allocated = quote.milestones.reduce(
        (sum, item) => sum + item.amount,
        0,
    );
    if (allocated > totals.total + 0.01)
        return NextResponse.json(
            { error: "Payment milestones cannot exceed the quotation total" },
            { status: 400 },
        );
    try {
        const html = (await import("react-dom/server")).renderToStaticMarkup(
            React.createElement(QuotationDocument, {
                quote,
                brandLogo: ceasiunLogoDataUrl,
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
                `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0">${html}</body></html>`,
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
                margin: { top: 0, right: 0, bottom: 0, left: 0 },
            });
        });
        const filename = `${quote.quotationNumber.replace(/[^a-zA-Z0-9_-]/g, "-")}.pdf`;
        return new NextResponse(new Uint8Array(pdf), {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `inline; filename=${filename}`,
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        console.error("Quotation PDF generation error:", error);
        return NextResponse.json(
            {
                error: "Failed to generate quotation PDF",
                ...(process.env.NODE_ENV !== "production" &&
                error instanceof Error
                    ? { detail: error.message }
                    : {}),
            },
            { status: 500 },
        );
    }
}
