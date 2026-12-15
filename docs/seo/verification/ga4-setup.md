# Google Analytics 4 Setup — Ceasiun

**Status:** GA4 is not yet configured. The measurement ID env var is not set.

---

## Steps to Set Up GA4

1. Go to [Google Analytics](https://analytics.google.com)
2. Create a new GA4 property: "Ceasiun" → property name, Pakistan timezone, PKR currency
3. Create a Web data stream: `https://ceasiun.com`
4. Copy the Measurement ID (format: `G-XXXXXXXXXX`)

---

## Wiring GA4 into the Site

The site uses Next.js App Router. Add GA4 via the root layout:

**Option A — Google Tag Manager (recommended):**
1. Create a GTM container
2. Add GA4 configuration tag in GTM
3. Set `NEXT_PUBLIC_GTM_ID=GTM-XXXXXXX` in `.env`
4. Add GTM snippet to `src/app/layout.tsx`

**Option B — Direct gtag (simpler):**

Add to `src/app/layout.tsx` `<head>` section:
```tsx
<Script
  src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA4_ID}`}
  strategy="afterInteractive"
/>
<Script id="ga4-init" strategy="afterInteractive">
  {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${process.env.NEXT_PUBLIC_GA4_ID}');`}
</Script>
```

Set `NEXT_PUBLIC_GA4_ID=G-XXXXXXXXXX` in `.env`.

---

## Key Events to Track

| Event | Description | Priority |
|---|---|---|
| `generate_lead` | Contact form submission | Critical |
| `page_view` | Standard page view | Auto (GA4 default) |
| `scroll` | 90% page scroll | Auto |
| `click` outbound | Links to external sites | Auto |
| `file_download` | PDF/deck downloads | High |

---

## Cloudflare Workers Note

For the Cloudflare Workers deployment, also set the env var in the Cloudflare Dashboard under Workers & Pages → Settings → Environment Variables. Next.js `NEXT_PUBLIC_*` vars must be set at build time (not runtime), so set them in the Wrangler build config or the Cloudflare deployment environment.

---

## Linking GA4 to Search Console

After both are set up:
1. In GA4: Admin → Product Links → Search Console Links
2. Connect the GSC property for `ceasiun.com`
3. This enables the "Organic Search" acquisition report with keyword data
