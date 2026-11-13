const DOCUMENT_NUMBER_PATTERN = /^(CIN|CN|CQT)-(\d+)-([A-Z0-9]+)-(\d+)$/;

const lastGeneratedSecond = new Map<string, number>();
const sequenceInSecond = new Map<string, number>();

export function getClientInitials(clientName: string): string {
    const nameParts = clientName.trim().split(/\s+/).filter(Boolean);
    if (nameParts.length === 0) return "XX";

    return (nameParts.length > 1
        ? nameParts.slice(0, 2).map((part) => Array.from(part)[0]).join("")
        : Array.from(nameParts[0])[0]
    ).toUpperCase();
}

/**
 * Uses Unix epoch seconds so the date can be recovered with:
 * new Date(Number(invoiceNumber.split("-")[1]) * 1000)
 */
function createDocumentNumber(prefix: "CIN" | "CQT", clientName: string, now = new Date()): string {
    const epochSeconds = Math.floor(now.getTime() / 1000);

    if (epochSeconds === lastGeneratedSecond.get(prefix)) {
        sequenceInSecond.set(prefix, (sequenceInSecond.get(prefix) ?? 0) + 1);
    } else {
        lastGeneratedSecond.set(prefix, epochSeconds);
        sequenceInSecond.set(prefix, 1);
    }

    return `${prefix}-${epochSeconds}-${getClientInitials(clientName)}-${String(sequenceInSecond.get(prefix)).padStart(2, "0")}`;
}

function updateDocumentNumberClient(number: string, prefix: "CIN" | "CQT", clientName: string): string | null {
    const match = number.match(DOCUMENT_NUMBER_PATTERN);
    if (!match || (match[1] !== prefix && !(prefix === "CIN" && match[1] === "CN"))) return null;

    const [, , epochSeconds, , sequence] = match;
    return `${prefix}-${epochSeconds}-${getClientInitials(clientName)}-${sequence}`;
}

const PAYMENT_DOCUMENT_NUMBER_PATTERN = /^(CRE|CVO|WO)-(\d+)-([A-Z0-9]+)-(\d+)$/;

function createPaymentDocumentNumber(prefix: "CRE" | "CVO", recipientName: string, now = new Date()): string {
    const epochSeconds = Math.floor(now.getTime() / 1000);

    if (epochSeconds === lastGeneratedSecond.get(prefix)) {
        sequenceInSecond.set(prefix, (sequenceInSecond.get(prefix) ?? 0) + 1);
    } else {
        lastGeneratedSecond.set(prefix, epochSeconds);
        sequenceInSecond.set(prefix, 1);
    }

    return `${prefix}-${epochSeconds}-${getClientInitials(recipientName)}-${String(sequenceInSecond.get(prefix)).padStart(2, "0")}`;
}

function updatePaymentDocumentNumberClient(number: string, prefix: "CRE" | "CVO", recipientName: string): string | null {
    const match = number.match(PAYMENT_DOCUMENT_NUMBER_PATTERN);
    if (!match || (match[1] !== prefix && !(prefix === "CVO" && match[1] === "WO"))) return null;
    const [, , epochSeconds, , sequence] = match;
    return `${prefix}-${epochSeconds}-${getClientInitials(recipientName)}-${sequence}`;
}

/** Generates a receipt number with Unix seconds, recipient initials, and a per-second sequence. */
export function createReceiptNumber(recipientName: string, now = new Date()): string {
    return createPaymentDocumentNumber("CRE", recipientName, now);
}

/** Generates a CVO payment voucher number with Unix seconds, recipient initials, and a per-second sequence. */
export function createPaymentVoucherNumber(recipientName: string, now = new Date()): string {
    return createPaymentDocumentNumber("CVO", recipientName, now);
}

export function updateReceiptNumberClient(number: string, recipientName: string): string | null {
    return updatePaymentDocumentNumberClient(number, "CRE", recipientName);
}

export function updatePaymentVoucherNumberClient(number: string, recipientName: string): string | null {
    return updatePaymentDocumentNumberClient(number, "CVO", recipientName);
}

/** Generates an invoice number using Unix epoch seconds and client initials. */
export function createInvoiceNumber(clientName: string, now = new Date()): string {
    return createDocumentNumber("CIN", clientName, now);
}

/** Generates a quotation number using Unix epoch seconds and client initials. */
export function createQuotationNumber(clientName: string, now = new Date()): string {
    return createDocumentNumber("CQT", clientName, now);
}

/** Updates invoice client initials while retaining the original time and sequence. */
export function updateInvoiceNumberClient(invoiceNumber: string, clientName: string): string | null {
    return updateDocumentNumberClient(invoiceNumber, "CIN", clientName);
}

/** Updates quotation client initials while retaining the original time and sequence. */
export function updateQuotationNumberClient(quotationNumber: string, clientName: string): string | null {
    return updateDocumentNumberClient(quotationNumber, "CQT", clientName);
}
