# Keyword Cannibalization Audit

**Generated:** 2026-11-30  
**Scope:** 25 published blog posts + 13 service pages

---

## Methodology

Compared primary keywords across all pages. Pages with the same or near-identical search intent and primary keyword are flagged. Pages targeting different funnel stages (TOFU/MOFU/BOFU) or meaningfully different keyword variants are **not** cannibalization.

---

## Cannibalization Findings

### FINDING 1 — Automation: Three pages overlap on "AI automation" intent

| Page | Primary Keyword | Funnel Stage |
|---|---|---|
| `/blog/ai-automation-for-small-business` | AI automations for small business | TOFU/educational |
| `/blog/turn-repetitive-work-into-a-better-system` | automation for repetitive work | TOFU/service insight |
| `/blog/which-business-processes-should-you-automate-first` | which business processes to automate | MOFU/decision |

**Verdict:** Partial overlap. The first two are essentially competing service-insight articles. Neither has a focused commercial keyword. The third is differentiated (decision-stage, specific keyword).

**Recommendation:** Consolidate or canonicalize `turn-repetitive-work-into-a-better-system` → it has no strong target keyword and duplicates the service page tone. Mark it as a supporting internal link source for `/services/automation` rather than a standalone ranking target. No redirect needed unless one outperforms the other significantly in GSC.

---

### FINDING 2 — Managed IT: Three closely related articles

| Page | Primary Keyword | Funnel Stage |
|---|---|---|
| `/blog/what-is-managed-it-services` | what is managed IT services | TOFU/awareness |
| `/blog/managed-it-services-vs-in-house-it-team` | managed IT services vs in-house IT | MOFU/comparison |
| `/blog/senior-technical-capability-without-the-overhead` | managed services / senior technical | TOFU/service insight |

**Verdict:** No real cannibalization. TOFU awareness vs MOFU comparison vs service insight are different intent types. Google can rank all three independently because the search queries are different.

**Recommendation:** None — keep all three. Ensure they internally link to each other and to `/services/managed`.

---

### FINDING 3 — React Native: Two blog posts on React Native

| Page | Primary Keyword | Funnel Stage |
|---|---|---|
| `/blog/what-is-react-native-business-guide` | what is React Native | TOFU/educational |
| `/blog/react-native-vs-flutter-business-comparison` | React Native vs Flutter | TOFU/comparison |

**Verdict:** No cannibalization — these are different queries. "What is React Native" and "React Native vs Flutter" are searched by different people. Both point to `/services/app-development`.

---

### FINDING 4 — Website Development: Multiple TOFU articles

| Page | Primary Keyword | Funnel Stage |
|---|---|---|
| `/blog/website-development-as-a-business-asset` | website development as business asset | TOFU/service insight |
| `/blog/why-your-business-website-isnt-generating-leads` | why website not generating leads | MOFU/problem-aware |
| `/blog/how-to-choose-a-web-development-company` | how to choose web development company | MOFU/decision |
| `/blog/custom-website-vs-website-builder` | custom website vs website builder | TOFU/educational |
| `/blog/why-core-web-vitals-matter` | Core Web Vitals / website performance | TOFU/educational |

**Verdict:** No cannibalization. Each targets a different query pattern. "Why isn't my website generating leads" is entirely different from "how to choose a web development company."

---

### FINDING 5 — Branding: Slight overlap

| Page | Primary Keyword | Funnel Stage |
|---|---|---|
| `/blog/a-logo-is-not-a-brand` | logo vs brand | TOFU/service insight |
| `/blog/brand-identity-vs-logo-design` | brand identity vs logo design | TOFU/educational |

**Verdict:** Near-identical intent. Both answer "logo vs brand identity" for someone searching that query.

**Recommendation:** Keep both but designate `brand-identity-vs-logo-design` as the primary SEO target (better keyword specificity). `a-logo-is-not-a-brand` becomes a supporting page. Add an internal link from the service insight to the full article.

---

## Clean Pages (No Cannibalization)

All remaining pages have unique primary keywords with clear intent differentiation:
- Core Web Vitals, AI agents, DevOps, cybersecurity, app development cost, iOS, Android, Shopify — all targeting distinct queries
- Service pages (BOFU commercial) are clearly separated from blog posts (TOFU/MOFU informational)

---

## Priority Actions

1. **Canonicalize or redirect** `turn-repetitive-work-into-a-better-system` to `/services/automation` or the automation blog — it has the weakest differentiated keyword. Alternatively, rewrite it to target a specific query it currently misses (e.g. "examples of business process automation").

2. **Internal link** `a-logo-is-not-a-brand` → `brand-identity-vs-logo-design` explicitly, so link equity flows to the stronger article.

3. **Monitor in GSC** (once verified): Sort by query to find any unexpected keyword overlaps after the site gets indexed.
