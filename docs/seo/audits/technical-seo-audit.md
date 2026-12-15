# Technical SEO Audit — Ceasiun
**Date:** 2026-11-30
**Auditor:** Ceasiun SEO Team (Claude Code session)

---

## Summary

Initial technical SEO audit of ceasiun.com conducted from project source code inspection.

**Audit method:** Source code review (cannot access live server performance, real Lighthouse scores, or Search Console data without verified property access)

---

## 1. Crawlability & Indexability

| Check | Status | Notes |
|-------|--------|-------|
| robots.txt exists | ✅ Fixed | Improved to explicitly allow AI crawlers |
| sitemap.xml generated | ✅ Fixed | Now includes all service pages + blog posts |
| `<html lang="en">` | ✅ | Root layout has lang attribute |
| Canonical URLs | ✅ | Most pages have canonical set |
| noindex on internal pages | ✅ | /api/, /dashboard/, /crm/ disallowed in robots |
| Duplicate content risks | ⚠️ | Service slug pages via [slug] and hardcoded service paths both exist — need monitoring |

**Issues fixed this session:**
- Added all 11 service slug pages to sitemap (previously only 2)
- Added blog posts to sitemap (were missing)
- robots.ts now explicitly allows GPTBot, PerplexityBot, ClaudeBot, anthropic-ai for AI search
- robots.ts disallows /dashboard/, /crm/, /auth/, /invoice/, /chat/

---

## 2. Metadata Quality

| Page | Title | Description | Canonical | OG |
|------|-------|-------------|-----------|-----|
| / (homepage) | ✅ via root layout | ✅ improved | ✅ | ✅ improved |
| /about | ✅ | ✅ | ✅ | ❌ missing |
| /services | ✅ | ✅ | ✅ | ❌ missing |
| /services/[slug] | ✅ improved | ✅ | ✅ | ✅ added |
| /blog | ✅ improved | ✅ improved | ✅ | ✅ added |
| /blog/[slug] | ✅ | ✅ | ✅ | ✅ |
| /careers | ✅ | ✅ | ✅ | ❌ missing |
| /contact | ✅ | ✅ | ✅ | ❌ missing |

**Remaining:** About, careers, contact, work, process, team pages need OG metadata added.

---

## 3. Structured Data

| Schema Type | Status | Notes |
|-------------|--------|-------|
| Organization | ✅ expanded | Added knowsAbout, hasOfferCatalog, logo ImageObject |
| WebSite | ✅ improved | Added description, potentialAction (SearchAction) |
| Article (blog posts) | ✅ | Includes headline, description, author, publisher, datePublished |
| BreadcrumbList | ❌ | Not yet implemented |
| FAQPage | ❌ | FAQ content on homepage not marked up |
| Service schema | ❌ | Individual service pages lack Service schema |

**Priority remaining:** Add FAQPage schema to homepage FAQ, add Service schema to service pages, add BreadcrumbList to service and blog pages.

---

## 4. Content Quality

| Item | Status |
|------|--------|
| Total blog posts | 22 (11 service insights + 10 new substantive + 1 core web vitals + 1 AI automation) |
| Thin content | ⚠️ 11 service insight posts are 150-200 words each — need expansion |
| New substantive posts | ✅ 10 posts added (500-900 words each) |
| Inline markdown support | ✅ Fixed (bold, italic, code now rendered) |
| Ordered list support | ✅ Added |

---

## 5. Internal Linking

| Item | Status |
|------|--------|
| Blog → Service CTAs | ✅ Added category-based service CTA to all article pages |
| Related articles | ✅ Added (same-category, up to 3) |
| Blog listing navigation | ✅ Category filter pills |
| Sitemap internal links | ✅ All major pages included |
| Orphaned blog posts | ❌ Old service insight posts not surfaced from service pages |

---

## 6. Performance (Cannot measure without live access)

**Known risks:**
- Homepage is "use client" with framer-motion animations — potential hydration overhead
- styles.css is 13,000+ lines — could benefit from code splitting
- TechBackground (animated canvas) on homepage — potential LCP impact

**Recommended checks (requires Lighthouse):**
- Run Lighthouse on homepage, top service pages, and a blog post
- Check LCP, CLS, INP on mobile
- Verify image sizes (no large unoptimised images found in source, but cover_url for blog posts is null — when real images are added, ensure Next.js Image component is used)

---

## 7. AI Search (GEO) Improvements

| Item | Status |
|------|--------|
| llms.txt created | ✅ Created at /public/llms.txt |
| AI crawlers allowed in robots.txt | ✅ GPTBot, PerplexityBot, ClaudeBot, anthropic-ai all explicitly allowed |
| Organization schema | ✅ Comprehensive entity data |
| Blog content crawlable | ✅ Static generation (SSG), not client-only |
| Business entity consistency | ✅ "Ceasiun" used consistently throughout |

---

## 8. Remaining Issues

### High Priority
1. OG metadata missing on about, careers, contact, work, process, team pages
2. Service pages (11 short service insight posts) need content expansion
3. FAQPage schema not added to homepage
4. Service schema not added to service pages
5. No real images for blog posts (cover_url is null) — impacts rich results

### Medium Priority
6. BreadcrumbList schema missing
7. Title template mismatch — homepage uses "Ceasiun — Digital Agency & Technology Partner" but root template is "%s — Ceasiun" (homepage is "use client" so template doesn't apply there)
8. No IndexNow implementation — could speed up Bing indexing

### Low Priority
9. Twitter card images not set (cards will use fallback)
10. styles.css code splitting would improve performance

---

## 9. Search Console & Analytics Status

**Google Search Console:** Cannot verify status from source code. Website property at https://ceasiun.com requires verification via DNS record or HTML tag. The Google verification token (`3Be8a7HHWWiGPIsTK8ZHSaGTTzbxnIgEt5KkeBy-H1A`) is present in metadata — this will function once verified.

**Action required:** Log into Google Search Console, add property for https://ceasiun.com, and submit the sitemap at https://ceasiun.com/sitemap.xml

**Bing Webmaster Tools:** No Bing verification found in source. Set up at https://www.bing.com/webmasters/

**Google Analytics:** No GA4 measurement ID found in source code. Required for traffic data.

---

## 10. URL Structure Review

| Issue | Recommendation |
|-------|---------------|
| `/services/app-development/ios-development/` and `/services/app-development/ios-app-development/` both appear to exist | Audit for duplication, consolidate if same content |
| Blog slugs are descriptive and SEO-friendly | ✅ No changes needed |
| Service slugs are short but clear | ✅ Acceptable |
| No trailing slashes inconsistency noted | Monitor |
