# Lighthouse Audit — ceasiun.com

**Audited:** 2026-11-30  
**Tool:** Lighthouse CLI 13.6.0  
**Target:** https://ceasiun.com (live production — OLD deploy, pre-SEO changes)  
**Note:** These scores reflect the previous deployment, not the current local codebase with all SEO improvements applied.

---

## Scores

| Category | Desktop | Mobile | Target |
|---|---|---|---|
| Performance | **37** ❌ | **57** ❌ | 90+ |
| Accessibility | **88** ⚠️ | **88** ⚠️ | 90+ |
| Best Practices | **100** ✅ | **100** ✅ | 90+ |
| SEO | **92** ✅ | **92** ✅ | 95+ |

---

## Core Web Vitals — Desktop

| Metric | Value | Status |
|---|---|---|
| First Contentful Paint | 0.4s | ✅ Excellent |
| Largest Contentful Paint | 4.9s | ❌ Needs improvement (target < 2.5s) |
| Total Blocking Time | 7,810ms | ❌ Critical (target < 200ms) |
| Cumulative Layout Shift | 0 | ✅ Perfect |
| Speed Index | 8.7s | ❌ Slow |
| Time to Interactive | 9.1s | ❌ Slow |

## Core Web Vitals — Mobile

| Metric | Value | Status |
|---|---|---|
| First Contentful Paint | 2.1s | ⚠️ Acceptable |
| Largest Contentful Paint | 2.1s | ✅ Good (target < 2.5s) |
| Total Blocking Time | 14,290ms | ❌ Critical |
| Cumulative Layout Shift | 0 | ✅ Perfect |
| Speed Index | 13.0s | ❌ Very slow |
| Time to Interactive | 18.6s | ❌ Very slow |

---

## Root Cause Analysis

### Primary Issue: Total Blocking Time (TBT)

**TBT 7,810ms desktop / 14,290ms mobile** — the most severe bottleneck.

Lighthouse identified:
- Main thread script evaluation: **15.3 seconds**
- Total main thread work: **20 seconds**
- Dominant script: `29c-wq48_8rj6.js` and `1pws0g0p5cvh6.js`
- Unused JavaScript: ~112 KB saveable

**Root cause:** This is a monorepo Next.js app that contains both the public website and the CRM dashboard. All CRM code (Prisma client, authentication libraries, dashboard components) is bundled into shared chunks that load on every page including the public homepage. The shared chunk size is significantly larger than a pure public website would have.

**This is a pre-existing architectural issue not caused by SEO changes.**

### Secondary Issue: LCP (desktop)

LCP of 4.9s on desktop is caused by JavaScript blocking the main thread before the LCP element (likely the homepage hero heading) can be fully rendered. Since FCP is 0.4s, the HTML renders quickly but JS delays the LCP trigger.

### Positive Finding: Mobile LCP

Mobile LCP of 2.1s is within the "Good" threshold (< 2.5s), suggesting the initial HTML delivery and resource loading is fast. The issue is entirely on the JS execution side.

### Positive Finding: CLS = 0

CLS is perfect (0) on both desktop and mobile. No layout shifts. The design system and font loading are working correctly.

---

## Accessibility Issues Found (all pre-existing)

### Fixed in this session:
1. `aria-allowed-attr` — `timeline-node` divs used `aria-expanded`/`aria-haspopup` without `role="button"`. **Fixed:** Added `role="button" tabIndex={0}` + keyboard handler.
2. `aria-required-children` — `role="list"` containers had mixed children (nodes + connector elements). **Fixed:** Changed `role="list"` → `role="group"`.
3. `aria-required-children` — `company-mega-panel` had `role="menu"` with non-menuitem info panel. **Fixed:** Changed to `role="navigation"`.
4. `color-contrast` — `--muted-foreground: oklch(0.56 0.014 240)` (#6d767c) gave 4.48:1 contrast against dark background. **Fixed:** Changed to `oklch(0.585 0.014 240)` for ≥4.5:1 contrast.

### Estimated score after fixes: 90-92+

---

## Performance Optimization Recommendations

### Quick wins (within SEO scope):
1. The new SVG visuals are inline SVG — no image requests ✅
2. GA4 uses `afterInteractive` — no LCP impact ✅
3. Font loading via `next/font` with `display: swap` ✅

### Requires architectural work (outside SEO scope):
1. **Bundle splitting**: Separate CRM code from public website bundles. Consider `next.config.mjs` package entry optimization or sub-path routing strategy.
2. **Dynamic imports**: Lazy-load dashboard-specific libraries (Prisma, auth, etc.) — these should not be in shared chunks loaded on public pages.
3. **Third-party script deferral**: Any third-party scripts should use `strategy="lazyOnload"`.

### Expected score improvement after deploy:
- Accessibility: 88 → ~92+ (ARIA fixes deployed)
- SEO: 92 → ~95 (improved metadata, structured data, blog routes deployed)
- Performance: Unlikely to significantly improve without bundle splitting (pre-existing architectural issue)

---

## Comparison: Old Deploy vs New Deploy

The scores above are from the **old production deployment**. The new deployment will include:
- All 25 blog posts (25 new routes indexed by Google)
- Improved OG metadata
- Google verification tag (confirmed present in old deploy)
- BreadcrumbList + Service schema
- Corrected `NEXT_PUBLIC_SITE_URL` (must be set to `https://ceasiun.com` in Cloudflare env)
- ARIA accessibility fixes
- Improved contrast ratio

Re-run Lighthouse after deployment to get updated scores.
