# Session Handoff

## Cloudflare Worker startup and runtime fixes (2026-12-15)

`wrangler.jsonc` uses a narrow no-bundle ES module graph to keep OpenNext's large server handler lazy-loaded. The user deployed Worker `ceasiun`, version `aae095f1-5534-4da3-b8a3-3cbf7f45e874` (14 modules / 41,194.08 KiB; Cloudflare startup 20 ms). The attached Cloudflare logs showed requests failing because Next's `yoga.wasm?module` / `resvg.wasm?module` imports embedded absolute Windows paths; Wrangler had uploaded the WASM modules under relative module names. Local preview then revealed that the unbundled ESM handler also needed a `createRequire` bridge. `scripts/patch-worker-wasm-imports.mjs` now fixes both after OpenNext builds, and `preview`/`deploy` scripts invoke it. Fresh `npm run preview` returned HTTP 200 for `/` and `/team`. Production has not been redeployed with this fix; run `npm run deploy` after release approval. The runtime issue and fix are documented in [Cloudflare Workers/OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md#startup-mitigation-recorded-2026-12-15).

## Role-based subdomain portals documented (2026-12-15)

Reference [SUBDOMAIN_PORTAL_PLAN.md](architecture/SUBDOMAIN_PORTAL_PLAN.md) for the requested central sign-in and role-specific portal flow. This is a plan only; confirm the exact registered root domain before DNS/auth changes. No implementation or Cloudflare configuration has been applied.

## Client Testimonials viewport fit (2026-12-15)

The testimonial section now fits the viewport below the fixed header, keeping shared outer padding. All reviews run in one continuous marquee row with taller cards and separated quote/footer content to prevent clipping. Static review only; browser QA/tests not run.

## What You Get mockup height protection (2026-12-15)

What You Get retains the shared section padding and horizontal card width. The main mockup viewport now has a larger `clamp(25rem, 48vh, 34rem)` minimum height, and the tab deck cannot shrink; the section grows vertically if the screen is too short. Static review only; browser QA/tests not run.

## Footer brand lockup (2026-12-15)

Footer icon and Ceasiun name now share one responsive horizontal row, with the description below. Static review only; browser QA/tests not run.

## Homepage section padding alignment (2026-12-15)

All homepage content sections now use the FAQ section's responsive top/bottom padding token, including What You Get and Selected Work. Their viewport-fitted heights remain in place. Static review only; browser QA/tests not run.

## Client Guides, FAQ and Process heading polish (2026-12-15)

Removed the Client Guides eyebrow rules and its top “View all articles” link; bordered the bottom “Browse all articles” button. FAQ is “Frequently Asked” + rotating “Questions” / “Queries”; Process is “A considered” + rotating “approach” / “process”. The FAQ cyan tile uses the Selected Work sizing. Static review only; browser QA/tests not run.

## Homepage rotating heading system (2026-12-15)

Every homepage section heading now ends with one rotating word in the shared cyan tile, including FAQ and the final CTA; the footer is untouched. Tile typography and spacing inherit the Selected Work standard. Static review only; browser QA/tests not run.

## Selected Work compact card grid (2026-12-15)

The section now shows four selected case studies as a centered 2×2 compact card grid with a visual preview, category, title and short outcome. Existing case-study data and routes remain intact. Static review only; browser QA/tests not run.

## What You Get viewport spacing correction (2026-12-15)

Kept the current What You Get presentation intact and locally reduced its fixed-height section padding and intro spacing so the benefit slide and mockup have more room. No content, slide layout or interaction changes. Static review only; browser visual QA/tests not run.

## Selected Work viewport refresh (2026-12-15)

The Selected Work heading and description remain unchanged. Its content now uses a viewport-fitted split presentation: one featured case study with its visual plus three compact direct-link studies and the all-studies CTA. On mobile the studies reflow into a compact 2×2 card arrangement. The section height is limited to the viewport minus the fixed header to avoid intra-section scrolling. No case data/routes changed. Static review only; browser QA/tests not run.

## Homepage section vertical rhythm (2026-12-14)

Homepage sections now share Global Trust Network's vertical rhythm: 1.25rem from eyebrow to heading, 1.5rem from heading to description, 4rem from intro to main content, and consistent responsive top/bottom section padding. Services retains its right-side explorer and receives the same label/heading/description spacing. Short viewports scale gaps down together. Static review only; no browser QA/tests run.

## Footer office map and address (2026-12-14)

Removed the cyan service-list tagline from the footer brand column and replaced it with a small embedded Google map plus a clickable office address (Suite #1020, 10th Floor, Uni Plaza, I. I. Chundrigar Road, Karachi), matching the existing Contact page. The footer's dedicated Services navigation remains. Static review only; browser QA/tests not run.

## Homepage spacing refinements (2026-12-14)

Services and Client Testimonials no longer have flanking eyebrow lines. Why Ceasiun and What You Get have more vertical breathing room; How We Engage spacing was reduced. What You Get's heading stays centered and wraps, with a minimum width on the rotating brand tile to avoid layout shifts. Static review only; no browser visual QA or tests were run.

## Homepage heading scale (2026-12-14)

All homepage section `h2` headings now use the Who We Work With responsive size (`clamp(2rem, 4vw, 3rem)`). Eyebrow labels share the Global Trust Network uppercase mono cyan treatment and size. The hero `h1` is unaffected. Static diff review only; no browser visual QA or tests were run.

## Why Ceasiun intro spacing (2026-12-14)

The Why Ceasiun description now uses the muted grey text color, with more breathing room separating the eyebrow, rotating headline, description and bento cards. Copy and card content are unchanged. Static diff review only; no browser visual QA or tests were run.

## Why Ceasiun mockup fit correction (2026-12-14)

Fixed the six-reason grid's crop cause: its mockup wrapper had a hard 100px height and hidden overflow. Wrappers now fit their content, cards no longer clip overflow, and copy-to-visual spacing is compact. The section grows only to its content instead of reserving unused viewport height. Static review only; browser visual QA and tests were not run. Graphify refresh remains blocked by Windows denying access to the global Git ignore file.

## Why Ceasiun section refresh (2026-12-14)

The “Six reasons to choose” headline now cycles its final phrase in the existing cyan brand tile. Its six items are shown in a compact 3×2 bento grid on desktop, retaining the bespoke mini visuals and concise copy; tablet/mobile use 2/1 columns with natural scrolling. This avoids tabs and does not reuse the What You Get carousel. No dependency or backend behavior. Static review only; no browser visual QA or tests were run. Graphify refresh remains blocked by Windows denying access to the global Git ignore file.

## What You Get section refresh (2026-12-14)

The tall benefit mosaic has been replaced by a viewport-fitted carousel with one compact benefit slide visible at a time. The E-commerce tab, mockup, and exclusive presentation styles were removed at the owner's request, leaving five benefits. Clearly labelled selectors sit above the active slide. The carousel auto-advances after the corresponding mockup sequence/read window and loops through the five remaining benefits; pointer hover or keyboard focus within the deck suspends it, then leaving resumes it. It only advances while visible and stops for reduced-motion preference. There is no pause/play control. The extra “Explore the benefits” footer and Previous/Next buttons were removed. Supporting copy is concise. The eyebrow, rotating heading, grey intro, and dark/teal theme remain unchanged. No dependency or backend changes. Static source review only; browser visual QA and tests were not run. `graphify update .` failed because Windows denied access to the global Git ignore file.

## Who We Work With section refresh (2026-12-14)

The homepage section now presents the existing five audience groups and taglines in a responsive, open editorial layout instead of the selectable sidebar plus process journey. The heading, rotating phrase, grey description, category copy, dark theme, and teal accent remain. Motion respects reduced-motion preferences. No dependency or data/backend changes. Static review only; tests and browser visual QA were not run.

## Testimonial image source continuation (2026-12-14)

The homepage testimonial marquee accepts optional direct LinkedIn CDN avatar URLs, renders them without downloading/proxying, and falls back to initials on failure. Direct URLs are set for Liyas Thomas (provided by the owner) and Simo Lemhandez (verified public LinkedIn CDN result); the other 12 entries remain initials because their direct LinkedIn photo `src` values could not be verified from available public search/browser access. LinkedIn image URLs may rotate/expire, so this method cannot guarantee images remain current. No tests/build were run for this small UI change.

## Git commit and Workers target note (2026-12-14)

The repository has extensive pre-existing modified/untracked files; do not stage or commit everything as one changeset. Git status works, but this execution environment has read-only access to `.git` metadata; prior `git` mutation attempts failed creating `.git/index.lock` with Permission denied. Repository identity is configured. The global Git ignore file is also unreadable here, causing harmless status warnings. Added `docs/DEPLOYMENT_TARGET.md` as a standing reminder that production is Cloudflare Workers/OpenNext and all features must be checked against the versioned compatibility standard. Local commits need a workspace/session with write permission to the repository's `.git` directory.

## RBAC and affiliate foundation (2026-12-14)

The app now has separate nullable `primaryRole`/`teamDesignation` fields, preserving Better Auth's legacy role field and avoiding blanket USER→TEAM conversion. Team designations are Manager, Graphic Designer, Web Developer, Marketer and SEO Specialist. Client Admin/Member is scoped to project-level client membership. Affiliate profile/referral/commission schema, role redirects and a real-query affiliate dashboard are present. Owner removed demo account creation from scope; no accounts were created. Both pending migrations were applied to Neon with `prisma migrate deploy`; status confirmed up to date. Remaining work: wire role assignment into user provisioning, project-level API authorization, referral/commission workflows and isolation tests. Not full RBAC completion.

User provisioning now sends primary role/team designation through the existing seven-step form; server-side user management checks the protected Super Admin identity, persists role/profile fields, assigns legacy Better Auth `user`/`client` only (never grants the plugin's `admin` privilege), creates affiliate profile/code, and validates/stores resume PDFs with existing encrypted private file storage. Client project selection/access isolation remains unimplemented. Connected Cloudflare account has R2 disabled (Wrangler API 10042); no bucket/binding was created, so file uploads still use encrypted PostgreSQL storage. TypeScript passes; no accounts were seeded.

Owner activated R2. Created Standard bucket `ceasiun-private-user-files`; configured `CEASIUN_PRIVATE_FILES` binding and generated types. Account-create uploads/profile-file replacements now AES-GCM encrypt and store objects in R2, while Postgres stores file metadata/object keys; authenticated file reads decrypt from R2. Old encrypted DB files remain readable and have not been bulk migrated. Client creation now lists org projects, allows project selection and project-scoped CLIENT_ADMIN/CLIENT_MEMBER membership; create API checks selected project organization. Client portal reads assigned projects only. Internal team project API rejects Clients, scopes TEAM list/status operations to assigned projects, and only allows project managers to create. Migration `20261214170000_private_files_r2` applied; Neon status current. Prisma validate/generate and TypeScript pass; focused ESLint passes. Production build could not fetch existing Google Fonts; Worker preview, browser upload/preview, and tenant-denial runtime tests remain pending.

## Demo Workspace dashboard section removal (2026-12-14)

Removed the Demo Workspace admin page, sidebar entry, and route-specific navigation state; restored the default demo overview at `/dashboard`. Local demo storage and `/api/team/demo` remain for existing CRM workflows and E2E fixture setup. `next typegen` and `npx tsc --noEmit` pass; focused ESLint has zero errors and existing warnings. Graphify refresh was blocked by Windows access denied on the global Git ignore file (`C:\Users\Hammad\.config\git\ignore`).

## Dashboard sign-out confirmation and progress (2026-12-14)

Sidebar sign-out now uses an accessible, blurred confirmation dialog. Cancel, close button, and Escape dismiss it. Confirmed sign-out shows progress and prevents accidental dismissal while Better Auth deletes the server session and clears auth cookies. A completion state appears before full navigation to `/auth`; errors remain visible with retry. TypeScript passes and focused ESLint has zero errors (existing warnings remain).

## OTP paste and successful sign-in loading state (2026-12-14)

OTP input paste explicitly extracts digits before truncating to six; native `maxLength` was removed because it could truncate spaces/separators before React stripped them, leaving five digits. On successful sign-in/OTP, a full-screen branded “Opening your workspace” overlay stays visible while Next navigates. Failed sign-in/verification restores the form. TypeScript passes and focused ESLint has no errors (two existing image warnings). Graphify update remains blocked by Windows access denial on the global Git ignore file.

## Password reuse separation (2026-12-13)

Password reset and password change are now separate: reset links permit a previously used password, while authenticated changes reject the current and most recent 10 password hashes for non-bootstrap users. The bootstrap Super Admin is exempt. An additive migration creates hashed-only history plus a PostgreSQL `AFTER UPDATE` trigger, keeping history writes transactional and pruned to 10. No plaintext password is kept; history cannot be used to reveal old passwords. The migration has not been applied; `prisma migrate status` could not connect the schema engine to configured Neon. Run it before exercising password change routes; those routes fail closed if the history table is missing. Prisma validation, Prisma Client generation, TypeScript, and focused ESLint passed; OpenNext preview and applying the migration remain pending.

## Password policy and reset-link consumption (2026-12-13)

The shared password policy is 8–128 characters with at least one uppercase letter, one number, and one symbol. Live checklist/validation is shown on reset, first-login password change, CRM settings password change, and admin account creation. Server enforcement covers Better Auth reset/change endpoints, the first-login password-change API, and Super Admin provisioning. Better Auth's reset handler atomically consumes the reset token inside the password-update transaction; it expires after 15 minutes and cannot be replayed after a successful update.

## Session revocation on sign-out (2026-12-13)

Dashboard and client-portal sign-out now wait for Better Auth's `/sign-out` success (which deletes the current session and expires session/cache cookies) before clearing the UI and doing a full `/auth` navigation. Internal dashboard layout and shared API gate require an active, OTP-enabled `admin` or `user` role and reject clients/unknown roles; the existing first-login password-change gate remains enforced. TypeScript and focused ESLint pass; ESLint reports existing warnings only. Graphify rebuild is blocked by Windows access denial on the user's global Git ignore file.

## Client onboarding and session hardening (2026-12-13)

Added a Super Admin-provisioned `client` Better Auth role with no admin access, organization membership creation, mandatory first-login password change, and a dedicated `/client-portal` redirect. Internal dashboard providers are never mounted for Clients; the portal derives organization scope from the signed-in membership and displays shared project status only. The bootstrap Super Admin bypasses forced password change, and the bootstrap script clears an existing stale flag. Sessions now expire absolutely after 24 hours (`disableSessionRefresh`), requiring sign-in again. No schema migration was needed. TypeScript and focused ESLint passed; OpenNext Workers preview remains unverified. A one-off attempt to update a persisted bootstrap flag could not run because the ad-hoc Node runner could not resolve the generated Prisma module. Client finance/document workflows remain incomplete.

## Password recovery follow-up (2026-12-13)

Rebuilt `/auth/forgot-password` and `/auth/reset-password` as focused single-card screens using the forced-password-change design system, with request, inbox-confirmation, and set-new-password states. Better Auth reset links expire after 15 minutes; successful reset revokes existing sessions and clears any forced temporary-password flag. Added server-side throttling (3 requests per 5 minutes). For existing users, Better Auth sends the link; unknown addresses receive no email but the public response remains generic to prevent account enumeration. The reset page is now a server component and verifies the unexpired `reset-password:<token>` record and linked user in Prisma before rendering the password fields. Missing, expired, consumed, or invalid links only offer a fresh request. The page sets `no-referrer` to avoid leaking its token in referrers.

Reset-link requests now have an atomic five-minute cooldown per normalized email, shared across browsers and app instances, plus a three-per-five-minute IP cap. HMAC-SHA256 with `BETTER_AUTH_SECRET` hashes email/IP identities before they are stored in Better Auth's existing unique `rateLimit.key`; SQL upsert makes concurrent requests race-safe. Requests blocked by either limit return the same generic success response and send no email. No schema migration was needed.

Created and published Resend template `ceasiun-password-reset-1` (template ID `aef6330d-a8b1-45d7-bd65-6bd1aaf7f9ef`) using the existing verification email's grid/card/logo palette. It has a clickable “Reset your password” CTA, a 15-minute/one-use notice, and tells unsolicited recipients to do nothing and not click the button. The `RESET_URL` variable is wired in `sendAuthEmail`; `RESEND_RESET_TEMPLATE_ID` is present in local `.env`, `.env.example`, and Wrangler vars. Resend API confirmed the template is published. `npx tsc --noEmit`, focused ESLint, and diff checks pass after the request throttle update.

## Authentication continuation (2026-12-12)

Auth UI follow-up: desktop login columns are 50/50. The shared Back button returns from OTP to credentials without clearing the entered email/password; at credentials stage it still uses browser history and falls back to `/`. The floating CZN assistant was moved from the root layout to the public website route-group layout, hiding it on `/auth` and all dashboard routes. Uppercase ASCII letters in the email field now show an inline red “Use small letters in your email.” hint and disable Continue; submit handling blocks keyboard-triggered bypasses too. The forced password-change screen uses a single centered premium form card (no separate auth-style presentation), fixed to the viewport with overflow hidden and compact mobile/short-height styles. Existing policy and API behavior remain unchanged.

Forced password-change security correction (2026-12-13): `/auth/change-password` is now a dynamic server page. It renders the client form only for an active session with OTP enabled and `mustChangePassword=true`; anonymous/unverified sessions redirect to `/auth`, and accounts without the forced flag redirect to `/dashboard`. The POST API independently checks active status, OTP-enabled state, and the forced-change flag before password verification/update (401 without session, 403 outside the required flow). The form has independent eye toggles for current/new/confirm passwords and now uses the sign-in page's `--primary` palette. Redirect after login remains intentional for accounts flagged to change their provisioned temporary password.

Login OTP now lives 15 minutes. Resend sends the same per-challenge OTP, kept encrypted in the existing Better Auth verification store; it is deleted after success and naturally expires with the challenge. A challenge-level backend cooldown plus Better Auth's IP rate limit enforce one send per 60 seconds; UI timer is also 60 seconds. Existing 3 wrong-code attempts and 5-failure account lockout remain.

Resend Verify template alias `verification-code-1` is integrated. `RESEND_AUTH_TEMPLATE_ID=verification-code-1` is in local `.env`, `.env.example`, and Wrangler vars. Reset emails use the separate `ceasiun-password-reset-1` template (see current recovery section above).

Follow-up diagnosis: `RESEND_AUTH_TEMPLATE_ID` had accidentally been concatenated to the preceding `CLAUDE_API` line in `.env`; dotenv did not parse it as a separate variable, so local OTP emails fell back to generic inline HTML despite the Resend template being configured. The `.env` entry is now separated, parsed config confirms alias `verification-code-1`, and OTP sending now fails clearly instead of silently using generic HTML when the template ID is absent. Restart local Next dev and try a fresh sign-in. Direct Resend API recheck was unavailable in this shell due outbound network restrictions.

Resend config follow-up: API key and sender are set in `.env`; the running app sees them. Authenticated Resend domain check succeeded and the sender domain is verified. Before wiring the templates, a one-time delivery test email to the configured bootstrap Gmail was accepted by Resend (HTTP 200 + message ID). OTP and password-reset mail now use their respective saved templates.

Auth latency and OTP delivery: local warm synthetic invalid-sign-in probes took ~2.1–2.7s; cold Next compilation was slower. Better Auth's password scrypt verification benchmark was ~86ms. Local sign-in still queries remote Neon and performs DB-backed session/OTP work; the sign-in and OTP send requests are sequential, with email delivery awaited in dev. Local rate limiting is now process-memory backed (still active); production remains database backed. Original OTP failure was missing `RESEND_FROM_EMAIL`; the old `RESEND_API` had also failed provider validation with HTTP 401. Auth route now returns a fast, clear 503 before generating an OTP when key or sender is absent. Current `.env` config is recognized; Resend key auth and sender-domain verification passed, and Resend accepted one test email to the bootstrap Gmail.

Auth submit button now has an animated teal gradient treatment, hover/press/focus states, a contained action icon, and a visible spinning loader with “Signing you in” / “Verifying your code” copy. The disabled state prevents repeat submissions without dimming the button.

Auth brand wordmark update: the left-side login panel now displays `CEASIUN` in uppercase and no longer renders the green trailing dot.

Auth page details: removed the “Protected by two-step verification” disclosure; moved “Secure client access” from the top right to the footer; top-right remains blank; return action is a bordered “Back” button. Back uses `router.back()` when browser history has entries, otherwise `router.replace('/')`. Local `/auth` HTTP 200 verified, old copy absent, footer badge/back label present; TypeScript passes.

Login inputs no longer advertise stored-credential autocomplete. Form uses autocomplete off; email/password inputs start read-only with empty React state, then become editable and clear on first focus. Email placeholder prompts for an address. Verified local `/auth` HTTP 200, form autocomplete disabled, both inputs initially read-only, and demo email absent in response. TypeScript passes; focused ESLint zero errors (two existing image warnings).

Auth UI now matches the landing page’s near-black background, teal accent, Space Grotesk/Manrope type, and technical grid styling. Root and page are constrained to `100dvh` with document overflow hidden only on `/auth`; mobile uses a compact brand bar so login fields fit in the remaining viewport. Canvas dots use reduced-motion support. Existing password → email OTP, resend, and reset flows remain. Final CSS typecheck/HTTP verification pending.

Account categories are only Better Auth `admin` / `user`. Business/team role choices remain visible in the user-management UI as planning labels and are ignored by create/update APIs; do not add backend permissions or DB role definitions until explicitly requested. Existing business tables/columns remain preserved. Migration `20261212110000_auth_account_categories` is now applied. Read-only Neon check confirms the bootstrap administrator is verified, active, `admin`, has a hashed credential, is OTP-enabled, and still requires its initial password change. Better Auth's configured email OTP method correctly has no TOTP `twoFactor` row.

Deployment: `c8d087c` (“claude ui update”) touched UI and added Leaflet/types, not OpenNext/Wrangler config. `5408915` changed Worker name to `ceasiun`. Windows build failures included Google Fonts network fetch and OpenNext's Windows limitation. Linux WSL Node 22.24.0 was installed, but the temporary build copy disappeared during a long npm install; no OpenNext build/preview has been verified. `npm ci` found package-lock out of sync (`diff@9.0.0` missing). Fix lockfile before clean install. Cloudflare secrets were empty; the local Resend key returned 401 and sender is unset. Obtain a valid Resend key and verified sender before deploying auth; then configure Worker secrets and perform preview/live OTP checks.

Better Auth is implemented with Prisma/Neon, no public sign-up, mandatory email OTP 2FA, active-account checks, 12-hour sessions, forced first-login password change, admin provisioning, and database-backed rate limits. Two additive auth migrations and the existing baseline migrations were applied to the initially empty Neon database. The bootstrap Super Admin is verified and configured with a hashed password; seed reruns are idempotent.

Before production use, configure the Resend sender address (`RESEND_FROM_EMAIL`) and API key (`RESEND_API` or `RESEND_API_KEY`) in the Cloudflare Worker, then verify email delivery and OTP login in a Worker preview. Production auth is enabled in `wrangler.jsonc`, but Worker secrets and deployment were not verified. Build attempts are blocked by inaccessible Google Fonts in this environment; TypeScript has one unrelated existing error in the website landing page. Prisma validation and focused auth ESLint pass. No deployment was performed.

The current project role field still contains existing business/team role labels; authorization treats only Admin/Super Admin as administrator accounts. Consolidating those profile labels into a separate account-type model requires a broader workflow migration and is not complete in this auth change.

## Required runtime context for the next agent

Before changing application code, deployment, database access, bindings, caching, or background work, read the authoritative [Cloudflare Workers and OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md). This application uses Next.js 16.4.5 through OpenNext Cloudflare 1.20.18 and Wrangler 4.168.0. Use npm and the Next Node runtime on Workers; do not add Next Edge runtime routes. Check actual configured bindings and exact runtime support, not only `next dev` behavior. PostgreSQL on Neon remains primary with Prisma 7's Neon adapter; production secret connectivity is unverified. Current adapter build on Windows stopped at symlink `EPERM`; run OpenNext build and preview in Linux/WSL before claiming Worker runtime verification. No Cloudflare deployment was performed.

## Neon database continuation (2026-11-25)

The root Prisma client now uses `@prisma/adapter-neon` with `DATABASE_URL_POOLED` for application requests; `prisma7.config.ts` keeps direct `DATABASE_URL` for CLI schema/migration work. The stale localhost `DATABASE_URL` entry was removed from `.env`. A read-only PrismaNeon `SELECT 1` through the pooled Neon URL and `npm run build` passed after the adapter switch. No migrations or deployment were performed.

Before Cloudflare runtime use, verify/add the `DATABASE_URL_POOLED` Worker secret (and any direct URL needed for remote migration workflows). `wrangler secret list` could not run because `CLOUDFLARE_API_TOKEN` is not configured; do not assume production is connected. Never print or commit the Neon URLs.

## Cloudflare OpenNext continuation (2026-11-25)

The root app is Next.js 16.4.5 with `@opennextjs/cloudflare` 1.20.18 already installed. Added `open-next.config.ts` and a Workers Wrangler configuration with Node compatibility, static assets, and Browser Run binding. OpenNext's package-manager detection picked Bun because the repository contains both lockfiles, so its config now pins the existing npm build script.

The described `src/proxy.ts` was absent. Legacy CRM page redirects now use Edge Middleware with no Node imports; dashboard and API checks stay in their existing layout/route boundaries. The nested WACRM middleware is not an independently built app. Demo HMAC tokens remain server-side and unchanged. PDF rendering now selects Cloudflare's Puppeteer Browser Run binding in Workers, closes remote sessions per request, and retains local Chromium for local/self-hosted runs. Logo SVG data is bundled instead of read from disk during requests.

Verification: final Next production build and TypeScript pass; focused middleware/token tests pass (13/13). Focused lint passes with the team's existing `no-explicit-any` rule suppressed for the PDF handler; that handler has four findings under the normal rule. The full lint command did not finish. `wrangler types` validates the Browser binding. OpenNext build gets through Next build and adapter asset/middleware work, then Windows rejects a required symlink (`EPERM`) while bundling the Prisma client. A focused Playwright sign-in check could not start because another Next dev server already holds the project lock; that process was left untouched. Run `npm run deploy` or `npm run preview` from Linux/WSL to complete adapter verification; no Cloudflare runtime/deploy was attempted. Production secrets, external database connectivity, and Browser Run account availability remain deployment prerequisites. Graphify update completed. Detailed findings are in `CLOUDFLARE_OPENNEXT_AUDIT.md`.

**Overall goal progress: approximately 87%** (rough local implementation-coverage estimate across the original omnichannel brief; live provider/deployment verification, supported Instagram/Messenger campaign products, and broader end-to-end/security work remain incomplete).

## Latest verification and remaining work (2026-11-24)

- Social comment badge refresh (2026-11-24): reduced the inbox's account-scoped unread-count polling from 15s to 5s, with immediate refresh on tab visibility and a guard against overlapping requests. This matches the Prisma-backed client's polling cadence. A real push transport for comments remains unavailable; no migration was needed. Focused ESLint, production build (including TypeScript), and Graphify update pass.

- Business-hours automation condition (2026-11-24): added a weekday/time window and timezone condition to the shared automation builder, using the provider event timestamp in runtime and dry-run simulation. Defaults to weekdays 09:00–17:00; hours and open days are editable; overnight ranges use the day they started. Validation and tests cover selected weekdays, exclusive closing time, overnight windows, and invalid configuration. Full Vitest passes (227 files / 2,010 tests), TypeScript, focused ESLint, Graphify update, and production build pass. No migration was needed.

- Previous-interaction automation condition (2026-11-24): added “Has a previous interaction” and “First interaction” branches. Checks earlier customer messages under account-scoped conversations, linked social comments, and linked Instagram mentions; excludes the triggering event using its provider timestamp. WhatsApp/social DM/comment/mention dispatches pass event time, and time-of-day rules use the event timestamp. Builder and dry-run test mode support the condition without writes. Full Vitest passes (227 files / 2,004 tests), TypeScript, Prisma validation, production build, focused ESLint, and Graphify update pass. No migration was needed. Graphify needed a task-local XDG config because the user-level Git ignore file is inaccessible from this environment.

- Remaining-work audit (2026-11-24): local Prisma has 43 migrations applied. Supabase migrations 061–066 are prepared, not deployed; no Supabase access token is configured. Meta App ID, public HTTPS origin, app approval, and eligible test assets are still needed for live OAuth/webhook/routing/delivery checks. Scheduled workers require deployed CRM URL/cron secret and a successful run. Instagram/Messenger Marketing Messages still need product eligibility and opt-in/token/send/reporting validation before implementation. Broader social workflow, analytics/security, and authenticated end-to-end checks remain. Estimate is approximately 86% local implementation coverage, not production completion.

- Social comment unread state (2026-11-24): Instagram/Messenger top-level comments persist `read_at`; new webhook comments default unread and historical imports are read. Inbox channel tabs combine comment counts with unread-message totals; counts refreshed every 15 seconds in the original implementation and now refresh every 5 seconds (see the newer badge-refresh entry). The Social Comments queue offers mark read/unread. Assignment and handling/resolution actions mark a comment read. Local migration `20261124100000_wacrm_social_comment_unread` is applied to `ceasiunAuth`; Supabase migration 066 is prepared only. At that point, focused tests (36), full Vitest (226 files / 1,988 tests), TypeScript, Prisma validation, production build, and focused ESLint passed. Earlier 98%+ estimates were overoptimistic; see the current 87% reassessment above.

- Pipeline stage automation action (2026-11-24): the builder now supports “Move Deal to Stage”. The account-scoped helper targets the exact deal from lifecycle context or only a unique open deal by contact/pipeline, validates the stage, uses a compare-and-set write, and emits the normal `deal_stage_changed` trigger. A five-transition guard stops cyclic workflows. Test mode is side-effect-free. Focused tests pass (109 across four files), TypeScript, focused ESLint, Graphify, and production build pass; no migration was needed. Broader social workflow actions remain open.

- Current remaining-work audit (2026-11-24): superseded by the newer audit above. At that point, previous-interaction automation had not yet been added; the current status records it as implemented and verified.

- Cross-automation performance (2026-11-24): `/crm/api/automations` now returns account-scoped run outcomes for the last 30 days, both aggregated across the account and per automation. The list UI shows totals, successful/partial/failed outcomes, success rate, and per-automation run/success data. Focused tests pass (3/3), full Vitest passes (224 files / 1,983 tests), TypeScript, focused ESLint, English JSON/Prettier, Graphify refresh, and production build pass. Goal estimate: approximately 98.8%.

- Meta app setup UI/API (2026-11-24): added account-scoped `meta_app_configs`, server-only encrypted app secrets/webhook token, origin-derived callback and webhook URLs, and a Settings → Channels form with one-time webhook token generation. OAuth now reads account settings; webhook challenge verification uses stored token hashes and POST signature verification accepts the configured account app secret. Migration 065 also updates `redeem_invitation` to preserve account configs. Local additive Prisma migration is applied; Supabase migration 065 is prepared only. Generated local secrets were written only to ignored `.env.local` after confirming the local DB had no token rows/connections. Full Vitest passes (222 files / 1,973 tests); TypeScript, targeted ESLint (legacy formatting rule disabled), Prisma validation, production build, and Graphify refresh pass. Built server returns 401 for both protected Meta endpoints when unauthenticated. Meta App ID and a real public host remain unavailable.
- Prisma relation compatibility (2026-11-24): the protected data adapter now attaches account-scoped CRM relation embeds for message→conversation/contact, deal→stage/contact, contact→tags, automation log→automation/contact, notification→contact, and existing recipient/contact/profile views. Nested fields follow the requested selection so narrow embeds do not return full contact records. Six new relation and relation-filter tests pass; the Prisma-data focused suite passes (9 tests / 2 files); the full Vitest suite passes (223 files / 1,979 tests); TypeScript and the production build pass. Adapter ESLint still has three existing findings (two `any`, one `prefer-const`); the test file passes focused ESLint. The old handoff claim that `dashboard_overview` had no Prisma implementation is superseded: the protected Prisma RPC allowlist invokes the account-scoped PostgreSQL function `wacrm_dashboard_overview`. Graphify was refreshed to 6,429 nodes / 19,865 edges / 209 communities; SQL extraction remains omitted because the optional `tree_sitter_sql` parser is not installed.
- Automation step performance (2026-11-24): the account-scoped automation logs route now aggregates step-type outcomes across the selected full 7/30/90-day period, beyond the 50-row execution detail sample. It reports successful, skipped, and failed outcomes and computes failure rates from executed outcomes only. Two route tests pass (including cross-account access and skipped-branch math); the full suite passes (224 files / 1,981 tests), TypeScript, Prettier, focused ESLint, and production build pass. The aggregate SQL executed successfully against local PostgreSQL without changing data. No migration was needed.

- The legacy CRM callback now has tests for redirecting all old email links to Team `/auth`; legacy CRM invitation redemption is tested as retired (410). Account-context tests follow the current `createWacrmTeamClient` identity path. Updated middleware and flow fixtures to current behavior.
- Added `supabase/migrations/064_invitation_follow_up_data_guard.sql` to prevent the retained legacy `redeem_invitation` RPC from deleting an account that contains `contact_follow_ups`. This migration is prepared only; no remote database was changed.
- Verified: 220 Vitest files / 1,962 tests pass; TypeScript passes; touched-file ESLint passes; production build passes. Playwright was attempted but not completed: the broader run hit slow unrelated demo/invoice failures; the partial CRM demo run found a missing Bookings demo label on desktop/mobile and an absent mobile sign-out button where the test expected it. These are not WACRM UI checks. `graphify update .` subsequently succeeded with process-local Git config; 105 SQL files were omitted because the optional `tree_sitter_sql` parser is not installed.
- Terminal diagnosis (2026-11-23): Node.js `v26.13.1` is working. `npm run dev -- --port 3000` completed Prisma generation and started Next.js 16.4.5 successfully; `scripts/dev.mjs` inherits stdio. The project `.codex/hooks.json` runs `graphify hook-check` before Bash tools; running that hook directly exits 0 without output. Unauthenticated `/crm/api/meta/connections` returns 401. No project startup or hook failure was reproduced; Meta OAuth is still blocked by the missing/invalid settings below.
- Historical check on 2026-11-23: local `ceasiunAuth` had 41 Prisma migrations and was up to date. The current 2026-11-24 check reports 43 migrations and is up to date. A read-only Supabase project-list check reported no `SUPABASE_ACCESS_TOKEN`; no remote migration was attempted.
- User can connect a Meta test account, but Meta OAuth still needs an App ID and real public host entered in CRM Settings → Channels. Local encryption and webhook/cron secrets now exist in ignored `.env.local`; no Meta account credentials were invented. See `META_DEVELOPER_SETUP_CHECKLIST.md`.
- Meta's docs mark legacy Messenger recurring notifications for deprecation on 2026-02-10 and restrict new integrations since 2025-09-01; the current Instagram Messaging docs list a separate Marketing Messages API. Do not implement the retired legacy endpoint. Verify app/business eligibility and permissions for the current product before building it. References: https://developers.facebook.com/docs/messenger-platform/marketing-messages and https://developers.facebook.com/documentation/business-messaging/instagram-messaging.
- Continue with managed Supabase migrations 061–065, scheduled worker secrets and deployed-run verification, authorized live Meta account tests, Instagram/Messenger Marketing Messages eligibility assessment, and broad authenticated end-to-end/security checks. Overall goal is still active at approximately 98%.

## CRM broadcast to Meta campaign association (2026-11-23)

- Broadcast detail now supports linking one Meta campaign by ID. The protected agent route verifies the campaign belongs to the connected ad account, then persists the ID/name and who/when linked it. The screen explains that this is a manual association, not causal attribution. It can also be removed.
- Linked broadcasts show the chosen Meta campaign's daily spend, delivery, read, and click rates over 7/30/90 days through the campaign-specific Insights endpoint; the route verifies account ownership again and keeps these figures distinct from CRM delivery counts.
- Applied Prisma migration `20261123190000_wacrm_broadcast_meta_campaign` to the confirmed local `ceasiunAuth` database and prepared Supabase deployment migration `063_wacrm_broadcast_meta_campaign.sql`. Thirteen focused Meta helper and account-scoped route tests pass across three files; Prisma validation, TypeScript, focused ESLint (formatting rule disabled for mixed legacy formatting), and production build pass. No live Meta account is available here.
- The broadcast composer already states that it sends WhatsApp template campaigns only and that Instagram/Messenger marketing campaigns are not connected pending separate Meta eligibility, opt-in, and account authorization.
- Remaining: deploy migrations 061–063, configure/verify scheduled workers, verify authorized Meta API access and a real campaign, assess and implement eligible Instagram/Messenger Marketing Messages without using the deprecated legacy flow, and complete broad end-to-end/security checks. Goal remains active at approximately 98%.

## Contact follow-ups and automation scheduling (2026-11-23)

- WACRM contacts now support due follow-ups through the inbox contact sidebar. Authorized account agents can schedule and complete them; the API validates contact/conversation tenancy and due dates. Automations can schedule follow-ups with a title and delay, assigning to the conversation agent by default or a selected account teammate.
- The automation cron emits one persistent notification when an open follow-up is due, deduplicated by follow-up ID. Added the automation cron as a third job in `.github/workflows/crm-workers.yml`, alongside broadcasts and Meta webhooks. Applied Prisma migration `20261123180000_wacrm_contact_follow_ups` to local `ceasiunAuth`; Supabase migration `062_wacrm_contact_follow_ups.sql` is prepared. TypeScript, focused ESLint, Prisma validation, message JSON validation, and production build pass. Automated tests and live authenticated UI/cron checks were not run.
- Before deployment, apply Supabase migrations `061_automation_internal_notifications.sql` and `062_wacrm_contact_follow_ups.sql`; configure and verify the scheduled worker. Remaining goal work also includes authorized live Meta validation, eligible Instagram/Messenger campaign products, CRM broadcast attribution, and broad end-to-end/security checks. Overall goal remains active at approximately 97%.

## Idempotent internal automation notifications (2026-11-23)

- Automation builders can send an in-app notification to a selected account member. Recipients are verified against the account; linked contact/conversation references are scoped; text is interpolated; repeated execution of the same automation/run/step does not create a second alert. The existing Notifications page and unread realtime badge display the alert.
- Applied Prisma migration `20261123170000_automation_internal_notifications` to the confirmed local `ceasiunAuth` database. Matching Supabase migration `061_automation_internal_notifications.sql` is prepared for managed deployment. Prisma validation, TypeScript, focused ESLint, English message JSON validation, and production build pass; tests were not run this turn. Focused ESLint reports existing warnings only.
- Continue with live Meta authorization/data checks, worker deployment and cron verification, eligible Instagram/Messenger Marketing Messages, reliable CRM-broadcast-to-Meta campaign mapping, live authenticated UI checks, and wider end-to-end/security verification. Overall goal remains active at approximately 97%.

## Idempotent automation internal notes (2026-11-23)

- The automation builder now offers an Add Internal Note step for the linked contact. The runner checks account ownership, interpolates note text, enforces a 2000-character limit, and upserts on a unique automation/run/step key so retries remain idempotent. Simulation only describes the note and does not write it.
- Migration `20261123160000_automation_internal_notes` is applied to the confirmed local `ceasiunAuth` database. Prisma validation, TypeScript, focused ESLint, English message JSON validation, and production build pass. ESLint reports two existing fast-refresh warnings in the builder; `git diff --check` reports pre-existing whitespace in other files and formatting in the shared Prisma schema.
- Continue with the remaining live Meta access checks, worker deployment/configuration, eligible Instagram/Messenger Marketing Messages, reliable broadcast-to-Meta campaign mapping, authenticated UI checks, and broader end-to-end verification. Overall goal remains active at approximately 97%.

## Per-campaign analytics filter (2026-11-23)

- Consolidated WhatsApp campaign analytics now filters to one account-scoped campaign or shows the selected creation-date cohort. Per-campaign delivery metrics are current lifetime counters, which remains explicit in the UI.
- A selected campaign links into its detail page for recipient-event and linked-contact pipeline context.
- TypeScript, focused ESLint, English message JSON, and production build pass. A live authenticated dashboard interaction has not been checked.
- Next: continue live Meta validation, direct CRM-to-Meta mapping, worker deployment, eligible Instagram/Messenger campaigns, and end-to-end coverage. Overall goal remains active at approximately 97%.

## Pipeline stage analytics filter (2026-11-23)

- The dashboard pipeline card now filters open deal value/count distribution by stage. Pipeline-wide win rate and average time to win remain unchanged and are explicitly described as whole-pipeline measures.
- TypeScript, focused ESLint, English messages JSON, and production build pass.
- Next: continue live Meta validation, CRM broadcast-to-Meta mapping, scheduled worker deployment, eligible Instagram/Messenger campaign support, and broader end-to-end coverage. Goal remains active at approximately 96%.

## Team workload analytics (2026-11-23)

- Consolidated channel activity now reports current open/pending assignments by account team and channel, with a team filter. This metric is labeled as current workload and is not presented as historical ownership for the selected time period.
- Six focused analytics library and API tests pass, including account-scoped team queries; TypeScript, focused ESLint, and production build pass.
- Next: continue live Meta access validation, worker deployment, eligible Instagram/Messenger campaigns, reliable CRM-to-Meta campaign mapping, and broader end-to-end coverage. Overall goal remains active at approximately 95%.

## Meta Ads Marketing Messages insights (2026-11-23)

- Added an optional ad account ID in WhatsApp settings and a protected dashboard query to Meta Ads Insights. It uses the encrypted server token and reports account-level daily Marketing Messages spend, delivery/read/click rates, unit costs, and Meta-reported action counts/values, plus a Meta campaign-level breakdown for the same 1/7/30/90-day window. Campaign-level lookup errors leave the account totals available. The report explicitly does not attribute results to a CRM broadcast.
- Nine focused Meta helper and account-scoped route tests pass; TypeScript and the production build pass; focused ESLint passes with Prettier disabled for mixed formatting, with one pre-existing React hook dependency warning in settings; English message JSON is valid. Migration `20261123150000_wacrm_meta_ads_insights_account` is applied to local `ceasiunAuth` only. Live Meta verification remains unavailable.
- Next: configure the ad account ID and grant/check `ads_read`, verify real Meta responses, add a trustworthy CRM broadcast-to-Meta campaign mapping if available, configure and verify scheduled workers, and continue eligible Instagram/Messenger campaign support. Overall goal remains active at approximately 94%.

## Campaign recipient pipeline snapshot (2026-11-23)

- The campaign detail adds a current CRM deal snapshot for recipients linked to exact CRM contacts: linked-contact coverage and open/won/lost deal counts. Account and campaign scope are enforced in the query, and the screen says this is audience overlap, not campaign attribution.
- Three focused campaign analytics route tests pass, including scope checks; TypeScript, focused ESLint, English message JSON validation, and production build pass.
- Next at that point: continue live WABA validation, campaign/ad conversion insights, worker deployment, and eligible Instagram/Messenger campaign support. These older entries are historical snapshots; see the newer Ads Insights entry above.

## Automation execution analytics screen (2026-11-23)

- Added the `/crm/automations/{id}/logs` page and connected it to the existing account-scoped logs API. It displays 7/30/90-day outcome totals, success rate, lifetime runs, and the latest 50 executions with expandable step details and errors. It does not add or change persisted data.
- Verification: TypeScript, focused ESLint, English message JSON validation, and production build pass; the build includes `/crm/automations/[id]/logs`. Live UI rendering against account data remains unverified.
- Next: check the screen with account data; continue live Meta/WABA verification, campaign conversion reporting, worker deployment setup, and eligible Instagram/Messenger Marketing Messages support. Overall goal remains active at approximately 91%.

## WhatsApp Marketing Messages account analytics (2026-11-23)

- The dashboard now reads Meta WABA conversation analytics filtered to `MARKETING_LITE`, with daily conversation and cost totals for the selected 1/7/30/90-day range. It is account-level reporting, uses the encrypted server token on the server, and does not infer performance for an individual CRM campaign.
- Fifteen focused Meta analytics, route authorization/range, and WABA health tests pass across three files; TypeScript, focused ESLint (Prettier disabled for mixed legacy formatting), message JSON and focused diff checks pass.
- Next: validate with a connected WABA that has the required access and live data; add campaign/ad conversion insights where available; configure and verify recurring workers; continue Instagram/Messenger marketing campaign support. Goal remains active at approximately 90%.

## WhatsApp Marketing Messages campaign delivery (2026-11-23)

- The WhatsApp campaign composer can opt into Meta's `/marketing_messages` endpoint for immediate and scheduled campaigns; the selected mode survives worker delivery and retry/resume. Current marketing consent is required, and send-time WABA status must be `ONBOARDED`. A missing/failed status check does not fall back to standard Cloud API sends.
- Fifty-seven focused Meta API, broadcast delivery/resume, and worker tests pass across four files; TypeScript passes; focused ESLint passes with the repository's Prettier rule disabled for mixed legacy formatting. English message JSON and focused diff checks pass.
- Next: validate with an authorized onboarded WABA, configure and verify recurring workers, add supported conversion reporting, and validate separate Instagram/Messenger campaign products. Goal remains active at approximately 89%.

## WhatsApp Marketing Messages status field (2026-11-23)

- WhatsApp health diagnostics now request only `marketing_messages_onboarding_status`; Meta marks `marketing_messages_lite_api_status` deprecated from Graph API v24 onward. This is eligibility-status reporting only; sending and account onboarding remain incomplete.
- Fourteen focused Meta API/health tests pass; TypeScript passes; focused ESLint has no errors, with one existing missing-dependency warning in WhatsApp settings. English message JSON is valid. Next continue with Meta's current Marketing Messages API onboarding/token/send/reporting contract; do not reuse legacy Messenger Recurring Notifications. Goal remains active at approximately 88%.

## Recurring worker schedule (2026-11-23)

- Added `.github/workflows/crm-workers.yml` to call the existing broadcast and Meta webhook workers every five minutes. It requires the deployed CRM origin in the GitHub `CRM_BASE_URL` variable and the same `AUTOMATION_CRON_SECRET` in both GitHub and the CRM host.
- The workflow has not been pushed/configured or run. Setup and safety notes are in [CRM_WORKER_DEPLOYMENT.md](CRM_WORKER_DEPLOYMENT.md). Do not point it to demo/test data that contains real scheduled recipients. Overall goal is approximately 87%.
- Remaining: configure the actual deployed host and GitHub secret, verify the first worker run, complete Meta Marketing Messages eligibility/token/send/reporting support, and authorized live end-to-end validation.

## Customer-facing marketing consent links (2026-11-23)

- An agent can create a signed, 30-day customer permission or opt-out link for a specific contact and channel. The public page requires explicit confirmation and appends an idempotent CRM consent event; it does not issue Meta tokens or enable Marketing Messages sends.
- Forty-four focused consent-link, public-submission, contact-segmentation, consent, and API-key tests pass; TypeScript passes; focused ESLint has no errors. No migration was needed. Goal remains active at approximately 86%.
- At this point major remaining work included Meta Marketing Messages product eligibility and platform-issued token lifecycle, recurring worker deployment, authorized live end-to-end Meta validation, and other gaps across the original brief.

## Contact date and campaign filters (2026-11-23)

- Contact segmentation now supports inclusive created-date bounds and membership in an account-scoped WhatsApp broadcast recipient list, combined with channel, activity, assignment, and lifecycle filters. This does not imply Instagram/Messenger Marketing Messages campaign support.
- Thirty-nine focused contact-segmentation/options/consent/API-key tests pass; TypeScript passes; focused ESLint has no code errors and retains two existing unused suppression warnings. English message JSON is valid, and the focused diff check passes. No migration was needed. Goal remains active at approximately 85%.
- The listed contact-segmentation filters are implemented for current data sources. At that point customer-facing consent collection remained, along with eligible Meta campaign/token flows, recurring worker deployment, full live end-to-end validation, and other gaps in the original brief.

## Contact pipeline and lifecycle filters (2026-11-23)

- The contacts directory filters by pipeline stage, open/won/lost deal status, and no pipeline deal, combined with existing channel, activity, employee, search, and tag filters. These statuses are derived from account-scoped pipeline deals; stage and status must match the same deal when both are selected.
- Thirty-seven focused contact-segmentation/options/consent/API-key tests pass; TypeScript passes; focused ESLint has no code errors and retains two existing unused suppression warnings. English message JSON validation passes. No migration was needed. Goal remains active at approximately 84%.
- At that point date-created and campaign-membership filters remained. Other remaining work included customer-facing consent collection, eligible Meta campaign/token flows, recurring worker deployment, and authorized live end-to-end validation.

## Contact assignment filter (2026-11-23)

- Contacts can be filtered by an account employee or unassigned work alongside channel, last interaction, search, and tags. A match requires an account-scoped assigned conversation or social comment. Unassigned conversation matches exclude team-owned conversations.
- Thirty-four focused contact-segmentation/consent/API-key tests pass; TypeScript passes; focused ESLint has no errors and retains two existing unused suppression warnings. English message JSON validation passes. No migration was needed. Goal remains active at approximately 83%.
- At this point pipeline/customer status and campaign membership filtering remained. Other remaining work includes customer-facing consent collection, eligible Meta campaign/token flows, recurring worker deployment, and authorized live end-to-end validation.

## Contact last-interaction filters (2026-11-23)

- Contact filters now include last 7/30/90 days and no recorded interaction, combined with channel, search, and tags. The account-scoped query checks conversations, linked social comments, and Instagram mentions; channel filtering constrains the activity check to the selected platform. It uses the external event time for imported social activity where available.
- Thirty-two focused contact-segmentation/consent/API-key tests pass; TypeScript passes; focused ESLint has no errors, with two existing unused suppression warnings. Message JSON validation passes. No migration is required. Goal remains active at approximately 82%.
- At this point assignment filtering, pipeline/customer status, and campaign membership remained. Also continue with customer-facing consent collection, eligible Meta campaign/token flows, recurring worker deployment, and authorized live end-to-end validation.

## Channel-based contact segmentation (2026-11-23)

- Contacts can be filtered by WhatsApp, Instagram, or Messenger, alongside search and tags. The account-scoped endpoint matches existing channel identities or conversations and returns server-paginated contacts with their tags.
- Twenty focused segment/consent/API-key tests, TypeScript, and focused ESLint pass with no lint errors; two existing unused-suppression warnings remain in the contacts page. No schema migration was required. Goal remains active at approximately 81%.
- Remaining contact segmentation includes assignment, pipeline/customer status, and campaign membership; external work remains for customer-facing consent forms, eligible Meta campaign products, recurring worker deployment, and authorized live validation.

## Public API consent capture (2026-11-23)

- Integrations can append a marketing grant/revocation to an existing account-scoped contact at `POST /crm/api/v1/contacts/{id}/consent` using a `contacts:write` API key. Idempotency keys protect retries and cannot be reused across contacts; the stored source includes the API key ID for audit tracing.
- This is CRM consent evidence, not a customer-facing collection form or a Meta-issued opt-in token. No migration was needed. Twenty-seven focused contact-consent and API-key tests, TypeScript, and focused ESLint pass. Goal remains active at approximately 80%.
- Remaining: customer-facing consent collection, Meta-specific opt-in token lifecycle and eligible campaign sending/reporting, recurring worker deployment, and authorized end-to-end Meta validation.

## Admin disconnect for social channels (2026-11-23)

- Admins can disconnect an Instagram or Messenger connection. The route is account-scoped, clears stored access credentials and permissions, keeps the connection record and existing CRM history, and can be safely repeated. The webhook endpoint stops queuing events for disconnected accounts, and queue processors discard pending events before processing.
- The confirmation copy distinguishes local CRM disconnect from revoking the app grant at Meta, which the account owner must do separately.
- Eighteen focused tests pass across disconnect authorization/scope, webhook routing, and pending event processing. Focused ESLint, TypeScript, and message JSON validation pass; no schema migration was required. Goal remains active at approximately 79%.

## Proactive Instagram access-token refresh (2026-11-23)

- The existing authenticated Meta webhook cron now refreshes Instagram Login tokens when they are still valid and expire within seven days. Refresh requires the granted instagram_business_basic permission; the new token is encrypted and written with a conditional account/token match so concurrent cron calls cannot overwrite newer credentials. Confirmed revoked-token errors set reauthorization-required; transient errors are counted without changing connection state.
- Eight focused worker/cron tests pass, focused ESLint and TypeScript pass. No migration was needed. Keep the existing cron scheduled in deployment; real Meta refresh is not yet verified.
- Continue with live token lifecycle validation, eligible marketing-message campaign sending/reporting, scheduled worker deployment, and wider end-to-end/security checks. Overall goal remains active at approximately 78%.

## Social access-token revocation recovery (2026-11-23)

- A definitive Meta Graph API code 190 response marks the outbound message failed and changes only the exact account-scoped connected channel to reauth_required. The settings UI tells an admin to reconnect and provides the OAuth link. The rejected send is never replayed.
- Focused send tests pass; TypeScript and focused ESLint pass. No schema migration was needed.
- Continue with proactive Instagram token refresh, authorized live revocation/reconnection testing, eligible marketing-message campaigns/reporting, recurring worker deployment, and broader end-to-end/security checks. Overall goal remains active at approximately 77%.

## Inbound WhatsApp marketing opt-out (2026-11-23)

- Exact standalone `STOP`, `STOP ALL`, `UNSUBSCRIBE`, `CANCEL`, `END`, `QUIT`, and `REMOVE` messages append a WhatsApp marketing revocation event scoped to the account/contact. Provider message IDs make duplicate events idempotent; CRM flows, outbound automations, and AI replies are suppressed for the opt-out message. Persistence errors fail closed.
- Migration `20261123120000_wacrm_whatsapp_optout_idempotency` is applied only to local `ceasiunAuth` at `localhost:5432`. All 64 focused webhook/consent tests pass; focused ESLint passes.
- Continue with consent capture from additional sources, eligible Meta campaign sending/reporting, Instagram/Messenger marketing-message validation, recurring worker deployment, and authorized live Meta verification. Goal remains active at approximately 76%.

## WhatsApp Marketing Messages readiness diagnostic (2026-11-23)

- The WhatsApp health endpoint reads Meta's WABA `marketing_messages_onboarding_status`; WhatsApp settings display the account's state separately from standard Cloud API connection status. A failed eligibility lookup does not downgrade a healthy Cloud API connection.
- No migration or campaign sender was added. Eligibility does not provide send permission: Meta's onboarding guide requires Advanced Access for `whatsapp_business_messaging` and `whatsapp_business_management`, plus separate business onboarding. Optional `ads_read` is needed only for advanced conversion insights.
- 14 focused health/API/parser tests pass; TypeScript passes; focused ESLint reports no errors and one pre-existing React Hook dependency warning. Continue with eligible WABA onboarding/Lite sending and reporting, Meta Instagram/Messenger campaign eligibility, deployment cron, and authorized live tests. Overall goal remains active at approximately 75%.

## Atomic automation edit history (2026-11-22)

- Automation creation, duplication, and PATCH now persist automation data, nested steps, and history in one account-scoped Prisma transaction. PATCH locks the automation before reading and writing so concurrent edits and version numbers serialize.
- 13 focused automation create/save/history/step tests pass. TypeScript and production build pass. Focused ESLint passes with the repo's pre-existing Prettier rule disabled; standard ESLint reports formatting-only mismatches in legacy files.
- Continue with Meta marketing-message eligibility/reporting, recurring worker deployment, authorized live channel verification, and broader end-to-end/security coverage. Goal remains active at approximately 74%.

## Meta campaign eligibility research (2026-11-22)

- Current official docs distinguish the legacy Messenger Recurring Notifications flow (deprecated February 10, 2026) from the replacement Marketing Messages on Messenger API for Partners. The Instagram Messaging overview also lists a Marketing Messages API.
- The CRM still has no implementation for either product. Keep campaign sending WhatsApp-only until app/asset eligibility, opt-in token handling, send cadence, unsubscribe behavior, and reporting are validated with eligible Meta test assets. Audit, ADR, and setup checklist were corrected to reflect this distinction.
- No feature completion this turn; progress stays approximately 72%. Continue by verifying current product-specific contracts/access, then implement confirmed compliant paths. Remaining deploy work includes cron invocation and authorized live OAuth/webhook/message testing.

## Automation version history (2026-11-22)

- Creation, duplication, and each successful automation save capture a version snapshot: trigger configuration, active state, and nested steps. History reads are agent-authorized and account-scoped; the editor lists the newest 30 snapshots with actor and timestamp. Loading a version only changes the current editor state until the user saves.
- Migration `20261122200000_automation_versions` creates the history table and unique automation/version number. Allocation uses a transaction advisory lock. Migration applied only to local `ceasiunAuth` at `localhost:5432`.
- Nine focused version/history/tenancy/snapshot tests pass. TypeScript, Prisma validation and migration status, focused ESLint, advisory-lock SQL smoke check, and production build pass. The builder has two existing Fast Refresh warnings.
- Continue with policy-eligible Instagram/Messenger campaign support and reporting, cron deployment configuration, authorized live Meta testing, and broad end-to-end/security coverage. Overall goal remains active at approximately 74%.

## Automation test mode (2026-11-22)

- Automation builder Test opens a preview for current saved/unsaved steps using sample channel, message/comment text, contact status, tags, and one contact field. The API runs the actual trigger matcher, configuration validation, and bounded nested-condition simulation. No message, webhook, assignment, contact, deal, or tag mutation is performed.
- Requests require agent-level access, are bounded by body size, 200 steps, and 12 nested levels, and return only the planned execution path. The preview does not claim to test external Meta delivery or scheduled-worker timing.
- 106 focused automation engine, validation, simulation, and test-route tests pass. TypeScript, Prisma validation, focused ESLint, and production build pass; two existing Fast Refresh warnings remain in the builder.
- Next: add immutable automation versions, complete eligible campaign support/reporting, set up recurring worker deployment, and verify against authorized Meta assets. Goal remains active at approximately 71%.

## Admin recovery for failed Meta webhooks (2026-11-22)

- Admins can queue one of the five most recent failed Instagram/Page webhook events from channel settings. The API scopes the event to the active Team account, requires failed status and an active connection with a non-expired token, and uses a conditional update to reject concurrent changes.
- Migration `20261122190000_meta_webhook_manual_recovery` records manual retry count, actor, timestamp, and the lifetime-attempt baseline. Processors retain total attempts but allow a fresh bounded eight-attempt backoff cycle after an admin requeue. Applied only to local `ceasiunAuth` at `localhost:5432`.
- Sixteen focused connection, retry-route, and processor tests pass. TypeScript, Prisma validation/status, focused ESLint, and production build pass.
- Next: configure and verify real Meta assets/webhook subscriptions; continue eligible campaign support/reporting, automation version/test mode, broader analytics, and scheduled worker deployment. Goal remains active at approximately 70%.

## Social webhook queue health (2026-11-22)

- Admin channel settings show each connected Instagram/Page connection's account-scoped pending, processing, and failed webhook counts. Events pending or processing for more than five minutes are called out; encrypted payloads and stored error details are not exposed.
- The API aggregates only webhook events whose connection IDs belong to the current admin's account. No migration was needed.
- Two focused route tests pass, along with TypeScript, Prisma validation, focused ESLint, and production build.
- Continue with safe failed-event review/recovery controls, automation version/test mode, eligible Meta campaign support/reporting, scheduled worker deployment, and authorized live Meta validation. Keep the goal active at approximately 69%.

## Pipeline lead lifecycle automation triggers (2026-11-22)

- Added `deal_created` and `deal_stage_changed` triggers, exposed as New Lead Created and Lead Stage Changed in the visual automation builder. Optional pipeline and destination-stage filters are supported. Deal creation and actual stage transitions dispatch account-scoped automation runs; unchanged stages do not.
- Pipeline deal creation/edit and drag/drop stage updates now use protected Prisma APIs. The server checks account-owned pipelines, stages, contacts, and conversations, validates active assignees, and locks a deal row during stage transitions.
- Verification: TypeScript, Prisma validation, focused ESLint (zero errors; two existing builder Fast Refresh warnings), and production build pass. Tests were not run for this slice.
- Continue with automation version/test mode, further channel-aware workflow actions, Meta campaign eligibility/reporting, and deployment/live-account verification. Overall goal remains active at approximately 68%.

## Automation execution history and analytics (2026-11-22)

- Added the missing `/crm/automations/[id]/logs` page and `/crm/api/automations/[id]/logs` route. The API scopes by current Team account and automation ID, aggregates every log in the chosen 7/30/90-day period, and returns the latest 50 log rows with step details and contacts. The page shows success, partial, failed, other, and success-rate metrics plus expandable execution details.
- Verification: Prisma validation, TypeScript, focused ESLint on both new files, and production build pass. No tests were added or run for this slice.
- Continue broader workflow analytics, automation version/test mode, Meta campaign support where officially eligible, authorized live Meta validation, and WhatsApp scheduled-worker configuration. Goal remains active at approximately 67%.

## Automated conversation round-robin assignment (2026-11-22)

- `assign_conversation` now uses an atomic per-automation-step database cursor to rotate active Team users in the existing eligible role set. The function targets the real `public."user"` table (the former `profiles` source is a Prisma compatibility view), serializes concurrent executions, and retains text user IDs. Specific-agent selection verifies its Team profile; the update clears team ownership.
- Prisma RPC support and synthesized profile account context are wired. Migrations `20261122170000_automation_round_robin_assignment` and `20261122180000_automation_round_robin_team_users` are applied only to local `ceasiunAuth` at `localhost:5432`.
- Verification: 97 focused automation tests, Prisma validation, TypeScript, migration status, and a rollback-only database rotation test pass. Full-file ESLint output is dominated by existing formatting and line-ending mismatches.
- Continue with broader social workflow actions, scheduled WhatsApp deployment setup, Meta marketing-message eligibility/reporting, and authorized Meta account/webhook verification. Goal remains active at approximately 66%.

## Instagram mention reply automation (2026-11-22)

- The automation builder now has a reply-to-Instagram-mention step for comment and caption mention triggers. The verified processor passes the persisted mention row ID; the action checks account, connection, and mention key before invoking the existing one-attempt API sender. Uncertain delivery remains marked for manual review.
- Stable trigger-key logging prevents duplicate automation executions on webhook retries. Validation requires reply text and the Instagram mention trigger. No migration was needed.
- 103 focused tests pass across automation execution/config, webhook processing, and mention sends. TypeScript and production build pass; focused lint has no errors and two existing Fast Refresh warnings.
- Continue with remaining broad social automation nodes, WhatsApp cron deployment setup, Meta marketing-message eligibility/reporting, and authorized live Meta account verification. Keep goal active at approximately 65%.

## Ad-started social messaging window (2026-11-22)

- Social sends now honor Meta's documented up-to-seven-day window when a signed Click-to-Messenger/Click-to-Direct ad referral provides `source: ADS`, a numeric ad ID, the exact customer identity, and a valid timestamp. The window begins at the first ad-started inbound message; later messages do not extend it. Other social entry points remain on the 24-hour rule.
- Durable referral matching handles webhook ordering before or after the message. The inbox countdown shares the send policy. Local migration `20261122160000_social_ad_messaging_window` is applied to `ceasiunAuth` at `localhost:5432`; 17 focused tests, Prisma validation/status, TypeScript, focused lint, and production build pass.
- Live Meta referral delivery remains unverified; production webhook configuration must subscribe to the referral event. Goal remains active at approximately 64%.

## Actor-attributed AI handover (2026-11-22)

- AI takeover/resume now updates the account-scoped conversation in a transaction with actor context, so human assignment changes reach the existing event history. Taking over assigns the current agent and clears team assignment; resuming clears either owner and resets the AI reply counter and handoff note.
- Three focused route tests pass, alongside 35 assignment/team/comment/inbox-filter tests total. TypeScript and focused route lint pass, and the production build passes. No migration was needed.
- Remaining: wider social automation and channel validation with authorized Meta test accounts, policy-specific edge cases, and deployment setup. Goal remains active at approximately 63%.

## Conversation team ownership (2026-11-22)

- Admins can manage account-scoped conversation teams in Members settings; agents can assign inbox conversations to a team or an individual. Team membership is checked against workspace profiles, and assignment history records team transitions plus the acting user.
- Migration `20261122150000_conversation_team_assignment` is applied only to local `ceasiunAuth` at `localhost:5432`. Prisma validation, seven focused assignment tests, TypeScript, focused ESLint, and the production build pass. No live authenticated rendering has been verified.
- The inbox now has a “My teams” filter based on account-scoped team memberships, and team-owned conversations no longer count as unassigned. Fifteen focused inbox-filter tests and TypeScript pass; full-file Prettier lint findings in the existing conversation list remain, with no other focused ESLint errors.
- Six team API tests now cover admin-only management, workspace-scoped member validation, updates, and refusing deletion while conversations remain assigned. The inbox adds a cross-channel “My teams” queue; 15 focused filter tests, TypeScript, and the production build pass.
- Remaining: actor context on other human assignment paths, wider automation workflows, and Meta test-asset validation. Goal remains active at approximately 62%.

## Conversation assignment history (2026-11-22)

- Inbox assignment changes now go through an authenticated, account-scoped route. The PostgreSQL trigger stores the signed-in actor in the same transaction as the update, and the thread has a recent assignment-history view with old/new assignee and actor names.
- Migration `20261122140000_conversation_assignment_actor` adds nullable actor identity to conversation events and is applied only to local `ceasiunAuth` at `localhost:5432`. Older assignment events and system/automation changes without actor context remain unattributed.
- Verification: 19 focused tests pass, Prisma validation and migration status pass, TypeScript and focused ESLint pass, and the production build includes `/crm/api/conversations/[id]/assignment`. Live authenticated rendering remains unverified.
- Next: continue team assignment and automation work, extend actor context to applicable human assignment routes, and complete authorized Meta testing. Goal remains active at approximately 60%.

## Assigned-to-me inbox view (2026-11-22)

- Added an “Assigned to me” filter based on the authenticated user's ID. It includes conversations in any status across all three channels and fails closed to an empty list while the user ID is unavailable.
- No schema change was needed; it uses the existing account-scoped conversation list and assignment fields.
- Verification: 14 focused inbox tests pass, TypeScript and focused ESLint pass, production build passes. Live account behavior remains unverified.
- Next: continue the remaining assignment and automation workflows and verify with configured Meta test accounts. Overall goal remains active at approximately 59%.

## Persisted priority conversations (2026-11-22)

- Inbox agents can toggle priority on a conversation; the list shows a star and offers a cross-channel Priority filter.
- The account-scoped update route uses authenticated access. Additive migration `20261122130000_conversation_priority` adds a default-false column and is applied only to local `ceasiunAuth` at `localhost:5432`.
- Verification: 16 focused inbox/API tests pass, Prisma validation and migration status pass, TypeScript and focused ESLint pass, and the production build includes the priority endpoint. Live rendering is unverified.
- Next: continue the remaining unified inbox and shared workflow requirements, then exercise with configured Meta test accounts. Overall goal remains active at approximately 58%.

## Realtime unread badges by inbox channel (2026-11-22)

- The inbox channel tabs now show unread-message totals for WhatsApp, Instagram, Messenger, and All. Legacy channel-less conversations count as WhatsApp, consistent with the existing inbox fallback.
- The totals are derived from the same conversation state that receives realtime message/conversation updates and active-thread read resets. No schema change was needed.
- Verification: 12 focused inbox-filter tests, TypeScript, focused ESLint, and production build pass. Live authenticated badge updates remain unverified.
- Next: continue closing unified inbox and shared-workflow gaps, then verify with authorized Meta test accounts. The overall goal remains active at approximately 57%.

## Per-campaign WhatsApp activity timeline (2026-11-22)

- Campaign detail now reports daily sent, delivered, read, replied, and failed status events for selectable 7/30/90-day ranges. The endpoint checks the authenticated account and campaign; failure webhook timestamps are preserved and retries create separate status events.
- Migration `20261122120000_broadcast_recipient_event_history` adds an event ledger and `failed_at`; it is applied only to local `ceasiunAuth` at `localhost:5432`. Existing saved delivery milestones were backfilled, while historical failed timestamps and overwritten retries are not recoverable.
- Verification: 13 focused webhook tests pass, Prisma schema and migration status pass, TypeScript and focused ESLint pass, and production build includes the reporting endpoint. Live authenticated rendering and Meta delivery remain unverified.
- Next: continue verified Instagram/Messenger campaign eligibility and the remaining shared CRM workflows. Full goal remains active at approximately 56%.

## Pipeline deal source by channel (2026-11-22)

- Pipeline analytics attribute deals only through the exact `conversation_id` already linked to each deal. The current pipeline shows open/won/lost counts and closed win rates for WhatsApp, Instagram, Messenger, unattributed deals, and linked conversations whose channel could not be read.
- The conversation lookup uses the existing account-scoped CRM data layer. No channel is inferred from contact names or identity. No migration was needed.
- Verification: 2 focused attribution tests pass; TypeScript, focused ESLint, and production build pass. Live authenticated rendering remains unverified.
- The full omnichannel CRM goal remains active at approximately 55% estimated feature coverage.

## Meta campaign eligibility and campaign UI (2026-11-22)

- Broadcast list and composer identify the current supported send channel as WhatsApp. They explain that Instagram/Messenger marketing campaigns are not connected and require separate Meta eligibility, opt-in, and account authorization.
- Meta's legacy Messenger Marketing Messages/Recurring Notifications docs state a February 10, 2026 deprecation date and point Partners to a replacement Marketing Messages on Messenger API. Instagram's Messaging overview lists a Marketing Messages API, but its product-specific eligibility and send contract have not been verified for this app. Do not implement the legacy `notification_messages` flow.
- Added account-scoped aggregate WhatsApp campaign performance to Channel Activity. The date window selects campaigns by creation time; delivery values are current lifetime counters. Verification: 4 focused metric tests pass; TypeScript, focused ESLint, and production build pass. Per-campaign time-series reporting, Meta campaign integration, and other shared workflows remain open. Verify new Meta product requirements, partner eligibility, opt-in/token receipt, cadence, and reporting with authorized test assets before implementation.
- The full omnichannel CRM goal remains active at approximately 54% estimated feature coverage.

## Scheduled WhatsApp campaigns (2026-11-22)

- The broadcast wizard now persists a complete recipient snapshot before activating a schedule. Scheduled sends use `/crm/api/whatsapp/broadcast/cron`, protected by `AUTOMATION_CRON_SECRET` in the `x-cron-secret` header. The worker atomically claims due work, uses the shared capped resume planner and current-consent delivery guard, and picks up remaining recipients on later cron calls. Media header URLs and frozen per-contact template parameters are retained.
- Agents can cancel only a future `scheduled` campaign. Cancellation and due-time claiming are conditional database updates; the resume planner rejects future or cancelled campaigns so calling the resume endpoint cannot bypass the scheduled time.
- Verification: 45 focused broadcast/consent tests pass, TypeScript and focused ESLint pass, and the production build passes. No migration was needed. The local environment does not have `AUTOMATION_CRON_SECRET`, so actual due-time dispatch requires deployment configuration and a recurring call to the cron route. Live Meta delivery is unverified.
- Next: continue Meta-specific Instagram/Messenger Marketing Messages eligibility and campaign analytics, then the other outstanding shared workflows. Keep the full CRM goal active.

## WhatsApp campaign audience consent preview (2026-11-22)

- The broadcast audience step now shows a read-only, account-scoped preview of contacts with the latest recorded WhatsApp marketing consent and a valid stored number, contacts that are ineligible, and CSV numbers without an existing contact. Excluded tags are applied; preview never creates or updates contacts. The send and resume routes keep their independent consent enforcement.
- Added an authenticated, rate-limited preview endpoint and current-consent calculation. Meta can still reject or restrict a message, and this CRM record does not establish Meta-specific Instagram/Messenger Marketing Messages eligibility.
- Verification: four focused preview tests pass, TypeScript passes, focused ESLint reports no findings, and the production build includes `/crm/api/whatsapp/broadcast/preview`. Authenticated UI rendering remains unverified.
- Next: continue Meta-specific Instagram/Messenger campaign eligibility/reporting and the remaining shared workflows. Keep the full CRM goal active.

## Omnichannel reply-goal reporting (2026-11-22)

- The Channel Activity report now uses the authenticated account's existing `replyTargetMinutes` goal to show within-goal first human reply counts and percentages across WhatsApp, Instagram, and Messenger, including employee rows. The metrics exclude bot replies and unanswered messages. No migration was needed.
- Verification: six focused analytics tests pass, TypeScript and focused ESLint pass, and production build passes. Authenticated live-account rendering remains unverified.
- Next: continue compliant Instagram/Messenger campaign eligibility and broader campaign scheduling/reporting. The full CRM goal remains active.

## Conversation resolution analytics (2026-11-22)

- PostgreSQL now records account-scoped conversation creation, status changes, and assignment changes in `wacrm_conversation_events`. The omnichannel dashboard includes per-channel close-cycle counts and average resolution duration; employee rows attribute each close to the assignee captured at closure.
- Resolution time is measured from the latest inbound customer message in the current open cycle, falling back to the cycle start. The additive migration `20261122110000_conversation_event_history` is applied to local `ceasiunAuth` at `localhost:5432`; no production database was targeted. Existing history was not backfilled, so closures before migration are not reported.
- Verification: 5 focused analytics tests pass, Prisma schema validation and migration status pass (26 migrations), PostgreSQL accepted the resolution query, TypeScript passes, focused ESLint has zero findings, and production build passes. A rollback-only trigger exercise could not run because local `ceasiunAuth` has no account/contact pair. Live account rendering and Meta behavior remain unverified.
- Next: implement response-time targets, then continue campaign eligibility/audience and scheduling/reporting. Keep this full CRM goal active.

## Social comment assignment (2026-11-22)

- Added workspace-scoped social comment assignment for open/hidden comments. Agents can assign or clear an assignee, filter the queue to unassigned or assigned-to-me, and see the current assignee. The API verifies target membership within the caller's account and writes an append-only actor/from/to assignment event on each actual change.
- Migration `20261122100000_social_comment_assignments` was applied to the confirmed local `ceasiunAuth` PostgreSQL database at `localhost:5432`; `prisma migrate status` reports all 25 migrations current. No production database was targeted.
- Verification: six comment API tests and five analytics tests pass; Prisma validation/client generation and TypeScript pass; focused ESLint passes with the repository's Prettier formatting rule disabled. The final production build passes and includes the assignment API route.
- Next: continue broader conversation assignment, resolution/history metrics, and campaign eligibility/reporting.

## Employee omnichannel analytics (2026-11-22)

- Extended the Channel Activity dashboard with account-scoped employee rows and channel/employee filters. Employee metrics distinguish successful outgoing messages attributed to the message's actual sender ID during the selected period from the current count of open/pending conversations assigned to that employee.
- The report uses only team profiles in the authenticated CRM account. It reports first human response time from timestamped in-period message history, but does not infer historical conversation assignment or resolution time. No migration was needed for these metrics.
- Verification: five focused metric/API tests pass; TypeScript and the production build pass. Focused ESLint passes with the repository's Prettier formatting rule disabled. Authenticated account rendering remains unverified.
- Added average first human response time per channel and employee from account-scoped in-period messages. Each incoming customer message is paired with the first successful employee response before the next customer message; unanswered messages and bot replies are excluded. Response ownership comes from the actual message sender ID.
- Verification: five focused metric/API tests pass, TypeScript passes, production build passes, focused ESLint passes with the repository's Prettier formatting rule disabled. Normal focused lint still reports formatting-only findings for these legacy-style WACRM files. Authenticated live account rendering is unverified.
- Next: add resolution/history-backed ownership analytics, wider assignment workflows, and campaign support.

## Campaign consent safeguards (2026-11-22)

- Added an append-only marketing consent history scoped to workspace, contact, channel, and purpose. Agents can record permission grant or withdrawal, source, optional evidence reference, timestamp, and actor in the contact Channels panel. Newer events override earlier ones while preserving audit history.
- WhatsApp sends through the dashboard broadcast endpoint, public API broadcast delivery, and resumable retries now check the latest consent event immediately before sending. Missing contact consent and the latest revoked event fail closed with a clear recipient error. Instagram and Messenger remain blocked from general-purpose broadcast; this change does not implement their specific Marketing Messages opt-in/token flows.
- Migration `20261122090000_wacrm_marketing_consent` was applied additively to local `ceasiunAuth` after confirming `localhost:5432`; `prisma migrate status` reports all 24 migrations current. No production database was targeted.
- Verification: 43 focused consent, contact API, broadcast, resume, and channel-capability tests pass; Prisma validation/generation, TypeScript, focused ESLint, and production build pass. Live Meta sends were not attempted.
- Next: complete wider campaign eligibility/reporting UX, assess the current Instagram Marketing Messages API, and broaden cross-channel assignment. Estimated full request scope is about 50% complete and the CRM is not production-ready.

## Channel activity analytics (2026-11-21)

- Added `/crm/api/analytics/omnichannel`, an agent-authenticated and rate-limited endpoint using the workspace from the server session. The dashboard now shows per-channel open/pending conversation totals, incoming messages, successful outgoing messages, social comments received, and completed public/private comment replies for its selected 1/7/30/90-day rolling range.
- Metrics are computed from local CRM records and do not represent Meta Ads reach or platform insights. Comment timestamps use the external event time; comment-reply counts include completed reply actions created in the selected window. No migration was needed.
- Verification: three service/API tests pass, TypeScript passes, focused ESLint has zero errors, and the production build passes; an authenticated live-data render remains unchecked.
- Next: continue policy-aware campaign eligibility, analytics filters/performance reporting, and broader assignment workflows. The full CRM remains incomplete.

## Instagram mention history and replies (2026-11-21)

- Added `/crm/mentions` with account-scoped searchable/filterable comment and caption mention history. Webhook ingestion stores mention records idempotently and associates only exact previously linked Instagram identities.
- Added a manual public reply endpoint using the connected Instagram account. A durable open-to-sending reservation limits each mention to one send attempt; interrupted/ambiguous outcomes become `unknown` and are never automatically replayed. Stale reservations are recovered by the authenticated webhook cron worker.
- Added migration `20261121210000_instagram_mentions_management`, applied additively to local `ceasiunAuth` at `localhost:5432` and recorded as applied. No production database was targeted.
- Verification: 12 focused mention/webhook tests pass, Prisma validation and local migration status pass, focused ESLint reports zero errors, and `npm.cmd run build` passes with `/crm/mentions` and both APIs in the route list. Live Meta delivery is unverified because credentials, a valid local encryption key, and Meta test assets are unavailable.
- Next: policy-aware campaigns, richer analytics/employee performance, broader channel-aware assignment, and live verification after Meta setup. Estimated full-scope progress is about 50%; do not describe the CRM as production-ready or complete.

## Messenger Conversation Routing ownership refresh (2026-11-21)

- Added an authenticated, rate-limited ownership refresh for the selected Messenger thread. The inbox checks on open and polls every 30 seconds while the thread is active. The service resolves only the exact latest inbound customer identity, verifies Page status, `MESSAGING` task, token health and the required Page messaging/routing permissions, then queries the Page Conversations edge.
- Confirmed `is_owner` values update the local owner state used by the existing social send guard. If Meta omits the field (for example, Conversation Routing is not enabled) the service leaves the previous state unchanged and stops repeated polling for that open thread. Instagram Business Login connections remain event-driven because the documented Conversations endpoint requires a Facebook-linked Professional account/Page access token.
- No migration was needed. Verification: six ownership refresh tests plus routing/send and API route tests pass (17 total); TypeScript and production build pass. Focused ESLint reports zero errors and one existing missing-hook-dependency warning in `message-thread.tsx`. Live Meta ownership responses are not verified.
- Next: continue compliant campaign support and unified analytics. Mention reply/history and broader shared assignment workflows remain open.

## Resumable social comment history and media selection (2026-11-21)

- Replaced the bounded one-shot recent import with one durable history job per connected Instagram/Page account. The worker stores post and comment cursors after each comment page, works in bounded cron batches, retries transient Graph failures with backoff, and recovers stale processing jobs. It imports accessible Instagram media or published Facebook Page Feed posts and reuses the idempotent webhook comment store.
- Added admin progress/resume/retry controls and connected-account recent media selection in comment and mention automation rules. Rules store both the selected media ID and its exact connection ID; the trigger engine checks both. Manually entered IDs remain available.
- Added migration `20261121200000_resumable_social_comment_sync`; the configured database was confirmed as local `ceasiunAuth` on `localhost:5432`, and the additive migration is applied/recorded. No production database was targeted. Facebook history uses `/{page-id}/feed` with `is_published=true`, per the [official Page Feed reference](https://developers.facebook.com/docs/graph-api/reference/page/feed/).
- Verification: Prisma validate and migrate status pass (22 local migrations), focused social comment tests pass (13 tests), automation engine/validation tests pass (92 tests), `tsc --noEmit` and production build pass, and focused ESLint has zero errors (two existing Fast Refresh warnings in the automation builder). Retry tests confirm a terminally failed job resumes from its saved cursor, and Page media selection uses the published feed endpoint. Live Meta import is not verified because external credentials/assets are unavailable.
- Next: implement policy-compliant campaign support and unified analytics. Broader assignment workflow and Instagram mention reply/history are still incomplete. Do not describe the CRM as complete.

## Instagram/Messenger conversation ownership (2026-11-21)

- Added nullable Meta thread-control status and owner-app fields. The durable social-message worker processes Meta pass/take handover events and Instagram `messaging_handover` changes; it also recognizes Business Agent `admin_text`/`handoff_reason` notices. Updates require an exact channel identity and affect only that identity's latest conversation. A request for control is not treated as ownership confirmation.
- Social sends fail closed when Meta has reported a state other than confirmed ownership. The inbox shows an ownership warning, while the WACRM teammate takeover flag remains a separate local control. The Conversations API `is_owner` field is not yet polled, and no control-transfer button is exposed.
- Migration `20261121190000_meta_conversation_routing` was applied to `ceasiunAuth` at `localhost:5432` using the additive SQL and then marked applied. `prisma migrate dev` stopped because an older applied migration file is modified; no reset was run. `prisma migrate status` confirms all 21 migrations current.
- Verification: 84 focused ownership/webhook/send/automation tests pass; TypeScript and production build pass; focused ESLint reports zero errors and one existing missing-hook-dependency warning in `message-thread.tsx`. Live Meta routing is not configured or tested.

## Instagram mention automation trigger (2026-11-21)

- Instagram `mentions` webhook changes now enter the existing encrypted durable receipt queue and retrying social event processor. The processor fetches the referenced comment or caption/media text through the Instagram Graph API, checks the connected account, token expiry, and `instagram_business_basic` plus `instagram_business_manage_comments` permissions, then matches an exact already-linked Instagram identity where available.
- Added `social_mention_received` to the automation builder with mention type, keyword/match, media ID, and linked-contact filters. Business-authored events are skipped. Event fingerprints and automation log keys preserve retry deduplication; the Instagram entry timestamp differentiates distinct caption mentions on the same media.
- This adds CRM automation triggers only. Mention-specific reply actions and mention history/inbox surfaces remain open; the existing comment reply action is not reused for caption mentions because Meta uses a distinct mentions reply endpoint.
- Verification: focused mention, webhook, processor, engine, and validation tests pass (107 tests across five files); TypeScript passes; focused ESLint reports zero errors (two existing Fast Refresh warnings in the automation builder); and the production build passes. Live Meta behavior remains unverified.

## Conversation-level human takeover (2026-11-21)

- The inbox takeover control now remains available when AI auto-reply is off, so it can pause deterministic automation and flows too. The existing conversation pause flag gates WhatsApp automation/flow sends and Instagram/Messenger automated DM sends at their send boundaries; paused WhatsApp flows leave inbound messages unconsumed. Human manual sends remain available. Resume is an explicit inbox action.
- Takeover and resume are written as contact activity notes with the acting user. No additional migration was needed.
- Verification for the complete omnichannel continuation includes 129 focused tests across automation, flow, comment processor, social sending, and conversation-scope paths, TypeScript, focused ESLint (two existing Fast Refresh warnings), and the production build. Meta delivery remains unverified.

## Social comment automations (2026-11-21)

- Added `social_comment_received` to the shared automation builder with Instagram/Messenger selection, optional keyword/match type, platform media ID and exact linked-contact status filters. Added a public/private comment reply action node. It uses the existing comment-action service, so permissions, connection health, comment eligibility, one-private-reply reservation, rate limits, and ambiguous-outcome handling are shared with manual replies.
- The webhook processor dispatches only new comment events after saving the comment. It skips business-authored events and non-add updates. Stable per-comment event fingerprints plus unique automation log keys prevent retries or concurrent receipts from executing twice; deterministic action IDs guard the external reply. A retry recovers an interruption between comment persistence and automation dispatch. Manual triggers cannot forge comment context.
- Added and applied additive migration `20261121180000_social_comment_automation` only to local `ceasiunAuth` after confirming the database was `localhost:5432`. No production/Neon database was targeted.
- Verification: Prisma schema validation and client generation, 93 focused automation validation/engine and comment processor tests, and TypeScript pass. Production build, focused lint, and live Meta delivery still need verification for this slice. Post selection currently uses an optional platform media ID; the builder does not yet offer a fetched post picker.

## Channel-aware DM automations (2026-11-21)

- Reused the shared automation engine for Instagram/Messenger `new_message_received`, `first_inbound_message`, `keyword_match`, and `interactive_reply` events. Social event dispatch occurs after durable message/contact/conversation persistence; a stable event fingerprint is retained in the automation log so a webhook retry does not rerun steps. Existing automation trigger configs remain WhatsApp-only unless operators explicitly select other channels in the builder.
- `send_message` uses the existing social sender and its exact conversation identity, token/permission checks, 24-hour customer-service window, and deterministic per-step idempotency key. Social automation sends stop when a teammate has paused automated replies for human takeover. Template, button, and list steps are rejected for social channels during activation and at runtime. Assignment and close-conversation steps now target the triggering conversation when one is provided.
- The manual automation trigger endpoint refuses caller-supplied social channels or event fingerprints; only verified webhook processing can set them. No migration was needed.
- Verification: 141 focused Meta/automation tests across 16 files pass, TypeScript passes, focused ESLint reports no errors (two existing fast-refresh warnings in the builder), and the production build passes. Meta delivery is not live-verified.

## Social comment action reconciliation (2026-11-21)

- Added an admin-only reconciliation endpoint for social comment actions whose delivery outcome is unknown. Admins can record a verified sent or not-sent outcome after checking Meta; the endpoint only updates the local action record and never retries the external request. Reconciliation is account-scoped and only accepts actions still marked unknown.
- The Social Comments page now exposes these choices for unknown outcomes to admins. Agents continue to see the unknown state without reconciliation controls. Confirming not-sent makes eligible actions available for a deliberate manual retry; Instagram/Messenger private replies remain protected by the one-attempt reservation.
- Verification: the two focused reconciliation route tests pass. Live Meta status verification is still a human operator step; the app does not query Meta to infer delivery.

## Cross-channel identity linking (2026-11-21)

- Added a Channels tab to contact details. An authorized agent selects an existing WhatsApp, Instagram, or Messenger identity and explicitly links it to the open contact. The server moves only that identity's matching social comments, conversations, and conversation-linked deals, preserves the old contact row, and writes an internal note describing the change. Display-name matching and automatic contact merging are not used.
- Added `GET/POST /crm/api/contacts/[id]/identities` with account scoping and contact ownership checks. No schema migration was required.
- Verification: the two identity API tests and focused Meta message-processor tests pass; all 52 Meta tests pass. Final `tsc --noEmit`, focused ESLint, and production build pass. No live Meta behavior was tested because credentials, valid local encryption-key configuration, and external test assets remain unavailable.

## Recent social comment import (2026-11-21)

- Added an admin-only **Import recent** action to Social Comments. It imports comments from up to the 10 latest Instagram media or Facebook Page posts, capped at 100 comments per post. It uses the existing channel connection/token, validates token health and required history-read permissions, and writes through the same account-scoped idempotent comment store as webhook events. Existing local moderation state is preserved on re-import.
- Added `pages_read_user_content` to the Messenger Page OAuth scope and connection permission requirements for Page history reads. Older Page connections without it must reconnect and grant it before importing.
- Admins can disable and re-enable comments on Instagram media through the media endpoint. The server requires comment-management permission, rejects unknown/Live media types, and keeps a per-comment action audit record. Messenger/Page media disable controls are not provided.
- Verification: all 50 Meta tests, TypeScript, focused ESLint (formatting rule disabled), and production build pass. No live import or media control was possible because local Meta credentials, encryption key format, and test assets are not ready. This is a bounded recent import, not resumable full-history pagination.

## Private social comment replies (2026-11-21)

- Added the private-reply action to `/crm/comments`. Instagram permits only non-Live comments within seven days; Messenger and Instagram use the Page Messages `recipient.comment_id` send shape with their respective account IDs and tokens. Required messaging permissions are checked.
- The existing `private_reply_sent_at` field is reserved atomically before send, preventing parallel agents from sending more than one private reply for a comment. Ambiguous results stay reserved; Meta's explicit already-replied/ineligible errors mark the comment spent, while definite client errors release the reservation for correction/retry. A per-account process rate guard stays below Meta's documented hourly allowance.
- Stale comment actions are marked `unknown` after five minutes and are never automatically replayed; add an operator reconciliation path before treating an ambiguous Meta result as resolved.
- At that point, all 46 Meta tests, TypeScript, focused ESLint rules, and production build passed. Live API behavior is still unverified because Meta app credentials and a valid encryption-key configuration are unavailable locally.

## Outbound social media follow-up (2026-11-21)

- Added image, video, audio, and document sending for Messenger and image, video, audio, and PDF sending for Instagram. The existing inbox composer now uploads into account-scoped chat storage, and the server checks the account, stored MIME type, and file-size limits before issuing Meta a signed fetch URL.
- Social sends retain the existing encrypted-token, permission, access-window, rate-limit, idempotency, pending-message, webhook status, and echo reconciliation behavior. No schema migration was needed; existing message media fields are used.
- At the time of this change, all 41 Meta tests passed, `tsc --noEmit` passed, and the production build passed. Focused ESLint with the existing Prettier rule disabled had zero errors and one existing `tQuote` dependency warning. The normal focused lint reports numerous formatting-only violations in the hand-written source; no bulk formatting was applied.
- Live Meta attachment delivery was not verified; local app credentials and encryption-key configuration are still unavailable. Continue next with eligible private comment replies, historical comment sync, stuck-action recovery, then channel-aware assignment/automation/campaign/analytics. Keep the broader CRM marked incomplete.

## Omnichannel CRM continuation (2026-11-21)

- The user's full brief is in the referenced attachment `pasted-text-1.txt`; read it before continuing. Preserve the repository's substantial pre-existing uncommitted changes.
- Audit result: WACRM uses the official WhatsApp Cloud API. Instagram/Messenger OAuth and connection UI are implemented, but social event processing, messaging operations, comment management, channel inbox, and social automation remain incomplete. WhatsApp-specific account config and identity assumptions remain in existing provider, webhook, template, broadcast, automation, and contact code. WACRM and Ceasiun's separate inquiry CRM remain different storage domains.
- Implemented centralized Graph API version and channel capabilities; signed OAuth state; Instagram Business Login and Facebook Page OAuth start/callback; encrypted token storage; encrypted short-lived Messenger Page selection; admin-only connection diagnostics; and a Channels settings panel. Routes are under `/crm/api/meta/oauth/*` and `/crm/api/meta/connections`; panel is under Customer Operations settings.
- Added additive migrations `20261121100000_omnichannel_foundation`, `20261121110000_meta_oauth_pending`, and `20261121120000_meta_webhook_inbox`. All were applied to the configured local PostgreSQL database `ceasiunAuth` after confirming the target. Production/Neon was not targeted.
- Added `/crm/api/meta/webhooks` for Instagram/Page verification and receipt. It verifies Meta signatures, caps input, splits supported `instagram`/`page` payloads, routes only uniquely mapped platform accounts, encrypts event payloads at rest, and deduplicates event retries. A retrying processor now stores Instagram comments/live comments and Facebook Page feed comments separately, with parent-reply links and hidden/deleted state updates; `/crm/api/meta/webhooks/cron` drains recoverable work under the existing cron secret. Unknown account events are acknowledged and ignored; ambiguous mappings are retryable failures.
- Added `docs/OMNICHANNEL_CRM_AUDIT.md` and updated `docs/META_DEVELOPER_SETUP_CHECKLIST.md`. Local environment readiness check found app ID and callback URI absent and encryption-key format invalid; values were not displayed or changed. Live OAuth remains blocked on configuration and Meta test assets/App Review.
- Added processing migration `20261121130000_meta_webhook_processing` to local `ceasiunAuth`; the database has 15 applied migrations and is up to date. The processing slice is verified: Prisma validate/generate/status, TypeScript, focused ESLint, 23 focused tests, and production build including the webhook and cron routes. No live Meta delivery has been exercised.
- Next: configure credentials and a valid encryption key for the intended environment and exercise OAuth/webhooks against test assets. Implement Instagram/Messenger direct message ingestion/sending, comment reply/moderation APIs, and unified inbox/comment surfaces. Continue with identity linking, policy-aware automation/campaign features, and analytics. Do not call the project a complete omnichannel CRM yet.

## Baseline

- Read `AGENTS.md` and the business/product/architecture/permission/status docs before starting a task.
- The repository contains substantial pre-existing uncommitted changes. Preserve them; do not reset or overwrite unrelated edits.
- CRM implementation is the active first vertical slice. Read `BUSINESS_WORKFLOWS.md`, `FEATURE_CATALOG.md`, and `ARCHITECTURAL_DECISIONS.md` before continuing.

## Completed

- Created the first durable documentation set and recorded the repository audit baseline.
- Added CRM schema/migration, public intake, scoped inquiry/lead/follow-up/client APIs, audit events, lead workspace, reviewed browser import/archive recovery, shared client listing, and optional stable project linkage.
- Fixed Demo Workspace sidebar click routing. Normalized demo inquiry/company/date fields and project timestamps to the UI response contract. The Admin Demo screen now displays a clear message when database mode disables local demo controls.
- Verified the sidebar click, inquiry screen, and in-progress project screen in Chrome against the existing development server; no browser runtime errors. TypeScript passed, and focused ESLint had zero errors (three existing Fast Refresh warnings in `TeamDashboardShell.tsx`). Playwright could not start a second Next dev server because the current server held the project lock.
- Moved the dashboard UI to `/dashboard`, retained `/team/*` redirects, added temporary signed-cookie email/password + OTP authentication, and protected dashboard pages plus dashboard API families. The old `/admin` UI route was removed without removing the shared team/user-management backend.
- Added a separate responsive Bookings workspace with a clearly labelled demo feed and a read-only Google Calendar events integration. Setup and its strict booking classification heuristic are documented in `GOOGLE_CALENDAR_BOOKINGS_SETUP.md`.
- Earlier CRM verification: Prisma validation/client generation, TypeScript, targeted ESLint, production build and four Playwright API smoke assertions passed.
- Current dashboard delivery verification: `next typegen`, TypeScript, and focused ESLint passed; direct HTTP smoke checks confirmed redirect/denial without a session, successful credential + OTP session creation, authenticated dashboard access, and a Demo-labelled disconnected bookings feed. Five pre-existing Fast Refresh warnings remain. Browser UI/build checks are pending because the pre-existing dev process holds the `.next` lock and its HMR became unstable after moving the route tree; restart the dev server before those checks. Google OAuth credentials are not configured.
- Fixed WACRM's nested route namespace: `/crm` opens `/crm/dashboard`; sidebar/page links, frontend API calls, callbacks, invitations, webhook URL, and icon use `/crm/...`. Removed the dashboard page-level sign-in redirect. Production build passed; all ten sidebar page routes return 200. `/crm/api/whatsapp/health` resolves but returns 401 without a WACRM session.
- Fixed WACRM's nested document/font setup: the CRM layout no longer nests document tags, CRM Inter font tokens now resolve, and theme bootstrapping runs in the host root layout. Fixed CRM callback path confinement and a WhatsApp handle cleanup regression. Added explicit encryption key format validation without printing secret values.
- Final CRM audit verification: production build passed and includes all ten sidebar routes and CRM API routes; `tsc --noEmit` passed; 156 CRM/WACRM test files passed with 1,678 tests. Production Chromium confirmed the Inter font loaded and was computed on CRM navigation, all ten sidebar routes returned 200, and there were no JavaScript exceptions. No migration was applied.
- The source audit found that the copied CRM's private/no-store cache policy test was excluded and pointed at a nonexistent standalone config. The host Next config now applies `private, no-store` to `/crm/:path*`; its test is active and checks the mounted routes. Production health API is 401 without a WACRM session, invalid webhook signature is 401, the unsafe callback destination stays on `/crm/login`, and the unconfigured cron fails closed with 503.
- Service-role Supabase helpers are now marked `server-only`; focused CRM/WACRM ESLint passes with formatting checks disabled. The host flat config now registers the actual Next plugin and the React Hooks plugin version that defines existing rule suppressions; its stale TanStack restriction was removed.

## In progress / next

- Stage 1 demo foundation now exists: `npm run dev` starts in local demo mode, `.data/ceasiun-demo.json` is the local shared store, `/dashboard/admin-demo` provides reset/import/export/persona controls, and CRM/project/dashboard routes use the demo repository without PostgreSQL.
- Review `DEMO_MODE_AND_INVENTORY.md` for actual module boundaries and verified results before extending the ERP. Demo HR/finance/support records are seed data only; their management flows are not finished.
- Do not apply migrations in follow-up demo tasks. The earlier local CRM migration is already present; this demo work did not connect to that database.

- CRM migration `20261118000000_crm_foundation` is applied locally. Confirm the deployment database target and migration status before applying it in another environment.
- Add PostgreSQL-backed tests for duplicate submissions, conversions, access scope, assignments, follow-ups, and import/archive recovery.
- Move rich client profile CRUD and historical project/document associations to server records; add project assignment scoping.
- Add secure inquiry attachment upload and storage; current contact intake sends file names only.
- Complete calendar persistence/agenda integration, role-specific overview dashboards, client portal, and accounting in roadmap order.

## Decisions and limitations

- WACRM is embedded under the Team dashboard at `/dashboard/customer-operations/*`; the ten-module navigation uses the existing Team shell. Legacy CRM page routes redirect into it while CRM API routes remain mounted.
- CRM access uses an active Team session linked to an existing WACRM profile with the same confirmed email; Team roles cap WACRM account roles. The Team `emailVerified` flag is not a gate because Team account provisioning does not send verification email. Demo-auth-only users are not bridged. An authenticated Team user can accept a valid CRM invite; an identity is created only so the existing RLS/RPC stack can represent that Team actor.
- Corrected the Customer Operations access error caused by the unreachable Team email-verification requirement. TypeScript validation passed after this change; the confirmed WACRM email and account/role checks remain required.
- Users without a WACRM profile must be invited to the intended CRM account and accept the invitation under their Team session; the access error now explains that onboarding step. The target account cannot be inferred safely from a Team email.
- Began the user's requested full move off Supabase Auth/data and onto Better Auth + Prisma/PostgreSQL. Prisma models now cover the 36 WACRM business tables; Supabase profiles/auth identities/invitations are excluded. Additive migration `20261120170000_wacrm_prisma_schema` has been applied to the configured PostgreSQL database `ceasiunAuth`; the user clarified Neon may be a later deployment target.
- Source WACRM has two accounts and two auth profiles, with zero matching active Team user emails; only one pipeline and five stages contain business data. No source rows were copied. Importer `scripts/migrate-wacrm-data-to-prisma.mjs` currently plans one shared Team CRM workspace and remaps non-null legacy user references to the active Team Super Admin. Automatic review rejected the transfer because it changes account and record ownership. Ask the user to approve that mapping or choose another before running it. Do not bypass the rejection.
- Still required: convert CRM data/API/UI/realtime/storage calls from Supabase to Prisma-backed Team APIs, implement Team-cookie auth and Team-role authorization across modules, complete the data import, and remove Supabase runtime dependencies. Schema generation/validation, importer syntax check, and `npx tsc --noEmit` passed.
- Invitation previews remain public by high-entropy token; redemption is Team-authenticated. Direct browser Supabase requests use a short-lived host authorization check, while open realtime subscriptions can remain active for up to the four-minute heartbeat interval after Team access changes.
- CRM profile email is read-only and CRM password/session controls use Better Auth, keeping security settings attached to the Team identity. Display name and avatar remain WACRM profile data.
- Team password recovery now uses Better Auth and the existing Nodemailer sender; configure `NODEMAILER_EMAIL` and `NODEMAILER_PW` for email delivery. These variables were absent from the local env files during this pass.
- No Supabase migration was applied during this integration. Existing WACRM schema/RLS/RPC behavior is reused.
- Final source verification passed: production build, TypeScript, focused ESLint, and 1,687 tests across 158 CRM/WACRM files. Live Supabase/Meta behavior and password reset email delivery remain unverified; the local env files lack `NODEMAILER_EMAIL` and `NODEMAILER_PW`.

- Keep the existing Next.js, Better Auth, Prisma, and PostgreSQL stack.
- Treat demo samples as non-production fixtures. Preserve user-created browser data through explicit review/import.
- The local `ceasiunAuth` database reports all five migrations applied. Production database state remains unverified.
- Browser tests printed all four passing assertions, but the Playwright/Next server process remained alive afterward and was stopped manually before the runner printed its final summary.
- Final production build passed. Demo repository tests passed (2/2), CRM/demo Playwright checks passed (18/18 desktop/mobile), and focused ESLint on new demo files reported no errors. A prior full-repository lint scan found 24,907 findings (24,817 errors and 90 warnings), mostly formatting; the full count was not rerun after formatting new files. Broad invoice UI tests timed out on the existing `/en` route. See `DEMO_MODE_AND_INVENTORY.md` for details.
- WACRM pages are open without a page-level login redirect, but its account-backed APIs retain their existing authentication/authorization. Health and other account-scoped data require a WACRM Supabase session.
- Historical environment note (superseded 2026-11-24): at the time this earlier handoff was written, encryption and worker secrets were absent/invalid. `.env.local` now contains fresh local internal secrets, but no Meta-issued App ID or production hostname exists yet. CRM account APIs remain protected; external integrations still need explicit credentials and deployment configuration. The last successful npm audit reported 20 advisories requiring major-version changes; a fresh audit could not reach the registry.

## Current WACRM handoff (2026-11-20)

The approved ownership decision is one shared CRM workspace owned by the active Team Super Admin. Six business rows were imported successfully (one pipeline, five stages); old Supabase auth/profile/account identities and invitation records were excluded. WACRM schema migration is applied to the PostgreSQL database currently configured by `DATABASE_URL`; the configured target was local `ceasiunAuth`, not Neon. Do not print or change `.env` secrets.

The Team Better Auth cookie and role ceiling now gate the WACRM Prisma API. Legacy login/signup/password recovery routes lead to Team `/auth`; WACRM profile reads map to active Team users and own profile name/avatar writes update Better Auth's Team user. `npx tsc --noEmit` and `npx prisma validate` passed after these changes.

Remaining work before claiming the integration complete: implement the CRM RPC equivalents in Prisma (currently an explicit unsupported response), add the Prisma-backed CRM object storage route/model and replace the WhatsApp webhook's Supabase storage/data client, convert invitation/admin routines that still call Supabase, add/review relational constraints and indexes, then verify key CRM flows against the current PostgreSQL database. No production/Neon migration or live WhatsApp provider test has been performed.

## WACRM continuation handoff (2026-11-20)

Current verified state: Better Auth Team cookie gates the shared workspace; Team roles determine CRM access. The approved importer transferred six business rows (one pipeline/five stages), excluding legacy CRM auth identities. `wacrm_storage_objects` and core CRM uniqueness/performance indexes were added via Prisma migrations and applied to the local PostgreSQL database. WACRM WhatsApp webhook/config paths now use the Prisma-backed system data client; media uploads and inbound mirrors write database bytes and use signed expiring links. CRM invitation and member mutation endpoints are retired in favor of Team user management.

Latest checks passed: `npx tsc --noEmit`, `npx prisma validate`, `npx prisma migrate status` (8 migrations applied), and `npm run build`.

Historical handoff note superseded on 2026-11-24: the `dashboard_overview` RPC is served through the protected Prisma RPC allowlist and its account-scoped PostgreSQL function; relation embeds used by current CRM call sites have been added to the Prisma compatibility adapter. Continue adding explicit account-scoped relation support only when an actual CRM call site requires it. Still required for the original full scope: audit business flows against live PostgreSQL, review the complete FK set, and verify deployed Meta webhook/media behavior. Supabase-style fluent syntax and type imports remain for transition compatibility, but calls route through Better Auth-protected Prisma; do not reintroduce Supabase runtime auth/data clients.

## Current WACRM status (updated 2026-11-20)

This section supersedes earlier WACRM continuation notes above where they describe linked Supabase auth profiles, invitations, or unimplemented Prisma RPC/data operations. The user approved one shared CRM workspace owned by Team Super Admin; one pipeline and five stages were imported. Legacy Supabase CRM auth identities and invitation records were discarded. The configured database remains local PostgreSQL `ceasiunAuth`; no Neon/production migration was done.

Better Auth Team session + Team role ceiling gate the Prisma data and storage APIs. CRM login/recovery screens use Team `/auth`; profile/roster identity comes from active Team users. Team user management is the sole member/role management surface; CRM invitations, removal, and role mutation are retired. Supabase-style client method names remain as a compatibility adapter only: auth/session methods proxy to Better Auth, and data/RPC/storage calls use protected Prisma endpoints. Type-only Supabase package references are not runtime auth.

WACRM schema relation metadata and foreign keys are in place. The database has 11 applied migrations; dashboard overview was verified against PostgreSQL and returned its expected response keys. Storage uses PostgreSQL byte records and signed links. Current verification: Prisma validate/generate/status, TypeScript, and production build all pass. No automated tests were added/run for this continuation. Live Meta webhook, WhatsApp media round trip, production or Neon deployment, and real-user browser access remain unverified. Check `.env` presence without printing secrets before changing DB targets.

# Current omnichannel continuation (2026-11-22)

Inbox conversations can now open the pipeline deal form with the active contact and conversation prefilled. The form allows selecting a conversation for the selected contact and saves the nullable `conversation_id` relation. The Prisma adapter validates that this conversation is owned by the same account and contact on inserts and updates. The schema already had the relation, so no migration was needed.

Verification for this slice: 3 focused authorization tests passed, `npx.cmd tsc --noEmit` passed, and `npm.cmd run build` passed. Focused ESLint for the changed UI/test files found 0 errors and 1 existing missing dependency warning in `message-thread.tsx`. The adapter has 3 existing lint findings outside this change. Live Meta interaction is not verified. Six files are involved in this slice; the test file is 42 lines. The files contain 6,316 lines total, including prior code, so this is not a count of newly written lines.

Next: verify the prefilling and saving flow in an authenticated CRM session, continue remaining workflow/analytics/campaign gaps, and keep Meta live behavior marked unverified until configured credentials and test assets are available. The full CRM is not complete; overall progress is approximately 52%.

## WACRM error repair handoff (2026-11-21)

The user reported list failures in Notifications, Automations, Flows, and Templates, a React key warning in API Keys, and UI states that surfaced poorly. The shared Prisma adapter was passing `{ sort: "asc" | "desc" }` to scalar `orderBy` fields; the generated Prisma client requires the `SortOrder` string. This has been corrected centrally. API-key rich text children are normalized to keyed React children. Templates, flows, automations, and notifications now show clearer retry states and avoid exposing raw query details in the page. AI settings show a correct loading label, and the AI Agent tabs wrap on narrow screens.

Verification completed: `npx tsc --noEmit` and `npm.cmd run build` passed, and focused ESLint passed for the seven touched UI files. Linting the shared adapter still reports three existing findings elsewhere in the file (two `any` types and one `prefer-const`). No tests, migrations, browser session, or live provider operations were run. Do not expose/change `.env` secrets. Browser UI and live WhatsApp/Meta behavior still need real session/integration verification; do not call the entire CRM production-ready based on a successful local build.

## Omnichannel CRM continuation (updated 2026-11-21)

Instagram and Messenger text/postback events now create channel-scoped contacts, identities, conversations, and messages. Social text replies route through the connected Meta account with agent authorization, rate limiting, token/permission checks, an idempotency key, and a conservative 24-hour customer-service window. Social threads are filtered/labeled in the shared inbox and expose only text composition. Incoming media archival was added in the continuation below. Additive migration `20261121140000_meta_conversations` was applied to local `ceasiunAuth`; `npx prisma migrate status` reports 16 migrations and a current schema. Do not target production/Neon.

Focused webhook/OAuth/comment/social-message/send-validation tests passed; see the latest continuation below for current counts. `npm run build` passed and included the social message route and webhook endpoints. No live Meta connection exists in local configuration: app ID/callback are missing and the encryption-key format is invalid.

### Social comment operations continuation (2026-11-21)

Added connection-scoped contact identities and social comments, with exact platform identity linking between a commenter and an existing contact. Added `/crm/comments`, account-scoped list/action APIs, and public reply, hide/unhide, delete, and local resolve actions for Instagram and Facebook Page comments. Actions verify source connection, granted channel permissions, and token expiry. A durable action record captures actor, request key, operation and result; ambiguous external outcomes are left pending and are never automatically replayed. Added migrations `20261121150000_meta_comment_management`, `20261121160000_meta_comment_actions`, and `20261121170000_meta_comment_action_actor`; local `ceasiunAuth` now has 19 applied migrations and is current.

### Social message receipt reconciliation continuation (2026-11-21)

Added durable processing for delivery/read receipts and outbound message echoes. Delivery events match outgoing message IDs; read watermarks mark prior outgoing messages read; statuses only advance. Receipt identity is connection-scoped and validated in the correct direction (business sender for delivery/echo, customer sender for read). Echo reconciliation attaches a provider ID to a pending send only when there is exactly one recent exact-text match. The HTTP send response now preserves an already delivered/read status if webhook processing wins the race. Added parser coverage for delivery/read event classification.

Verification: all Meta integration tests (32 passed), TypeScript, focused ESLint (zero errors), and production build passed. The build includes `/crm/comments`, both comment APIs, social message send, and webhook/cron routes. No live Meta delivery is configured. Next: safe social media archive/send, eligible private comment replies and historical sync, stuck-action recovery, channel-aware automation/campaigns, and analytics.

### Incoming social media archive continuation (2026-11-21)

Incoming Instagram and Messenger image, video, audio, and common document attachments now normalize as message items. The processor fetches only HTTPS Meta CDN URLs, refuses redirects and unsupported MIME types, caps messages at ten attachments and 16 MB total, and writes bytes to account-scoped private `chat-media` storage. Messages reference the authenticated Prisma storage route; multi-attachment messages render as consecutive media bubbles under the original message timestamp. Failures preserve an unavailable attachment bubble without exposing remote media URLs or access tokens. Outbound social media is still not implemented.

Verification: 39 Meta tests passed, TypeScript passed, focused ESLint passed, and production build passed. No schema change was needed. Live Meta media transfer remains to be verified.

## Auth maintenance switch (2026-12-12)

The user requested authentication enabled again. NEXT_PUBLIC_AUTH_ENABLED=true is now set in local .env and .env.example; Wrangler already had it set to true. The switch remains available: set false to show the maintenance screen and block private auth routes/APIs. Restart/rebuild Next after toggling. OTP delivery still depends on a valid Resend API key and verified sender.
