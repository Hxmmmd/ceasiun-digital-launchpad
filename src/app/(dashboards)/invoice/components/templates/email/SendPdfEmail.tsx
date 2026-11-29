import { BASE_URL } from "@/invoify/lib/variables";

type SendPdfEmailProps = {
    invoiceNumber: string;
};

export default function SendPdfEmail({ invoiceNumber }: SendPdfEmailProps) {
    const logo = `${BASE_URL}/assets/img/invoify-logo.png`;
    const safeInvoiceNumber = invoiceNumber.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    })[character]!);

    return (
        `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ready</title></head><body style="margin:0;background:#f3f4f6;font-family:Arial,sans-serif;color:#111827"><div style="display:none;max-height:0;overflow:hidden">Your invoice #${safeInvoiceNumber} is ready for download</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f4f6"><tr><td align="center" style="padding:40px 16px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border:1px solid #111827;border-radius:6px"><tr><td style="padding:16px 40px"><img src="${logo}" width="200" height="120" alt="Invoify Logo" style="display:block;object-fit:contain"><h1 style="font-size:24px;line-height:1.25">Thanks for using Invoify!</h1><p>We&#39;re pleased to inform you that your invoice <strong>#${safeInvoiceNumber}</strong> is ready for download. Please find the attached PDF document.</p><hr style="border:0;border-top:1px solid #e5e7eb;margin:24px 0"><p>Best Regards,<br>Invoify Team</p></td></tr></table></td></tr></table></body></html>`
    );
}
