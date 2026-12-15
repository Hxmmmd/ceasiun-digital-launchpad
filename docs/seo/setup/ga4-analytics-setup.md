# GA4 Analytics Setup

## Status

No GA4 Measurement ID is currently configured. The implementation is in place and waits only for the ID.

---

## Implementation (already done)

`src/app/layout.tsx` loads GA4 when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set:

```tsx
{GA_ID && (
    <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
              gtag('js',new Date());gtag('config','${GA_ID}',{page_path:window.location.pathname});`}
        </Script>
    </>
)}
```

`strategy="afterInteractive"` means the script loads after hydration — no impact on Core Web Vitals (LCP, FID, CLS).

---

## Steps to activate

### 1. Create a GA4 property

1. Go to https://analytics.google.com
2. Admin → Create Property → enter `ceasiun.com`
3. Choose **Web** as platform
4. Enter site URL and stream name (e.g. "Ceasiun Website")
5. Copy the **Measurement ID** — format: `G-XXXXXXXXXX`

### 2. Set the environment variable

**Local development** — add to `.env.local`:
```
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

**Cloudflare Workers production** — set via Cloudflare dashboard:
1. Workers & Pages → `ceasiun-digital-launchpad` (or your worker name)
2. Settings → Environment Variables → Add variable:
   - Name: `NEXT_PUBLIC_GA_MEASUREMENT_ID`
   - Value: `G-XXXXXXXXXX`
   - Mark as plain text (not secret — it's public)
3. Re-deploy the worker for the variable to take effect

> **Note:** `NEXT_PUBLIC_*` variables are baked into the bundle at build time. The Cloudflare env var must be set before `opennextjs-cloudflare build` runs, not at runtime.

### 3. Verify tracking

After deploy:
1. Open the site in a browser
2. In GA4 → Reports → Realtime — confirm your session appears
3. Check the browser network tab for requests to `google-analytics.com/g/collect`

---

## Cloudflare Workers compatibility

This implementation is fully compatible with Cloudflare Workers:

- Scripts load from Google CDN on the client — no server-side calls
- `next/script` with `afterInteractive` is a client-only operation
- No Node.js-only APIs used
- No server-side data processing
- `NEXT_PUBLIC_*` variables are embedded at build time, not fetched at runtime

---

## Events tracked automatically

By default, GA4 tracks:
- `page_view` — on every navigation
- `scroll` — 90% scroll depth
- `click` — outbound links
- `session_start`, `first_visit`

No custom event code is needed for baseline analytics.
