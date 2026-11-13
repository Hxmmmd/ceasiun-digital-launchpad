// Types
import { SignatureColor, SignatureFont } from "@/types";

/**
 * Environment
 */
export const ENV = process.env.NODE_ENV;

/**
 * Websites
 */
/**
 * Canonical origin, used for metadataBase, canonicals, hreflang, the sitemap
 * and JSON-LD.
 *
 * Read from the environment so a preview deployment or a future custom domain
 * does not need a code change — and, more importantly, so those deployments
 * stop advertising the production URL as their canonical. Falls back to the
 * current production host. No trailing slash.
 */
export const BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://invoify.vercel.app"
).replace(/\/$/, "");
export const AUTHOR_WEBSITE = "https://aliabb.vercel.app";
export const AUTHOR_GITHUB = "https://github.com/al1abb";

/**
 * API endpoints
 */
export const GENERATE_PDF_API = "/api/invoice/generate";
export const SEND_PDF_API = "/api/invoice/send";
export const EXPORT_INVOICE_API = "/api/invoice/export";
export const WARM_BROWSER_API = "/api/invoice/warm";

/**
 * External API endpoints
 */
export const CURRENCIES_API =
  "https://openexchangerates.org/api/currencies.json";

/**
 * Local storage
 */
export const LOCAL_STORAGE_INVOICE_DRAFT_KEY = "invoify:invoiceDraft";

/**
 * Trailing debounce for the draft autosave. Long enough that ordinary typing
 * never triggers a write, short enough that the "Saved" indicator settles while
 * the user is still looking at it.
 */
export const DRAFT_SAVE_DEBOUNCE_MS = 600;

/**
 * Tailwind
 */
export const TAILWIND_CDN =
  "https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css";

/**
 * Google
 */
export const GOOGLE_SC_VERIFICATION = process.env.GOOGLE_SC_VERIFICATION;

/**
 * Nodemailer
 */
export const NODEMAILER_EMAIL = process.env.NODEMAILER_EMAIL;
export const NODEMAILER_PW = process.env.NODEMAILER_PW;

/** Fixed language used by the website and invoice labels. */
export const DEFAULT_LOCALE = "en";
export const dirForLocale = (_locale: string): "ltr" => "ltr";


/**
 * Signature variables
 */
export const SIGNATURE_COLORS: SignatureColor[] = [
  { name: "black", label: "Black", color: "rgb(0, 0, 0)" },
  { name: "dark blue", label: "Dark Blue", color: "rgb(0, 0, 128)" },
  {
    name: "crimson",
    label: "Crimson",
    color: "#DC143C",
  },
];

export const SIGNATURE_FONTS: SignatureFont[] = [
  {
    name: "Dancing Script",
    variable: "var(--font-dancing-script)",
  },
  { name: "Parisienne", variable: "var(--font-parisienne)" },
  {
    name: "Great Vibes",
    variable: "var(--font-great-vibes)",
  },
  {
    name: "Alex Brush",
    variable: "var(--font-alex-brush)",
  },
];

/**
 * Form date options
 */
export const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
};

export const SHORT_DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
};

/**
 * Form defaults
 */
const DEFAULT_SENDER_VALUES = {
  name: "Ceasiun",
  address: "Suite #1020, 10th Floor, Uni Plaza",
  zipCode: "74000",
  city: "Karachi",
  country: "Pakistan",
  email: "ceasiun@gmail.com",
  phone: "+92-314-0268076",
};

const DEFAULT_RECEIVER_VALUES = {
  name: "",
  address: "",
  zipCode: "",
  city: "Karachi",
  country: "Pakistan",
  email: "client@gmail.com",
  phone: "+92",
};

export const FORM_DEFAULT_VALUES = {
  sender: { ...DEFAULT_SENDER_VALUES, customInputs: [] },
  receiver: {
    ...DEFAULT_RECEIVER_VALUES,
    customInputs: [],
  },
  details: {
    invoiceLogo: DEFAULT_INVOICE_LOGO,
    invoiceNumber: "",
    invoiceDate: "",
    dueDate: "",
    items: [
      {
        name: "",
        description: "",
        quantity: 0,
        unitPrice: 0,
        total: 0,
      },
    ],
    currency: "PKR",
    language: "English",
    taxDetails: {
      amount: 0,
      amountType: "amount",
      taxID: "",
    },
    discountDetails: {
      amount: 0,
      amountType: "amount",
    },
    shippingDetails: {
      cost: 0,
      costType: "amount",
    },
    paymentInformation: {
      bankName: "",
      accountName: "",
      accountNumber: "",
    },
    additionalNotes: "",
    paymentTerms: "",
    totalAmountInWords: "",
    pdfTemplate: 1,
    // `as const` so fontId/density keep their literal types and satisfy the
    // enums in ThemeSchema rather than widening to string.
    theme: {
      accentColor: "#4F46E5",
      fontId: "outfit",
      density: "comfortable",
    } as const,
  },
};

export function createNewInvoiceDefaults(createdAt = new Date()) {
  const invoiceDate = new Date(createdAt);
  const dueDate = new Date(createdAt);
  const dayOfMonth = dueDate.getDate();

  // Clamp to the last day of the following month (for example, Jan 31 -> Feb 28).
  dueDate.setDate(1);
  dueDate.setMonth(dueDate.getMonth() + 1);
  const lastDayOfDueMonth = new Date(
    dueDate.getFullYear(),
    dueDate.getMonth() + 1,
    0
  ).getDate();
  dueDate.setDate(Math.min(dayOfMonth, lastDayOfDueMonth));

  return {
    ...FORM_DEFAULT_VALUES,
    sender: { ...FORM_DEFAULT_VALUES.sender, customInputs: [] },
    receiver: { ...FORM_DEFAULT_VALUES.receiver, customInputs: [] },
    details: {
      ...FORM_DEFAULT_VALUES.details,
      invoiceDate: invoiceDate.toLocaleDateString("en-US", DATE_OPTIONS),
      dueDate: dueDate.toLocaleDateString("en-US", DATE_OPTIONS),
      items: FORM_DEFAULT_VALUES.details.items.map((item) => ({ ...item })),
    },
  };
}

/**
 * ? DEV Only
 * Form auto fill values for testing
 */
export const FORM_FILL_VALUES = {
  sender: { ...DEFAULT_SENDER_VALUES },
  receiver: { ...DEFAULT_RECEIVER_VALUES },
  details: {
    invoiceLogo: DEFAULT_INVOICE_LOGO,
    invoiceNumber: "",
    invoiceDate: new Date(),
    dueDate: new Date(),
    items: [
    ],
    currency: "PKR",
    language: "English",
    taxDetails: {
      amount: 15,
      amountType: "percentage",
      taxID: "987654321",
    },
    discountDetails: {
      amount: 0,
      amountType: "percentage",
    },
    shippingDetails: {
      cost: 0,
      costType: "percentage",
    },
    paymentInformation: {
      bankName: "EasyPaisa",
      accountName: "Muhammad Hammad Hanif",
      accountNumber: "+92-317-2240910",
    },
    additionalNotes: "Thank you for your business",
    paymentTerms: "Net 30",
    signature: {
      data: "",
    },
    subTotal: "0",
    totalAmount: "0",
    totalAmountInWords: "Eight Hundred Fifty",
    pdfTemplate: 1,
    // `as const` so fontId/density keep their literal types and satisfy the
    // enums in ThemeSchema rather than widening to string.
    theme: {
      accentColor: "#4F46E5",
      fontId: "outfit",
      density: "comfortable",
    } as const,
  },
};
import { DEFAULT_INVOICE_LOGO } from "@/invoify/lib/defaultInvoiceLogo";

