# Project Status

## Cloudflare Worker startup and runtime fixes (2026-12-15)

- Cloudflare rejected the normal bundled Worker with startup error `10021`. A narrow Wrangler no-bundle module graph keeps OpenNext's dynamically imported handler out of startup. The user deployed Worker `ceasiun`, version `aae095f1-5534-4da3-b8a3-3cbf7f45e874` (14 modules / 41,194.08 KiB; startup 20 ms). Cloudflare logs then showed `ceasiun.com` and `workers.dev` requests failing because the generated handler imported Next's `yoga.wasm?module` and `resvg.wasm?module` using absolute Windows paths. Local Worker preview also exposed the generated bundle's missing ESM `require` bridge. Added `scripts/patch-worker-wasm-imports.mjs` to normalize those imports and initialize `createRequire` for the lazy handler; wired it into the OpenNext preview/deploy build scripts. A fresh `npm run preview` returned HTTP 200 for `/` and `/team`. This fix has **not** been deployed; the production Worker still needs a release. See [Cloudflare Workers/OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md#startup-mitigation-recorded-2026-12-15).

## Role-based subdomain portals documented (2026-12-15)

- Recorded the agreed central `/auth` flow, role-specific portal roots, shared Better Auth session requirements, Cloudflare manual setup, implementation/verification checklist, and unresolved domain/Affiliate decisions in [SUBDOMAIN_PORTAL_PLAN.md](architecture/SUBDOMAIN_PORTAL_PLAN.md). Planning documentation only; no app, auth, DNS, Worker, database, or production configuration was changed.

## Client Testimonials viewport fit (2026-12-15)

- Constrained the testimonial section to the viewport below the fixed header while retaining the shared FAQ-matched outer padding. Combined all reviews into one continuous marquee row and gave each card a taller, unclipped layout with its quote and author footer kept distinct. Static diff review only; browser visual QA and tests were not run.

## What You Get mockup height protection (2026-12-15)

- Kept the shared FAQ-matched top/bottom padding and horizontal width. Increased the main mockup viewport's minimum height to `clamp(25rem, 48vh, 34rem)` and prevented its tab deck from shrinking; the section can grow vertically when needed. Static diff review only; browser visual QA and tests were not run.

## Footer brand lockup (2026-12-15)

- Placed the footer logo and Ceasiun wordmark in one responsive horizontal lockup, aligned like the site header. The footer description and office details remain below it. Static diff review only; browser visual QA and tests were not run.

## Homepage section padding alignment (2026-12-15)

- Applied the FAQ section's responsive top/bottom padding token to all homepage content sections, including What You Get and Selected Work. Their viewport-fitted heights and the separate hero layout remain intact. Static diff review only; browser visual QA and tests were not run.

## Client Guides, FAQ and Process heading polish (2026-12-15)

- Removed the decorative side rules from the Client Guides eyebrow and its top “View all articles” link; the bottom “Browse all articles” action has a bordered button treatment. FAQ keeps “Frequently Asked” static and rotates “Questions” / “Queries” in the shared cyan tile. Process uses the shorter “A considered” + “approach” / “process” heading. FAQ tile sizing matches the Selected Work heading. Static diff review only; browser visual QA and tests were not run.

## Homepage rotating heading system (2026-12-15)

- Homepage section headings now end with one rotating word in the shared cyan tile, including FAQ and the final CTA. Existing dynamic headings were adjusted to rotate a single final word; all tiles use the same font inheritance, padding and radius as Selected Work. The site footer is unchanged. Static diff review only; browser visual QA and tests were not run.

## Selected Work compact card grid (2026-12-15)

- Presents the four selected case studies in a centered 2×2 compact card grid with a visual preview, category, title and short outcome. The card grid is sized for the section viewport and links directly to each existing case study. Static diff review only; browser visual QA and tests were not run.

## What You Get viewport spacing correction (2026-12-15)

- Preserved the existing benefits slider and visual treatment while reducing only this fixed-height section's outer padding and intro-to-showcase gap. The slide/mockup now retains more of the viewport height; content and interactions are unchanged. Static diff review only; browser visual QA and tests were not run.

## Selected Work viewport refresh (2026-12-15)

- Kept the Selected Work eyebrow, rotating headline and description unchanged. Reorganized the featured case study and three supporting studies into a compact split showcase: featured story and visual on the left, three direct-link case studies on the right, and the all-case-studies link beneath them. Desktop and mobile layouts are constrained to the available viewport; mobile uses a compact stacked feature plus two-column study tiles. No case-study data or routes changed.
- Static diff review only; browser visual QA and tests were not run.

## Homepage section vertical rhythm (2026-12-14)

- Added shared spacing tokens based on Global Trust Network: eyebrow→heading 1.25rem, heading→description 1.5rem, intro→main content 4rem, and consistent responsive section padding. Applied to audience, trust, solutions, work, benefits, services, process, Why Ceasiun, engagement, testimonials, FAQ, insights and final CTA. Right-aligned Services keeps its layout while using the same text-stack spacing.
- Short viewport heights use a tighter shared responsive scale. Static diff review only; browser visual QA and tests were not run.

## Footer office map and address (2026-12-14)

- Replaced the service-name tagline beneath the footer brand with a compact embedded map and a Google Maps-linked Karachi office address, using the address already published on the Contact page. The separate Services navigation column remains.
- Static diff review only; no browser visual QA or tests were run.

## Homepage spacing refinements (2026-12-14)

- Removed flanking lines from the Services and Client Testimonials eyebrow labels. Added vertical space to Why Ceasiun and What You Get; reduced How We Engage's section, intro and content spacing. What You Get's dynamic headline is centered, can wrap cleanly, and reserves a stable width for its rotating phrase to avoid visual jitter.
- Static diff review only; no browser visual QA or tests were run.

## Homepage heading scale (2026-12-14)

- Standardized homepage section `h2` font sizes to the Who We Work With reference (`clamp(2rem, 4vw, 3rem)`) and normalized section eyebrow labels to the Global Trust Network mono, uppercase, cyan style. The hero `h1` remains separate.
- Static diff review only; no browser visual QA or tests were run.

## Why Ceasiun intro spacing (2026-12-14)

- Set the section description to the site's muted grey and opened up spacing between the eyebrow, rotating headline, description and bento grid. Kept the copy and card content intact.
- Static diff review only; no browser visual QA or tests were run.

## Why Ceasiun mockup fit correction (2026-12-14)

- Removed the fixed-height clipping behavior from the six-reason bento section. Mockup containers now size to their contents, visuals no longer get clipped by the 100px viewport, and vertical gaps between copy and mockups are reduced. The section uses content height instead of leaving unused viewport space; responsive layouts remain natural-flowing.
- Static source/diff review only; browser visual QA and tests were not run. Graphify update remains blocked by Windows access denied on the global Git ignore file.

## Why Ceasiun section refresh (2026-12-14)

- The “Six reasons to choose” heading now rotates its final phrase in the existing cyan brand tile. Reworked the six reasons into a compact three-by-two bento matrix with the existing custom mini visuals and concise supporting copy, replacing the oversized uneven grid. Desktop uses the available viewport height; tablet and mobile switch to responsive two/one-column layouts that can scroll naturally. No new dependency or backend behavior.
- Static source and whitespace review only; browser visual QA and tests were not run. Graphify update remains blocked by Windows access denied on the global Git ignore file.

## What You Get section refresh (2026-12-14)

- Replaced the tall benefit cards with a viewport-fitted five-slide carousel (the E-commerce tab and mockup were removed at the owner's request). Each remaining benefit and compact visual fits together without the component growing into multiple screen heights. Clearly labelled tabs sit above the active slide. Auto-advance is timed to each mockup's visual sequence, loops through the five remaining benefits, and pauses while the user hovers or keyboard-focuses the deck; it runs only while visible and pauses for reduced-motion preference. No pause/play control is shown. The separate “Explore the benefits”/Previous/Next footer row is removed. Supporting copy is concise while retaining key details. The eyebrow, rotating headline, grey intro, and dark/teal theme remain unchanged. No dependency or service behavior.
- Static source review only; tests and browser visual QA were not run. Graphify update was blocked by Windows access denied on the global Git ignore file.

## Who We Work With section refresh (2026-12-14)

- Replaced the audience sidebar and per-category journey/timeline panel with a responsive, open five-column audience layout. It keeps the existing heading, rotating phrase, grey description, audience names, and taglines; removes the concept/MVP/go-live-style step content. Teal icon treatments and subtle reduced-motion-aware entrance/hover motion follow the existing dark site theme. No new dependency or backend behavior.
- Static review only; no tests or browser visual check were run.

## Testimonial LinkedIn avatar sources (2026-12-14)

- Homepage marquee testimonial records support an optional direct LinkedIn CDN avatar URL; the card uses the remote URL directly and falls back to initials if it fails. No image files were downloaded or added.
- Added sources for Liyas Thomas (the direct URL supplied in chat) and Simo Lemhandez (public LinkedIn CDN image URL). The other 12 names still use initials because exact direct LinkedIn photo URLs could not be verified from accessible public results; profile URLs are not image URLs.
- LinkedIn CDN image URLs may rotate or expire, so direct hotlinks are not guaranteed to stay current. No browser-side LinkedIn profile session was available to extract the remaining image `src` values.

## Git commit environment and Cloudflare deployment contract (2026-12-14)

- Git identity is configured and `git status` works, but this execution environment cannot write repository metadata under `.git` (a prior index update failed with Permission denied creating `.git/index.lock`). This workspace also has many unrelated modified/untracked files, including `.env`; do not stage or commit all changes together. The global Git ignore read denial causes status warnings but is not itself a commit failure.
- Added `docs/DEPLOYMENT_TARGET.md`: Cloudflare Workers via OpenNext is the standing production target; check adapter/runtime/bindings compatibility before adding features and verify using Workers preview when feasible.

## RBAC and affiliate foundation (2026-12-14)

- Added nullable application-level `primaryRole` and `teamDesignation` fields separate from Better Auth's legacy `role`; existing accounts are deliberately left unclassified instead of bulk-converted to TEAM. Bootstrap admin resolves to SUPER_ADMIN and legacy client accounts resolve to CLIENT.
- Added organization linkage on team projects, team and project-scoped client assignments, affiliate profile/referral/commission models, an additive migration, Better Auth server-only fields, role constants/resolution, role-based redirects and a database-backed affiliate dashboard. Removed the demo-account list artifact after the owner narrowed scope; no users were created.
- Team designations are MANAGER, GRAPHIC_DESIGNER, WEB_DEVELOPER, MARKETER and SEO_SPECIALIST. Client Admin/Member is stored on project-specific client membership. Super Admin and Affiliate Marketer have no subrole.
- Applied `20261213120000_password_history` and `20261214160000_rbac_affiliate_foundation` to Neon using `prisma migrate deploy`; subsequent `prisma migrate status` reports the database up to date. No user/account records were created.
- Remaining: wire role selection into authorized user provisioning, enforce project/client membership boundaries in every project API, add referral attribution and authorized commission-management endpoints/auditing, and add authorization tests. Account seeding remains out of scope per owner clarification.
- Prisma validation/generation and `npx tsc --noEmit` pass. Graphify update remains blocked by Windows permission denial on the global Git ignore file.

## RBAC user provisioning wiring (2026-12-14)

- The existing seven-step User Management create form now submits the primary role and selected team/client designation; the user-management server gate now requires the protected Super Admin identity. Provisioning writes the primary role/designation to the new User and UserProfile record; affiliate accounts receive a unique AffiliateProfile. Better Auth's privileged `admin` role is no longer granted from this form.
- Professional profile fields are accepted and persisted, and the resume PDF is included in private file validation/storage. Client project selection/assignment UI and access filtering are still incomplete.
- Cloudflare R2 is not enabled for the connected account: Wrangler returned Cloudflare API error 10042 (“Please enable R2 through the Cloudflare Dashboard”). No private-file R2 bucket or binding was created; existing uploads remain encrypted in PostgreSQL until R2 is enabled and migration/wiring is completed.
- TypeScript passes. No user was created and no file was uploaded as part of verification.

## Client project access and R2 private uploads (2026-12-14)

- The User Management form fetches projects for the selected organization and lets the Super Admin select project(s) and set CLIENT_ADMIN/CLIENT_MEMBER at the project membership. The create API validates each selected project belongs to that organization before writing `ProjectClientMembership` rows. Client portal project queries are now based on those rows. Team project API now scopes TEAM list results and status updates to assigned records, and refuses project creation by non-manager team designations. Client accounts are denied from the internal team project API.
- R2 was activated by the owner. Created Standard bucket `ceasiun-private-user-files`, bound it as `CEASIUN_PRIVATE_FILES`, and generated Worker types. New account-create uploads and profile file replacement write AES-GCM-encrypted objects to private R2; DB rows store only metadata and object keys. Authenticated Super Admin file reads decrypt from R2. Legacy database-encrypted files remain readable; they have not been bulk migrated.
- Additive `20261214170000_private_files_r2` migration is applied to Neon; `prisma migrate status` reports 49 migrations and database up to date. Prisma validation/generation and TypeScript pass. Focused ESLint passes after formatting. Production build is blocked by unavailable Google Fonts fetches; actual browser upload/preview, client cross-project denial, and Cloudflare Worker preview are still unverified.

## Removed Demo Workspace dashboard section (2026-12-14)

- Removed the Demo Workspace dashboard page, sidebar entry, and route-specific shell state/navigation. The default `/dashboard` demo overview is restored. Local demo storage/control API remains for CRM workflows and E2E fixture setup.
- `next typegen` and `npx tsc --noEmit` pass. Focused ESLint reports zero errors with existing warnings. Graphify update was attempted but Windows denied access to the global Git ignore file (`C:\Users\Hammad\.config\git\ignore`).

## Dashboard sign-out confirmation flow (2026-12-14)

- Sidebar sign-out now opens a blurred confirmation dialog with Cancel/close and Sign out options. Confirming shows a disabled signing state and progress indicator while Better Auth revokes the session and expires auth cookies; then a success state appears before navigating to sign-in. Failures stay in the dialog with a retry action.
- TypeScript passes. Focused ESLint reports no errors; existing warnings remain.

## Sign-in OTP paste and redirect feedback (2026-12-14)

- OTP paste now strips formatting before applying the six-digit limit, avoiding native `maxLength` cutting a formatted code before sanitization.
- After credentials/OTP verification succeeds, sign-in shows a full-screen branded “Opening your workspace” state while Next navigates to the protected destination. Verification failures continue to show the inline error and restore the form.

## Password reuse policy (2026-12-13)

- Reset via a valid email link permits reuse of an old password. Authenticated password changes reject the active password and the last 10 historical passwords for all accounts except the bootstrap Super Admin. The same check is enforced in the Better Auth change-password handler and forced first-login API.
- An additive PostgreSQL migration adds hashed-only password history. A database trigger records the previous credential hash atomically with every password update and keeps only the most recent 10 entries. Plaintext passwords are never stored; history supports reuse detection, not recovering old password text.
- Migration is authored but not applied to the configured Neon database; `prisma migrate status` could not establish a schema-engine connection. Password changes fail closed if history cannot be checked; apply this migration before enabling the updated password-change flow.
- Prisma schema validation, generated Prisma Client, TypeScript, and focused ESLint pass. OpenNext/Workers preview and database migration application remain pending.

## Dashboard sign-out and route authorization (2026-12-13)

- Dashboard and Client portal sign-out now wait for Better Auth sign-out to succeed before leaving the page. Better Auth revokes the current server session and expires its session/cache cookies; the browser then performs a full navigation to `/auth`.
- Internal dashboard server layout and shared API access helper now allow only authenticated, active, OTP-enabled `admin`/`user` roles, while enforcing the forced-password-change gate. Client remains limited to its dedicated portal. TypeScript passes; focused ESLint has no errors (existing warnings remain).

## Client account onboarding and session policy (2026-12-13)

- Super Admin can create a Client account with an initial password and link it to an existing or newly created client organization. Client is a backend Better Auth account role with no admin permissions; other business-role labels remain UI-only.
- A Client's first verified sign-in requires the current temporary password and a new password before access; there is no skip option. The bootstrap Super Admin bypasses this flow, and bootstrap provisioning clears any stale forced-change flag.
- Client accounts are routed to `/client-portal` before internal dashboard providers mount. The portal reads only organization-linked shared project status; internal CRM/team APIs remain restricted. Session refresh is disabled and all sessions have a hard 24-hour maximum.
- Existing data schema suffices; no migration was added. Client finance/documents and broader portal workflows remain incomplete. TypeScript and focused ESLint pass. A one-off attempt to clear an already stored bootstrap flag could not run because the ad-hoc Node runner could not resolve the generated Prisma module; application guards bypass the flag for `isBootstrapAdmin`, and bootstrap provisioning clears it.

## Production authentication rebuild (2026-12-12)

- Auth UI follow-up: desktop login split is evenly 50/50. Back from OTP returns to credentials while retaining entered email and password; Back from the initial credentials step retains the existing browser-history/home behavior. The floating CZN chat widget now mounts only in the public website layout, so it is absent from auth and dashboard route groups.
- Auth email validation: uppercase ASCII letters in the work-email field show the inline red hint “Use small letters in your email.” and disable Continue. Submission also guards this condition and passes the entered lowercase email without silently normalizing capitals.
- Forced password-change flow: `/auth/change-password` is a dynamic server route requiring an active session, enabled OTP, and `mustChangePassword=true`; otherwise it redirects to `/auth` or `/dashboard`. Its API independently returns 401/403 unless that same forced-change state applies, then validates the current password. The UI is one centered form card, with independent show/hide toggles for all three password fields and the shared auth primary-color palette; it remains constrained to 100dvh with overflow hidden and compact short-height/mobile styles.
- Login OTP policy: six-digit sign-in code expires after 15 minutes and resends reuse the same challenge-scoped OTP, stored encrypted with Better Auth's secret and deleted after successful verification or challenge expiry. A challenge-level backend cooldown and Better Auth's IP rate limit both enforce one resend per 60 seconds; the UI timer matches. Existing 3-attempt OTP checks and 5-failure account lockout remain active.
- Branded login OTP email: Resend template alias `verification-code-1` was updated in place, preserving its design while changing the static `000000` sample to `{{{OTP}}}`, setting the visible expiry to 15 minutes, and publishing the new version. The app sends OTP messages through that template (`RESEND_AUTH_TEMPLATE_ID` configured locally and in Wrangler). A separate `ceasiun-password-reset-1` template now reuses the grid/card/logo style with a linked reset CTA and safe-ignore guidance; it is published with a `RESET_URL` variable and wired via `RESEND_RESET_TEMPLATE_ID` locally and in Wrangler.
- Template delivery fix: local `.env` had `RESEND_AUTH_TEMPLATE_ID` concatenated onto the preceding `CLAUDE_API` line, so dotenv never loaded the template setting and OTPs silently used the generic inline email. The variable is now on its own line, and OTP delivery fails clearly if the Resend template ID is missing instead of silently sending the wrong design. Restart the local Next server after this `.env` correction.
- Resend follow-up: owner added the API key and sender to `.env` (not `.env.local`); the running local app recognizes both. Authenticated `GET /domains` succeeded and the sender domain is verified. Before template integration, a one-time auth-delivery test email to the configured bootstrap Gmail was accepted by Resend (`POST /emails` HTTP 200 with a message ID). The saved template has since been wired into OTP delivery.
- Local auth latency / OTP diagnosis: the form is async; local warm synthetic invalid-login requests took about 2.1–2.7s (cold Next compilation took longer). Better Auth scrypt verify measured about 86ms, so password hashing is not the multi-second bottleneck. Local auth still queries the remote Neon database, and sign-in then performs OTP persistence and waits for the email provider. Rate limiting remains enabled but uses process memory in local development; production stays database-backed. The original OTP failure came from missing `RESEND_FROM_EMAIL` and a legacy key that previously returned HTTP 401. The OTP route now fails fast with 503 when required mail configuration is absent instead of Better Auth logging the send error and returning 200. Current Resend credentials/domain have since been verified and a test message accepted.
- Auth submit interaction: redesigned the workspace sign-in/OTP submit button with a teal gradient, tactile hover/press/focus feedback, a dedicated icon capsule, and a continuously rotating loader plus clear in-progress label. The button stays full-size while busy and remains disabled to prevent duplicate submissions.
- Auth brand detail: the left-side wordmark now reads “CEASIUN” in all caps, with its green trailing dot removed.
- Auth page disclosure/navigation refinement: removed the two-step verification notice, moved “Secure client access” into its footer position, left the top-right area empty, and changed the return link to a bordered “Back” button. The button uses browser history when available and falls back to `/` for a fresh/direct tab. TypeScript passes; local `/auth` responds 200 with old copy absent and new footer/label present.
- Login form autofill correction (2026-12-12): app state for email/password remains empty; browser autocomplete is disabled at form and field level; each credential input stays read-only until first focus and is cleared when activated. Email placeholder now asks the user to enter their email. Local `/auth` response verified HTTP 200, autocomplete off, both fields initially read-only, and no demo email in rendered page. TypeScript passes; focused ESLint has no errors (existing image warnings remain).
- Auth visual refresh (2026-12-12): matched the login surface to the landing page’s near-black/teal palette, Space Grotesk/Manrope typography, and technical grid treatment. The layout is constrained to `100dvh`, document scrolling is disabled only on this page, and the mobile brand panel collapses to preserve form height. Retains the animated-dot Canvas background with reduced-motion support and the existing password → email OTP flow; public signup/social login remain absent. TypeScript and local HTTP verification are pending after these final CSS adjustments.

- Account category is now limited to Better Auth `admin` and `user`. Business/team role names remain visible as UI-only planning fields; create/update APIs ignore them and do not create client memberships, organizations, or role-specific profile data. Existing tables/columns are preserved. The additive `20261212110000_auth_account_categories` migration is applied in Neon; the existing bootstrap account is verified, active, email-verified, hashed-password-backed, and forced to change password. Better Auth email OTP mode intentionally stores no TOTP factor row.
- Deployment diagnosis: `c8d087c` (“claude ui update”, Nov 29) changed UI and added Leaflet/types; it did not change OpenNext/Wrangler configuration. `5408915` changed the Worker name to `ceasiun`. Current Windows build was blocked by Google Fonts fetch/network and OpenNext's Windows limitation. A WSL Node 22.24.0 environment was prepared, but the isolated copy disappeared during npm install, so no Linux/OpenNext build or preview is verified. `npm ci` also exposed a package-lock mismatch (`diff@9.0.0` missing from lock resolution); resolve this before clean builds.
- Resend is not production-ready: the existing API key returned HTTP 401 and no sender address is configured. Wrangler secret list was empty at inspection. Do not deploy auth until a valid Resend key and verified sender are available. Worker secret setup and production deployment remain outstanding.

- Replaced demo authentication with Better Auth 1.7.18 backed by Prisma 7.10.1 and Neon. Public registration/passwordless sign-in are disabled; sign-in requires active, email-verified, OTP-2FA-enabled accounts. Sessions are short-lived, remember-me is disabled, password reset/change requires at least 8 characters plus a capital letter, number, and symbol (maximum 128), and provisioned users must change their initial password.
- Added Resend delivery using the provider's HTTP API, admin-managed user creation with optional independent verification, a one-time environment-backed Super Admin bootstrap, and database-backed rate limiting. No demo authentication endpoints remain.
- Applied and verified the project's baseline plus the two Better Auth migrations on the previously empty Neon database. Bootstrap Super Admin is verified, active, OTP-enabled, forced to change password, and stored with a password hash. No plaintext credential was written to source or logged.
- Enabled auth in the production Wrangler configuration. Runtime mail still requires `RESEND_FROM_EMAIL` and a valid `RESEND_API`/`RESEND_API_KEY` secret; production Worker secret presence and live mail/OTP flow remain unverified. Do not deploy until those are configured and a Worker preview passes.
- Verification: Prisma schema validation passed; focused ESLint passed. `npx tsc --noEmit` reports one unrelated existing error in `src/app/(website)/page.tsx` (missing `active` property). Next and OpenNext builds stop because this environment cannot fetch existing Google Fonts. OpenNext reports Windows compatibility caveat; no deployment occurred. Full authenticated browser verification remains outstanding.

## Cloudflare/OpenNext technical contract (2026-11-25)

- Canonical compatibility rules are in [Cloudflare Workers and OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md). Current locked versions: Next.js 16.4.5, OpenNext Cloudflare 1.20.18, Wrangler 4.168.0, Prisma 7.10.1, Prisma Neon adapter 7.10.1. Runtime is Cloudflare Workers using Next's Node runtime and Workers' partial Node.js compatibility; do not add Next Edge runtime routes.
- Configured bindings in `wrangler.jsonc`: `ASSETS` for OpenNext assets and `BROWSER` for Browser Run. No D1/R2/KV/DO/Queues/Workflows/Hyperdrive/cache/Images binding is configured. PostgreSQL on Neon remains primary; runtime uses PrismaNeon and `DATABASE_URL_POOLED`; production secret presence has not been verified.
- OpenNext bundling was blocked on this Windows host by symlink `EPERM`; Linux/WSL build and Workers preview remain required. No deployment was performed. Existing root Middleware and `src/app/crm/icon.tsx` Edge route are version-sensitive findings, not newly verified guarantees.

## Neon PostgreSQL runtime connection (2026-11-25)

- The Prisma runtime now uses `@prisma/adapter-neon` with `DATABASE_URL_POOLED`; `prisma7.config.ts` continues to read direct `DATABASE_URL`. Removed the stale localhost `DATABASE_URL` line from `.env`, keeping the direct and pooled Neon values.
- Verified a read-only `SELECT 1` over the pooled Neon endpoint and `npm run build`. No schema migrations or Cloudflare deployment were run.
- Cloudflare Worker secrets could not be inspected because Wrangler has no `CLOUDFLARE_API_TOKEN` in this environment. Production runtime connectivity is not yet verified.

## Cloudflare OpenNext compatibility audit (2026-11-25)

- OpenNext Cloudflare adapter `1.20.18` and Wrangler were already installed. Added the supported adapter/Wrangler configuration, selected npm explicitly because both `bun.lock` and `package-lock.json` exist, and set Workers Node compatibility.
- The expected root `src/proxy.ts` did not exist in this checkout. Legacy CRM redirects currently run in Web API-only `src/middleware.ts`; adapter support is version-sensitive and described in the canonical standard. Dashboard access remains in the dashboard layout and CRM/API authorization remains at existing server boundaries. `src/wacrm/src/middleware.ts` is nested legacy source, not an independent Next app.
- PDF and quotation rendering now use the Cloudflare Browser Run binding in Workers; local and conventional Node deployments keep their existing Chromium paths. Static logo bytes are bundled so PDF routes no longer read the logo from the request-time filesystem.
- TypeScript, focused lint (with the four existing `any` findings isolated), 13 focused tests, and the standard Next production build pass. OpenNext build reaches server bundling but Windows denies its required `node_modules` symlink (`EPERM`); deployment/runtime are therefore unverified. Full lint did not finish in this environment.
- Before deployment, run the OpenNext build in Linux/WSL, configure production secrets and verify the Neon PostgreSQL connection from Worker preview, confirm Browser Run is enabled for the account, and run authenticated PDF/DB/API smoke checks. Hyperdrive is an optional, currently unconfigured connection layer to evaluate, not a current requirement. See [Cloudflare OpenNext audit](CLOUDFLARE_OPENNEXT_AUDIT.md).

**Overall goal progress: approximately 87%** (rough local implementation-coverage estimate across the original omnichannel brief; live provider/deployment verification, supported Instagram/Messenger campaign products, and broader end-to-end/security work remain incomplete).

## Business-hours automation condition (2026-11-24)

- Added a “Business hours” branch condition with timezone-aware open days and time range. New conditions default to Monday–Friday, 09:00–17:00 in the editor; users can change weekdays and hours. Overnight windows attribute after-midnight time to the day the window began. Runtime and side-effect-free test mode evaluate the triggering event time.
- Activation validation rejects malformed clock ranges, invalid/duplicate weekdays, empty weekdays, and invalid time zones. Added utility, runtime, validation, and simulation tests. No database migration was needed.
- Verification: full Vitest passes (227 files / 2,010 tests), `npx tsc --noEmit`, focused ESLint, Graphify update, and production build pass. Overall estimate: approximately 87% local implementation coverage, not production readiness.
- Remaining: broader social workflow capabilities, eligible Instagram/Messenger campaign products, remote Supabase migrations, worker deployment, authorized live Meta validation, and authenticated end-to-end/security checks.

## Faster social comment unread badges (2026-11-24)

- Reduced social comment unread-count refresh from 15 seconds to 5 seconds, matching the CRM data client's existing polling cadence. Returning to the visible tab still triggers an immediate refresh. A per-effect guard prevents overlapping count requests when the API is slow; account-scoped aggregate counts remain the source of truth.
- Focused ESLint for the changed inbox component and the production build (including TypeScript) pass. No migration was needed. This improves badge freshness without adding a separate realtime transport.

## Previous-interaction automation condition (2026-11-24)

- Added a builder condition for “Has a previous interaction” or “First interaction”. Runtime checks customer messages in account/contact-scoped conversations plus linked social comments and Instagram mentions, and only counts events before the triggering event timestamp. WhatsApp, Instagram/Messenger DM, comment, and mention dispatches now pass their provider event time; time-of-day conditions use that event time too. Test mode exposes a sample prior-interaction checkbox and stays side-effect-free.
- Added validation, simulation, Prisma adapter table mappings, and regression tests covering earlier customer messages, social comments, Instagram mentions, first-interaction branching, and excluding the current event.
- Verification: full Vitest passes (227 files / 2,004 tests), `npx tsc --noEmit`, Prisma validation, production build, focused ESLint for changed application files, and Graphify update pass. Linting the shared Prisma adapter reports its three existing findings (two `any`, one `prefer-const`), unrelated to the new model mappings. No migration was needed.
- Remaining: broader social workflow capabilities, eligible Instagram/Messenger campaign products, remote Supabase migrations, worker deployment, authorized live Meta validation, and authenticated end-to-end/security checks. Overall estimate: approximately 86%; this is local implementation coverage, not production readiness.

## Social comment unread state and inbox badges (2026-11-24)

- Instagram and Messenger top-level comments now have persisted read state. New webhook comments start unread; historical imports start read. Account-scoped inbox badges combine unread message counts with unread open/hidden comments; counts refresh every 15 seconds and when the tab becomes visible. Agents can mark comments read/unread; assignment and moderation/resolution actions mark them read. Replies are not counted separately.
- Added local Prisma migration `20261124100000_wacrm_social_comment_unread` and prepared Supabase migration `066_wacrm_social_comment_unread.sql`; only the confirmed local `ceasiunAuth` database was migrated.
- Verification: 36 focused tests pass, full Vitest passes (226 files / 1,988 tests), TypeScript, Prisma validation, production build, and focused ESLint pass (one existing `<img>` warning). `npx prisma migrate status` confirms all 43 discovered migrations are applied to local `ceasiunAuth`; remote Supabase migrations 061–066 and live Meta behavior remain unverified. Overall estimate revised to approximately 85% after reviewing the remaining campaign, automation, deployment, and live-validation requirements; earlier 98.9% figures were too optimistic.

## Pipeline stage automation action (2026-11-24)

- Added a “Move Deal to Stage” automation step with pipeline/stage selectors. It updates only an open deal in the automation account; it targets the exact deal for lifecycle events or requires a unique open deal for the contact. It validates stage ownership, uses a compare-and-set update to avoid overwriting concurrent changes, dispatches the existing stage-change automation, and caps nested stage-changing chains at five transitions. Preview/test mode describes the move without changing data.
- Verification: focused tests pass (109 tests across four files), TypeScript passes, focused ESLint passes, Graphify refresh succeeds, and `npm run build` passes. Targeted Prettier check reports legacy formatting differences in existing WACRM files; only the new helper/test were formatted. No migration was needed.
- Remaining automation gap from the brief: a condition for previous interaction history. The broader social workflow, external Meta/deployment, analytics, and authenticated end-to-end/security work remain.

## Cross-automation performance analytics (2026-11-24)

- The protected automation list API now returns account-scoped run outcomes for the last 30 days, with totals and success rate across the account and per automation. The list screen shows summary cards and a per-automation run/success snapshot. No schema change was needed; empty accounts skip the log query.
- Verification: focused route tests pass (3/3), full Vitest passes (224 files / 1,983 tests), TypeScript passes, focused ESLint has no errors (one existing `load` hook dependency warning), English messages JSON and its Prettier check pass, Graphify refresh succeeds, and the production build passes.
- This closes the remaining local cross-automation analytics gap. External Meta authorization, managed Supabase migrations/worker deployment, eligible social marketing products, and authenticated live checks remain outstanding. Overall estimate: approximately 98.8%.

## Automation step performance analytics (2026-11-24)

- The per-automation execution screen now aggregates step outcomes across every run in the selected 7/30/90-day range. It shows success, skipped, and failed outcomes by step type, and calculates failure rate from executed outcomes only (skipped conditional branches are excluded). The query is parameterized and scoped to both automation and account; no schema migration is needed.
- Verification: two route tests pass, including account isolation and step failure-rate math; the full Vitest suite passes (224 files / 1,981 tests); TypeScript, focused ESLint, Prettier, production build, and a read-only execution of the aggregate SQL against local PostgreSQL pass.
- Remaining automation analytics include broader cross-automation performance trends and live deployment verification.

## Prisma relation compatibility (2026-11-24)

- The protected Prisma compatibility layer now resolves the embedded relations used by the CRM dashboard, deal/contact views, notifications, and tags. Relation lookups are scoped to the signed-in CRM account, and explicitly selected nested fields are projected before returning data.
- Verification: the Prisma-data focused suite passes (9 tests across 2 files), the new relation and relation-filter tests pass (6/6), the full Vitest suite passes (223 files / 1,979 tests), `npx tsc --noEmit` passes, and `npm run build` passes. Focused ESLint reports only the shared adapter's three pre-existing findings (`any` types and `prefer-const`); the new test has no lint errors. Live Meta and deployed database checks remain outstanding.
- The remaining estimate reflects external Meta authorization, remote Supabase migrations/worker rollout, marketing-product eligibility, and authenticated end-to-end/security verification; it is not a claim that those checks passed.

## Meta developer app settings (2026-11-24)

- Added an account-admin Meta settings panel and protected API for Meta/Instagram App IDs, encrypted app secrets, public host, and webhook verification token. Secrets are not returned by reads; a generated webhook token is displayed once. Instagram/Messenger OAuth and Meta webhook verification now support the saved settings.
- Local migration `20261123200000_wacrm_meta_app_configs` is applied and Prisma reports the local database up to date. Supabase migration 065 is prepared but not deployed; it updates the legacy invitation cleanup guard to preserve this new account data. Production build, TypeScript, Prisma validation, all 222 Vitest files / 1,973 tests, JSON validation, targeted ESLint, and Graphify refresh pass. Unauthenticated runtime calls to the new settings route and existing channel status route both return 401.
- Current local secrets were added only to ignored `.env.local`. Meta App ID and a real public HTTPS hostname are still unavailable, so live OAuth remains unverified. Overall progress remains approximately 98% pending external configuration, managed migrations/workers, product eligibility, and authenticated end-to-end/security verification.

## CRM verification and invitation cleanup guard (2026-11-23)

- Updated legacy CRM auth tests to reflect the current Team-auth-only behavior and repaired stale route mocks/flow fixtures. Added Supabase migration `064_invitation_follow_up_data_guard.sql` so the retained legacy `redeem_invitation` RPC checks `contact_follow_ups` before deleting an old account; no remote migration was applied.
- Verification: full Vitest suite passes (220 files, 1,962 tests); `npx tsc --noEmit`, focused ESLint for the changed test files, and `npm run build` pass. A broader Playwright run was stopped because unrelated demo/invoice tests had long timeouts; the partial CRM demo run showed a missing Bookings demo label on desktop/mobile and a mobile sign-out control assertion failure, so it is not counted as an E2E pass. Graphify was refreshed later using process-local Git config; 105 SQL files were omitted because the optional `tree_sitter_sql` parser is not installed.
- The local `ceasiunAuth` database is confirmed at the current Prisma schema: `npx prisma migrate status` reports 42 migrations and “up to date.” Supabase CLI telemetry was disabled for a read-only project check, which then confirmed that no Supabase Management access token is configured (`SUPABASE_ACCESS_TOKEN`); no remote migration was attempted.
- Meta OAuth still needs a Meta-issued App ID and a real public HTTPS origin, which can now be entered in CRM Settings → Channels. Local encryption and webhook/cron secrets are present in ignored `.env.local`; no external Meta credentials were invented. See [META_DEVELOPER_SETUP_CHECKLIST.md](META_DEVELOPER_SETUP_CHECKLIST.md).
- Meta docs reviewed: legacy Messenger recurring notifications were marked for deprecation on 2026-02-10 and new integrations into that legacy product were restricted from 2025-09-01; Meta's current Instagram Messaging docs list a separate Marketing Messages API. Do not build the retired legacy endpoint; confirm app/business eligibility and the current product's permissions with the authorized account before implementation. References: https://developers.facebook.com/docs/messenger-platform/marketing-messages and https://developers.facebook.com/documentation/business-messaging/instagram-messaging.
- Goal remains active at approximately 98%. Remaining work is external/live validation: deploy Supabase migrations 061–065, configure and verify scheduled workers, validate with authorized Meta accounts, confirm Instagram/Messenger Marketing Messages eligibility before implementation, and run authorized end-to-end/security checks.

## CRM broadcast to Meta campaign association (2026-11-23)

- Broadcast detail now accepts an optional Meta campaign ID. The server verifies the campaign belongs to the account's configured Meta ad account using the encrypted connection token, then stores the campaign ID/name, link time, and linking user under the same account-scoped broadcast. Agents can remove the link. The UI labels this as an operator-selected association and explicitly does not claim causal attribution.
- When linked, the detail page now fetches and displays daily spend, delivery, read, and click rates for that exact Meta campaign over 7/30/90 days. The route rechecks account ownership before using Meta's campaign-specific Insights endpoint; CRM recipient metrics remain separately labeled.
- Added and applied local Prisma migration `20261123190000_wacrm_broadcast_meta_campaign` to the confirmed local `ceasiunAuth` database; prepared Supabase migration `063_wacrm_broadcast_meta_campaign.sql`. Thirteen focused Meta helper and account-scoped route tests pass across three files; Prisma validation, TypeScript, focused ESLint (with the repository's formatting rule disabled for mixed legacy formatting), and production build pass. A live Meta lookup requires an authorized account with `ads_read` and has not been run.
- The broadcast composer explicitly says that this tool sends WhatsApp template campaigns only; Instagram/Messenger campaigns are not connected and require separate Meta eligibility, opt-in, and account authorization.
- Still open: apply migration 063 in deployment; verify a real Meta campaign lookup; deploy and verify scheduled workers; implement eligible Instagram/Messenger Marketing Messages only after access and API behavior are confirmed; and complete broad end-to-end/security verification. Overall goal remains active at approximately 98%.

## Contact follow-ups and automation scheduling (2026-11-23)

- Added account-scoped follow-up records for WACRM contacts, with an optional conversation link, assigned teammate, due time, status, and automation idempotency key. The inbox contact panel can schedule and complete follow-ups; the automation builder can schedule one by delay and assign it to the current conversation owner (or the automation owner) by default.
- The existing automation cron now creates one persistent in-app alert when each open follow-up becomes due. I added it as a third job in `.github/workflows/crm-workers.yml`; the notification uses the existing account/key uniqueness index so retries do not duplicate alerts. Local Prisma migration `20261123180000_wacrm_contact_follow_ups` is applied to `ceasiunAuth`; matching Supabase migration `062_wacrm_contact_follow_ups.sql` is prepared. TypeScript, focused ESLint, Prisma validation, English message JSON validation, and production build pass; live authenticated UI/cron behavior and automated tests were not run.
- Still open: deploy Supabase migrations 061–062 before enabling the new alert/task actions, verify the scheduled worker in the deployed environment, complete live Meta authorization/data checks, eligible Instagram/Messenger Marketing Messages, reliable CRM-broadcast-to-Meta campaign mapping, and broad end-to-end verification. Overall goal remains active at approximately 97%.

## Idempotent automation internal notes (2026-11-23)

- Added an automation builder action that writes an internal note to the linked contact. It validates the note (1–2000 characters), confirms the contact belongs to the automation account, interpolates supported variables, and uses a unique account/run/step key so retries do not create duplicate notes. Simulation describes the action without writing data.
- Added a nullable unique key column and applied migration `20261123160000_automation_internal_notes` to local `ceasiunAuth` only. TypeScript, focused ESLint, message JSON validation, Prisma schema validation, and production build pass. Diff check still reports pre-existing whitespace issues in unrelated tracked files and existing formatting in `prisma/schema.prisma`.
- Still open: live Meta authorization and data verification, scheduled worker deployment/configuration, eligible Instagram/Messenger Marketing Messages integrations, reliable CRM-broadcast-to-Meta campaign mapping, live authenticated UI checks, and broader end-to-end verification. Overall goal remains active at approximately 97%.

## Idempotent internal automation notifications (2026-11-23)

- Added a builder action to send a persistent in-app notification to a selected account member. The runner checks recipient membership and any linked contact/conversation scope, interpolates title/body text, and deduplicates by automation/run/step. Alerts appear in the existing realtime Notifications feed.
- Added `automation_alert` to supported notification types plus an additive key/index migration. Prisma migration `20261123170000_automation_internal_notifications` is applied to local `ceasiunAuth`; matching Supabase migration `061_automation_internal_notifications.sql` is ready for the managed database. Prisma validation, TypeScript, focused ESLint, English message JSON validation, and production build pass. No tests were run in this turn.
- Still open: live Meta authorization and data verification, scheduled worker deployment/configuration, eligible Instagram/Messenger Marketing Messages integrations, reliable CRM-broadcast-to-Meta campaign mapping, live authenticated UI checks, and broad end-to-end verification. Overall goal remains active at approximately 97%.

## Per-campaign analytics filter (2026-11-23)

- Added a campaign selector to consolidated WhatsApp campaign analytics. It can show the combined cohort or one account-scoped campaign from the selected creation-date window; each campaign's displayed delivery counters remain current lifetime values and the UI says so.
- A selected campaign now links directly to its detail screen for recipient status history and linked-contact pipeline context.
- Verification: TypeScript, focused ESLint, English message JSON validation, and production build pass. A live authenticated dashboard interaction has not been checked.
- Still open: authorized live Meta verification, direct CRM-broadcast-to-Meta-campaign mapping, recurring worker deployment, eligible Instagram/Messenger Marketing Messages, and broad end-to-end verification. Overall goal remains active at approximately 97%.

## Pipeline stage analytics filter (2026-11-23)

- Added a stage selector to the dashboard pipeline card. Stage selection narrows the visible deal counts and values; win rate and average time to win remain pipeline-wide and are labeled accordingly. This covers the requested pipeline-stage analytics filter without changing the underlying pipeline data or attribution rules.
- Verification: TypeScript, focused ESLint, English message JSON validation, and production build pass.
- Still open: live Meta access and end-to-end checks, CRM broadcast-to-Meta-campaign mapping, recurring worker deployment, eligible Instagram/Messenger Marketing Messages, and broader end-to-end coverage. Overall goal remains active at approximately 96%.

## Team workload analytics (2026-11-23)

- Extended consolidated channel activity with account-scoped current open/pending conversation counts by team and channel, plus a team filter. The page labels these as current workload totals, separate from historical activity in the selected date window. Employee and channel filters remain available.
- Verification: six focused analytics library/route tests pass, including account-scoped team roster and assignment queries; TypeScript, focused ESLint, and production build pass.
- Still open: live Meta access and end-to-end checks, CRM broadcast-to-Meta-campaign mapping, recurring worker deployment, eligible Instagram/Messenger Marketing Messages, and wider end-to-end coverage. Overall goal remains active at approximately 95%.

## Meta Ads Marketing Messages insights (2026-11-23)

- Added an optional numeric Meta ad account ID setting and additive nullable database column. The dashboard now requests account-level daily Marketing Messages spend, delivery/read/click rates, unit costs, and Meta-reported action counts/values, plus a campaign-level Meta Ads breakdown for the same date window. The protected route is account-scoped, uses the encrypted WhatsApp token server-side, and supports 1/7/30/90-day windows; campaign-level errors degrade separately while account totals remain available. The UI clearly says Meta campaign results are not attributed to an individual CRM broadcast.
- Verification: nine focused Meta helper and account-scoped route tests pass; TypeScript passes; focused ESLint passes with the repository's Prettier rule disabled for mixed legacy formatting (one existing React hook dependency warning remains in settings); English message JSON is valid; production build passes. The additive column migration is applied to local `ceasiunAuth`; no live Meta account was available for end-to-end verification.
- Still open: authorized `ads_read` access and live Meta data check, CRM-broadcast-to-Meta-campaign mapping for direct attribution, deploy/configure the scheduled workers, eligible Instagram/Messenger Marketing Messages support, and wider analytics. Overall goal remains active at approximately 94%.

## Campaign recipient pipeline snapshot (2026-11-23)

- Campaign detail now shows current open, won, and lost CRM deals linked to exact contacts in the saved recipient list, plus how many recipient rows have a linked CRM contact. The account-scoped query uses persisted recipient/contact/deal links; the UI labels this a current audience snapshot and explicitly says it is not campaign attribution.
- Verification: 3 focused campaign analytics route tests pass, including account and campaign scoping; TypeScript, focused ESLint, English message JSON validation, diff checks, and production build pass.
- Still open at that point: authorized Meta campaign/ad conversion insights, live WABA verification, worker deployment, eligible Instagram/Messenger Marketing Messages support, and wider analytics. These older entries are historical snapshots; see the newer Ads Insights entry above for current implementation status.

## Automation execution analytics screen (2026-11-23)

- Connected the automation list's existing View Logs action to `/crm/automations/{id}/logs`. The page shows account-scoped 7/30/90-day totals for all execution outcomes, success rate, lifetime run count, and the latest 50 runs with expandable step results and errors. It consumes the existing protected API and adds no schema changes.
- Verification: TypeScript, focused ESLint, English message JSON validation, and production build pass; the build includes `/crm/automations/[id]/logs`. UI behavior with live account data remains to be checked.
- Still open: live Meta campaign verification and conversion insights, deployed worker configuration, separate eligible Instagram/Messenger Marketing Messages integrations, and wider analytics. Overall goal remains active at approximately 91%.

## WhatsApp Marketing Messages account analytics (2026-11-23)

- Added a protected dashboard panel that fetches Meta's WABA conversation analytics for the `MARKETING_LITE` category, displaying account-level daily marketing conversations and cost for the selected 1/7/30/90-day window. The response is normalized, account-scoped, read with the encrypted server-side token, and labels these as WABA totals rather than attributing them to one CRM campaign.
- Verification: 15 focused Meta analytics, route authorization/range, and existing WABA health tests pass across 3 files; TypeScript, focused ESLint (Prettier rule disabled for mixed legacy formatting), English message JSON, and focused diff check pass.
- Still open: authorized WABA access with required permissions and a live data check; campaign-specific/ad conversion insights, recurring worker deployment, and Instagram/Messenger campaign analytics. Overall goal remains active at approximately 90%.

## WhatsApp Marketing Messages campaign delivery (2026-11-23)

- The campaign composer can opt a WhatsApp campaign into Meta's `/marketing_messages` endpoint. Immediate batches, scheduled delivery, and resumed delivery preserve the choice; each send path requires current WhatsApp marketing consent, and the sender verifies the WABA is `ONBOARDED`. A failed or unavailable status lookup fails closed without falling back to standard Cloud API sends.
- Verification: 57 focused Meta API, broadcast delivery/resume, and worker tests pass across 4 files; TypeScript passes; focused ESLint passes with the repo's Prettier rule disabled because these legacy files use mixed formatting. English message JSON and focused diff checks pass.
- Still open: test with an authorized onboarded Meta WABA, external recurring worker configuration, conversion reporting, and separate Instagram/Messenger Marketing Messages eligibility and token/send integrations. Overall goal remains active at approximately 89%.

## WhatsApp Marketing Messages status field (2026-11-23)

- Updated WhatsApp diagnostics to request only `marketing_messages_onboarding_status`. Meta says this is the preferred eligibility field and that `marketing_messages_lite_api_status` is deprecated from Graph API v24 onward.
- Verification: 14 focused API, parser, and health-route tests pass; TypeScript passes; focused ESLint has no errors and reports one existing missing-dependency warning in WhatsApp settings. English message JSON is valid. This only corrects eligibility diagnostics; it does not onboard WABAs or enable campaign sending. Overall goal remains active at approximately 88%.

## Recurring worker schedule (2026-11-23)

- Added a GitHub Actions workflow that calls the existing WhatsApp broadcast and Meta webhook workers every five minutes. It stays inactive when `CRM_BASE_URL` or `AUTOMATION_CRON_SECRET` is missing; setup steps are in [CRM_WORKER_DEPLOYMENT.md](CRM_WORKER_DEPLOYMENT.md).
- The workflow has not been pushed/configured or run against a deployment. A deployed HTTPS origin and matching host/GitHub secret are still required before scheduled campaigns or webhook jobs will run. Overall goal remains active at approximately 87%.

## Customer-facing marketing consent links (2026-11-23)

- Agents can create a customer permission or opt-out link for one contact and channel. The signed link expires in 30 days, permits only its specified action, and records an explicit customer confirmation as an idempotent consent event. No schema migration was needed.
- The form records CRM consent evidence; it does not create a Meta-issued notification token or enable social marketing campaigns. Meta product eligibility, webhook token lifecycle, and channel-specific sending remain open.
- Verification: 44 focused consent-link, customer submission, contact-segmentation, consent, and API-key tests pass; TypeScript passes; focused ESLint has no errors. Overall goal remains active at approximately 86%.

## Contact date and campaign filters (2026-11-23)

- Contact segmentation now supports inclusive created-date bounds and membership in an account-scoped WhatsApp broadcast recipient list, combined with the other contact filters. Campaign membership is tied to existing broadcast recipients; broader Instagram/Messenger Marketing Messages campaigns are still a separate platform-eligibility/token integration gap.
- Verification: 39 focused contact-segmentation/options, consent, and API-key tests pass; TypeScript passes; focused ESLint has no code errors and retains two existing unused suppression warnings. English message JSON is valid, and the focused diff check passes. No migration was needed. Overall goal remains active at approximately 85%.

## Contact pipeline and lifecycle filters (2026-11-23)

- The contact directory can filter by pipeline stage, open/won/lost deal status, or contacts without a pipeline deal. These lifecycle states come from existing account-scoped deals; when stage and status are both selected, one deal must match both.
- Verification: 37 focused contact-segmentation, segment-options, consent, and API-key tests pass; TypeScript passes; focused ESLint has no code errors and retains two existing unused suppression warnings. English message JSON is valid. No migration was needed. Overall goal remains active at approximately 84%.

## Contact assignment filter (2026-11-23)

- The contacts directory can filter by any account employee or unassigned work, combined with channel, last interaction, search, and tags. A contact matches when an account-scoped conversation or social comment is assigned to that employee. Unassigned conversations must also have no team assignment.
- Verification: 34 focused contact-segmentation, consent, and API-key tests pass; TypeScript passes; focused ESLint has no errors and retains two existing unused suppression warnings. English message JSON is valid. No migration was needed. Overall goal remains active at approximately 83%.

## Contact last-interaction filters (2026-11-23)

- The contact directory can filter for activity in the last 7, 30, or 90 days, or contacts with no recorded interaction. It evaluates account-scoped conversation activity, linked social comments, and Instagram mentions; platform selection constrains the activity to that channel. Imported social content uses its external event time when available, not its import time.
- Verification: 32 focused contact-segmentation, consent, and API-key tests pass; TypeScript passes; focused ESLint has no errors and retains two existing unused suppression warnings. English message JSON is valid. No migration was needed. Overall goal remains active at approximately 82%.

## Channel-based contact segmentation (2026-11-23)

- The contacts page can filter by WhatsApp, Instagram, or Messenger and combine that selection with search and tags. Results are account-scoped and include contacts with a linked identity or conversation on the chosen channel; pagination and counts are calculated server-side.
- Verification: 20 focused segment/consent/API-key tests pass; TypeScript passes; focused ESLint has no errors and reports two existing unused suppression warnings in the contacts page. No migration was needed. Overall goal remains active at approximately 81%.

## Public API consent capture (2026-11-23)

- Account integrations can append a marketing grant or revocation for an existing account-scoped contact through `POST /crm/api/v1/contacts/{id}/consent`. It requires the existing `contacts:write` API-key scope, a source, and an idempotency key; source records the API key ID, and reused keys return the existing event or a conflict if pointed at another contact.
- This records CRM consent evidence only. It does not collect customer permission, issue Meta marketing opt-in tokens, or enable Instagram/Messenger campaigns. No schema migration was required.
- Verification: 27 focused contact-consent and API-key tests pass; TypeScript and focused ESLint pass. Overall goal remains active at approximately 80%.

## Admin disconnect for social channels (2026-11-23)

- Account admins can disconnect Instagram and Messenger from channel settings. The account-scoped API clears stored access credentials and permissions, retains the connection row and CRM history, and is idempotent. New Meta webhooks are not queued for locally disconnected accounts; already queued message/comment events are discarded without automation or further media fetches.
- The UI explains that local disconnect does not revoke Meta's app grant; the account owner must also remove the app in Meta settings to revoke that grant.
- Verification: 18 focused disconnect, webhook, and event-processor tests pass; focused ESLint, TypeScript, and English message JSON validation pass. No migration was required. Goal remains active at approximately 79%.

## Proactive Instagram access-token refresh (2026-11-23)

- The authenticated Meta webhook cron now refreshes connected Instagram Login tokens whose recorded expiry is within seven days. It uses Meta's graph.instagram.com/refresh_access_token endpoint, requires the granted instagram_business_basic permission, encrypts the returned token, and conditionally updates only the exact account and token version to prevent stale concurrent writes.
- Confirmed token revocation changes the connection to reauth_required; transient provider failures leave it connected and are counted without exposing provider details. The worker refreshes at most ten accounts per run and returns aggregate results.
- Verification: eight focused worker/cron tests pass, focused ESLint and TypeScript pass. Meta live token refresh remains unverified; deployment must keep the existing cron scheduled. Overall goal remains active at approximately 78%.

## Social access-token revocation recovery (2026-11-23)

- If a social DM send receives Meta Graph API error code 190, the message is marked failed and the account-scoped channel connection moves from connected to reauth_required. The channel settings panel explains the state and links admins to reconnect. The path does not retry a rejected message.
- Verification: focused send tests cover invalid-token classification and the persisted reconnect state; focused ESLint and TypeScript pass. No migration was required.
- Remaining: live validation of Meta token refresh/revocation/reconnection, campaign eligibility and sending/reporting, recurring worker deployment, and broader end-to-end/security verification. Goal remains active at approximately 77%.

## Inbound WhatsApp marketing opt-out (2026-11-23)

- Exact standalone `STOP`, `STOP ALL`, `UNSUBSCRIBE`, `CANCEL`, `END`, `QUIT`, and `REMOVE` messages now append a WhatsApp marketing revocation event scoped to the account/contact. Provider message IDs make duplicate events idempotent; the webhook suppresses CRM flows, outbound automations, and AI replies for the opt-out message. Persistence errors fail closed.
- Migration `20261123120000_wacrm_whatsapp_optout_idempotency` is applied only to local `ceasiunAuth` at `localhost:5432`. Verification: 64 focused webhook/consent tests pass, focused ESLint passes, and `git diff --check` is clean.
- Remaining: consent capture from other sources, Meta marketing-message eligibility/onboarding and send/reporting, Instagram/Messenger campaigns, recurring worker deployment, and authorized live Meta tests. Goal remains active at approximately 76%.

## WhatsApp Marketing Messages readiness diagnostic (2026-11-23)

- The existing WhatsApp health route reads Meta's WABA `marketing_messages_onboarding_status` field with the configured server-side token. WhatsApp settings show eligibility/onboarding state and clearly distinguish it from Cloud API connectivity and permission to send through the Marketing Messages API.
- A failed or unavailable WABA lookup does not make a healthy Cloud API connection appear disconnected. No schema change was needed and no campaign sends, onboarding mutation, or conversion-insights access were added.
- Verification: 14 focused health/API/parser tests pass; TypeScript passes; focused ESLint passes with zero errors (one existing missing-dependency warning in the WhatsApp settings component). Remaining: advanced Meta access and eligible WABA onboarding, Lite campaign send/reporting, Instagram/Messenger campaign verification, cron deployment, and authorized live channel tests. Overall goal progress is approximately 75%.

## Atomic automation edit history (2026-11-22)

- Automation creation, duplication, and PATCH now persist automation data, nested steps, and their initial or prior/resulting immutable snapshots in one account-scoped Prisma transaction. PATCH acquires the per-automation advisory lock before reading or changing state, serializing edits and version allocation; failures roll back the complete operation.
- Added transactional step replacement and creation-path coverage. Verification: 13 focused automation create/save/history/step tests pass, TypeScript and production build pass, and focused ESLint passes with the repository's existing Prettier rule disabled. The ordinary ESLint invocation reports existing Prettier formatting mismatches in older files.
- Overall goal progress is approximately 74%. Next work includes eligible Meta campaigns/reporting, recurring worker deployment, authorized live Meta verification, and broader end-to-end/security coverage.

## Meta campaign eligibility research (2026-11-22)

- Rechecked current official Meta docs: the legacy Messenger Recurring Notifications route was deprecated on February 10, 2026; Meta points Partners to a replacement Marketing Messages on Messenger API, and the Instagram Messaging overview now lists a Marketing Messages API.
- Updated the capability audit, architecture decision, and Meta setup checklist so they distinguish the deprecated legacy route from the replacement products. Campaign sends remain WhatsApp-only because this CRM still lacks verified product access, current opt-in/token handling requirements, channel cadence enforcement, and eligible-account delivery tests/reporting.
- No product code changed and no campaign capability was completed, so overall goal progress remains approximately 72%. Next: validate the current product contracts with eligible Meta test assets, then implement only confirmed flows; also configure the recurring worker and finish authorized live channel verification.

## Automation version history (2026-11-22)

- New, duplicated, and saved automations now receive immutable account-scoped snapshots containing their trigger, active state, and nested step tree, plus version number, actor, and timestamp. The editor's Version History panel can load any of the latest 30 snapshots into the editor; saving is still required to apply a loaded version.
- Migration `20261122200000_automation_versions` adds the history table and unique per-automation version sequence. Advisory transaction locking serializes version number allocation. It is applied only to local `ceasiunAuth` at `localhost:5432`.
- Verification: 9 focused version, history API, automation tenancy, and snapshot tests pass; TypeScript, Prisma validation/migration status, focused ESLint, advisory-lock SQL smoke check, and production build pass. Two existing Fast Refresh warnings remain in the builder.
- Remaining: Meta Marketing Messages Lite sending/reporting and eligible account onboarding, Instagram/Messenger marketing-message validation, recurring worker deployment, authorized live Meta verification and broader end-to-end coverage. Overall goal remains active at approximately 75%.

## Automation test mode (2026-11-22)

- The visual builder can preview its current saved or unsaved workflow using a sample channel, message, contact status, tags, and one sample contact field. The server evaluates the real trigger matcher and simulates nested condition branches, interpolation, and the planned path.
- Test requests are agent-authorized, bounded to 200 steps and 12 branch levels, and run through activation validation. The preview never calls message providers/webhooks or changes CRM records; it explicitly labels actions as plans.
- Verification: 106 focused automation engine, validation, test-mode route, and simulation tests pass; TypeScript, Prisma validation, focused ESLint, and production build pass. Two existing Fast Refresh warnings remain in the automation builder.
- Remaining: immutable automation version history, complete channel-specific campaign eligibility/reporting, deployment cron setup, and authorized live Meta validation. Overall goal remains active at approximately 71%.

## Admin recovery for failed Meta webhooks (2026-11-22)

- Admins can queue one of the five latest failed Instagram/Page webhook events again from channel settings. The API verifies account ownership, failed status, a connected account, and a non-expired token; compare-and-set update prevents duplicate concurrent retries.
- Added migration `20261122190000_meta_webhook_manual_recovery` with retry-cycle baseline, manual retry count, and actor/time fields. Lifetime attempts remain intact while the processor starts a fresh bounded eight-attempt backoff cycle. The migration is applied only to local `ceasiunAuth` at `localhost:5432`.
- Verification: 16 focused connection, retry-route, and webhook processor tests pass; TypeScript, Prisma validation/status, focused ESLint, and production build pass.
- Remaining: live Meta delivery, webhook subscription/setup, automation version/test mode, policy-eligible Meta campaigns and external reporting, broader analytics, and scheduled worker deployment. Overall goal remains active at approximately 70%.

## Social webhook queue health (2026-11-22)

- Meta channel settings now show account-scoped webhook queue counts for each connected Instagram account or Facebook Page: pending, processing, and failed. The view flags pending or processing events older than five minutes and never returns encrypted event payloads or error text.
- Queue summaries aggregate only events tied to the current account's connection IDs. No schema migration was needed.
- Verification: two focused route tests, TypeScript, Prisma validation, focused ESLint, and the production build pass.
- Remaining at that point: failed-event review/recovery controls, automation version/test mode, eligible Meta campaign support/reporting, scheduled worker deployment, and authorized live Meta validation. Overall goal was approximately 69%.

## Pipeline lead lifecycle automation triggers (2026-11-22)

- Added `New Lead Created` and `Lead Stage Changed` triggers to the shared automation builder and engine. Rules can filter by pipeline and, for stage changes, target stage. Creating a deal and moving it to a different stage now dispatches the matching account-scoped automation; repeat saves that do not change stage do not fire stage-change rules.
- Replaced pipeline form and drag/drop stage writes with account-protected Prisma routes. The server validates pipeline/stage relationships, contact/conversation ownership, and active Team assignees; stage writes lock the deal row while reading and changing its stage.
- Verification: TypeScript, Prisma validation, focused lint (zero errors; two existing Fast Refresh warnings in the builder), and production build pass. Tests were not run in this slice.
- Remaining: broader social workflow actions, automation test/version history, eligible Meta campaigns and reporting, scheduled WhatsApp worker deployment, and authorized live Meta verification. Overall goal remains active at approximately 68%.

## Automation execution history and analytics (2026-11-22)

- Restored the automation card's previously missing Logs destination with an account-scoped execution-history page and API. It shows exact success/partial/failure totals and success rate over 7, 30, or 90 days, plus the 50 newest matching runs with contact, trigger, step outcomes, and error detail. Counts cover the full selected window; the displayed log list is capped at 50.
- The API verifies the active Team identity, selects the automation by both ID and current WACRM account, and scopes all aggregate and detail queries to that same account. The page is now present at `/crm/automations/[id]/logs` and the embedded Team dashboard route.
- Verification: TypeScript, Prisma validation, focused ESLint on both new files, and a production build pass. Tests were not run in this slice.
- Remaining: broader automation versioning/test mode, workflow analytics beyond execution outcomes, policy-compliant Meta campaigns, authorized live Meta verification, and scheduled WhatsApp worker setup. Overall goal remains active at approximately 67%.

## Automated conversation round-robin assignment (2026-11-22)

- Automation `assign_conversation` now rotates eligible active Team users per automation step using an atomic PostgreSQL cursor. The security-definer routine serializes parallel executions, maps the existing Team roles, and stores text user IDs so it matches the host Team identity table. Specific-agent mode validates the selected profile; assignment clears stale team ownership.
- The Prisma compatibility adapter explicitly routes the worker RPC to the database function and supplies the requested WACRM account ID for its synthesized profile rows. Additive migrations `20261122170000_automation_round_robin_assignment` and `20261122180000_automation_round_robin_team_users` are applied only to local `ceasiunAuth` at `localhost:5432`.
- Verification: 97 focused automation tests pass; Prisma validation, TypeScript, migration status, and a local transactional database cycle check pass. The cycle check confirmed rotation, wraparound, and viewer exclusion. Full-file ESLint reports existing repository formatting/line-ending differences, so it is not a clean verification signal.
- Remaining: authorized live Meta account/webhook validation, broader social workflows, scheduled WhatsApp worker deployment, and Meta marketing-message campaign eligibility/reporting. Overall goal remains active at approximately 66%.

## Instagram mention reply automation (2026-11-22)

- Added a builder action for replying to an Instagram comment or caption mention from a `social_mention_received` automation. The verified webhook processor passes the persisted mention row ID; the send path verifies workspace, connection, and mention event key, then uses the existing single-attempt sender and surfaces uncertain delivery for manual review.
- Duplicate webhook retries remain idempotent through the stable automation trigger key. Activation validation requires non-empty reply text and the Instagram mention trigger. No schema migration was needed.
- Verification: 103 focused automation, validation, webhook-processing, and mention-action tests pass; TypeScript and production build pass; focused ESLint has no errors (two existing Fast Refresh warnings in the builder).
- Remaining: deploy-time Meta webhook/account validation, broader social workflow actions, scheduled WhatsApp worker configuration, and eligible Meta marketing-message campaign support. Overall goal remains active at approximately 65%.

## Ad-started social messaging window (2026-11-22)

- Instagram and Messenger sending now recognizes Meta's documented up-to-seven-day standard window for Click-to-Direct and Click-to-Messenger conversations. Only a signed webhook referral with `source: ADS`, a numeric `ad_id`, a customer identity, and a valid event timestamp can open the exception; other entry points stay at 24 hours. The seven days run from the ad-started inbound message and later messages do not extend that ad window.
- Referral events are persisted and matched by account, channel connection, and exact external customer ID so arrival before or after the first message is handled. The inbox timer uses the same effective expiry as the send guard. Migration `20261122160000_social_ad_messaging_window` adds the local referral ledger and conversation ad-window fields; it is applied only to local `ceasiunAuth` at `localhost:5432`.
- Verification: 17 focused referral, processing, and window tests pass; Prisma validation and migration status pass; TypeScript, focused lint, and the production build pass. Live Meta referral delivery and test-account sends remain unverified, and the Meta app must subscribe to the referral webhook.
- Next: continue remaining automation, campaign, and authorized Meta account validation. Overall goal remains active at approximately 64%.

## Actor-attributed AI handover (2026-11-22)

- The inbox AI takeover/resume endpoint now writes conversation changes through an account-scoped Prisma transaction and sets the authenticated actor context consumed by the assignment event trigger. Taking over assigns the conversation to the current agent and clears team ownership; resuming AI clears either owner, resets the reply budget, and preserves the existing activity note.
- No migration was needed. Three focused route tests cover human takeover assignment, releasing either assignment type, and rejecting a conversation outside the account. Across the assignment, team, comment, and inbox-filter suites, 35 focused tests pass. TypeScript, focused lint for this route, and the production build pass.
- Next: continue closing channel-specific automation and Meta account-validation gaps. Overall goal remains active at approximately 63%.

## Conversation team ownership (2026-11-22)

- Workspace admins can create and maintain account-scoped conversation teams from Members settings, using only members in the same workspace. Agents can assign a conversation to a team or an individual; the inbox history records team changes and the authenticated actor.
- Added `conversation_teams`, `conversation_team_members`, team assignment columns and assignment-history fields through migration `20261122150000_conversation_team_assignment`. It was applied only to local `ceasiunAuth` at `localhost:5432`; deleting a team is blocked while conversations remain assigned to it.
- The inbox has a “My teams” filter across channels, derived from account-scoped team membership. Team-owned conversations are excluded from the Unassigned filter; no schema change was needed.
- Verification: 15 focused inbox-filter tests and six team API authorization/lifecycle tests pass; TypeScript and the production build pass. Focused ESLint with the repository's Prettier rule disabled reports no errors (one existing image optimization warning on the inbox list). Live account rendering remains unverified.
- Next: extend actor attribution where appropriate and continue automation and authorized Meta validation. Overall goal remains active at approximately 62%.

## Conversation assignment history (2026-11-22)

- Agent assignment and clearing now use an authenticated, account-scoped API route. The database event trigger records the acting user in the same transaction; the inbox thread exposes a recent assignment-history view with previous/current assignee and actor names.
- Added nullable `actor_user_id` to `wacrm_conversation_events` and updated its trigger in migration `20261122140000_conversation_assignment_actor`, applied only to local `ceasiunAuth` at `localhost:5432`. Historical assignments and system/automation changes without an authenticated actor remain explicitly unattributed.
- Verification: 19 focused assignment/inbox tests pass, Prisma validation and migration status pass, TypeScript and focused ESLint pass, and the production build includes `/crm/api/conversations/[id]/assignment`. Live authenticated rendering is not verified.
- Next: extend actor-aware recording to other human-driven assignment paths and continue team assignment, automation, and Meta validation gaps.

## Assigned-to-me inbox view (2026-11-22)

- Added an inbox filter for conversations assigned to the signed-in agent. It works across WhatsApp, Instagram, and Messenger, includes open/pending/closed conversations, and returns no rows until an authenticated user ID is available.
- The filter uses existing account-scoped conversation data and assignment IDs; no database change was needed.
- Verification: 14 focused inbox filter tests pass, TypeScript and focused ESLint pass, and the production build passes. Live authenticated rendering remains unverified.
- Next: continue shared conversation assignment history and automation workflows, then complete live Meta validation and outstanding campaign setup.

## Persisted priority conversations (2026-11-22)

- Agents can mark or unmark a conversation as priority in the inbox. The priority star appears in the conversation list, and the Priority filter works across WhatsApp, Instagram, and Messenger.
- Added `is_priority` with default `false` and an account-scoped, authenticated update route. Migration `20261122130000_conversation_priority` was applied only to local `ceasiunAuth` at `localhost:5432`.
- Verification: 16 focused inbox and API tests pass, Prisma schema and migration status pass, TypeScript and focused ESLint pass, and the production build includes `/crm/api/conversations/[id]/priority`. Live account rendering remains unverified.
- Next: continue unified inbox details, assignment/automation workflows, eligible campaign support, and live Meta validation.

## Realtime unread badges by inbox channel (2026-11-22)

- WhatsApp, Instagram, and Messenger tabs now display the sum of unread messages in that channel; All displays the combined unread total. Legacy conversations without a channel are counted under WhatsApp, matching existing conversation normalization.
- Counts use the inbox conversation state, which already receives message and conversation updates through realtime and resets unread counts when the active conversation is read. No migration was needed.
- Verification: 12 focused inbox-filter tests pass, TypeScript and focused ESLint pass, and the production build passes. Authenticated live badge behavior was not separately exercised.
- Next: verify live unread behavior and continue the remaining unified inbox, assignment, automation, campaign, and Meta validation gaps.

## Per-campaign WhatsApp activity timeline (2026-11-22)

- Campaign detail now shows account-scoped daily sent, delivered, read, replied, and failed status events for 7, 30, or 90 days. Retries remain separate events; aggregate lifetime counters and event counts are labeled distinctly. Failure webhooks preserve Meta's event timestamp.
- Added `broadcast_recipient_events` and `failed_at` in migration `20261122120000_broadcast_recipient_event_history`, applied only to local `ceasiunAuth` at `localhost:5432`. Existing saved sent/delivered/read/reply timestamps were backfilled. Earlier failure times and overwritten retry cycles cannot be reconstructed; complete retry history starts from this migration.
- Verification: Prisma validation and migration status pass, 13 focused webhook tests pass, TypeScript and focused ESLint pass, and the production build includes `/crm/api/analytics/broadcasts/[id]`. Live authenticated rendering and Meta delivery are not verified.
- Next: verify account rendering and continue platform-specific campaign eligibility/reporting and the remaining shared workflows.

## Pipeline deal source by channel (2026-11-22)

- Pipeline analytics now break down open, won, and lost deals by WhatsApp, Instagram, Messenger, unattributed, and unavailable source. Attribution uses only the exact conversation ID already linked to each deal; it does not infer a source from contact identity, name, or phone.
- Conversation channel lookup stays within the current account through the existing CRM data layer. Deals without a linked conversation remain unattributed; linked conversations unavailable to the lookup are shown separately. Win rate uses only closed deals (won + lost). No migration was needed.
- Verification: the two focused attribution tests pass, TypeScript and focused ESLint pass, and the production build passes. Live account rendering is not verified.
- Next: broaden pipeline/source filters and remaining shared assignment, automation, campaign, and Meta verification gaps.

## Meta campaign eligibility and campaign UI (2026-11-22)

- Broadcast list and composer now state that sending is WhatsApp-only in this CRM. Instagram and Messenger marketing campaigns are not connected here and require separate Meta eligibility, opt-in, and account authorization.
- Official Meta documentation says the legacy Messenger Marketing Messages/Recurring Notifications flow is deprecated as of February 10, 2026, and describes a replacement Marketing Messages on Messenger API for Partners. The Instagram Messaging overview also lists a Marketing Messages API, but its specific send/eligibility contract has not yet been validated for this app. No legacy Recurring Notifications endpoint was added.
- The Channel Activity dashboard now also reports account-scoped aggregate WhatsApp campaign performance for campaigns created in the selected rolling period. Its delivery figures are current lifetime counters for those campaigns, not events occurring only within the date range. Per-campaign time-series reporting and Meta campaign reporting remain open. No schema migration was needed. Verification: the focused analytics suite passes (4 tests), TypeScript passes, focused ESLint passes, and the production build passes. Live Meta product access and test assets remain unavailable.
- Next: verify the replacement API's technical requirements and access eligibility from current Meta documentation and authorized test assets before implementing; add per-campaign time-series reporting and continue remaining shared workflows and end-to-end validation.

## Scheduled WhatsApp campaigns (2026-11-22)

- The final broadcast step can now schedule a campaign in the device's local time. The campaign remains a draft while contacts and frozen template parameters are persisted, then becomes `scheduled`; this prevents the worker from claiming a partial recipient list.
- Added a shared-secret cron endpoint that atomically claims due campaigns and uses the existing capped resume/delivery path, which rechecks current WhatsApp consent for every recipient. Template body parameters and media-header URL survive server-side delivery. Agents can cancel a campaign only while its scheduled time is still in the future; the resume planner rejects early or cancelled campaigns.
- No migration was needed because `scheduled_at` and the lock fields already existed. Verification: 45 focused broadcast/consent tests pass, TypeScript and focused ESLint pass, and the production build passes with the cron and cancel routes. Live Meta dispatch was not exercised. The local environment has no `AUTOMATION_CRON_SECRET`; deployment must provision it and call `/crm/api/whatsapp/broadcast/cron` on a schedule with the `x-cron-secret` header.
- Next: continue Meta-specific Instagram/Messenger Marketing Messages eligibility and campaign analytics, plus the remaining shared CRM workflows.

## WhatsApp campaign audience consent preview (2026-11-22)

- The broadcast audience step now previews contacts with the latest recorded WhatsApp marketing grant and a valid stored WhatsApp number, versus contacts that cannot currently be sent. CSV numbers are matched read-only against existing account contacts; unmatched numbers are shown as ineligible and are not created by preview.
- The preview API resolves its audience and consent records inside the authenticated account, applies excluded tags, is rate-limited, and returns no customer details. Existing direct-send and resume paths still independently fail closed without consent.
- Verification: four focused preview tests pass, TypeScript passes, focused ESLint reports no findings, and the production build passes with `/crm/api/whatsapp/broadcast/preview` included. Authenticated UI rendering remains unverified.
- Next: implement true scheduled WhatsApp dispatch (the schema field exists, but the wizard and due-time worker are not wired), then continue Meta-specific Instagram/Messenger marketing-message eligibility and campaign reporting.

## Omnichannel reply-goal reporting (2026-11-22)

- Extended channel and employee analytics to show what share of successful human first replies met the account's existing `replyTargetMinutes` goal. The authenticated analytics service reads that target within the caller's account; bot replies and unanswered customer messages do not count as successes.
- No schema change was needed. Verification: six focused analytics API/service tests pass, TypeScript and focused ESLint pass, and `npm.cmd run build` passes. Authenticated live-account rendering is not verified.
- Next: continue policy-compliant Instagram/Messenger campaign eligibility and broader campaign scheduling/reporting.

## Conversation resolution analytics (2026-11-22)

- Added an account-scoped conversation event ledger that records creation, status transitions, and assignment changes in PostgreSQL. The channel dashboard now reports resolved close cycles and average resolution time, grouped by channel and by the employee assigned when each close occurred.
- Resolution duration starts at the latest customer message during that open cycle (or the cycle start if there was no later inbound). The migration is additive and was applied only to the verified local `ceasiunAuth` database at `localhost:5432`; no production/Neon database was targeted. Earlier close cycles are not backfilled.
- Verification: five analytics API/service tests pass, Prisma schema validation and migration status pass (26 migrations current), PostgreSQL accepted the resolution query, TypeScript passes, focused ESLint passes with zero findings, and `npm.cmd run build` passes. A rollback-only trigger exercise could not run because the local database has no account/contact pair; live account rendering and Meta provider behavior remain unverified.
- Next: continue broader policy-compliant campaign scheduling/reporting gaps.

## Inbox-to-pipeline deal linkage (2026-11-22)

- Added an inbox action that opens the pipeline deal form with the active contact and conversation preselected. Deal forms can choose a conversation belonging to the selected contact, persist `conversation_id`, and open the linked thread.
- The Prisma compatibility layer validates that linked conversations belong to both the deal contact and the caller's account on insert and update. The existing nullable deal-to-conversation relation required no migration.
- Verification: three focused authorization tests pass, TypeScript passes, and `npm.cmd run build` passes with `/crm/pipelines` present. Focused ESLint on the changed UI and test files reports zero errors and one pre-existing missing-hook-dependency warning in `message-thread.tsx`; the data adapter retains three previously documented lint errors elsewhere. Live Meta behavior remains unverified.
- The full omnichannel CRM remains incomplete; current progress is approximately 52%. Continue with the remaining analytics, campaign eligibility, and shared workflow gaps documented below.

## Omnichannel CRM implementation (2026-11-21)

- Repository audit confirmed WACRM uses the official WhatsApp Cloud API and already has account-scoped contacts, conversations, messages, templates, broadcasts, automation/flows, assignments, and pipeline deals. Instagram/Messenger messages and comments now have durable intake paths, separate channel inbox views, social text replies, and channel-specific media attachments; broader operations remain in progress.
- Added a channel capability contract, centralized configurable Meta Graph API version, signed ten-minute OAuth state bound to channel/workspace/user, Instagram Business Login and Facebook Page OAuth start/callback flows, and encrypted token persistence. Messenger Page candidates are retained encrypted in a short-lived, user/workspace-scoped pending record until an admin selects the Page.
- Added admin-only channel connection diagnostics and a Channels settings panel with setup readiness, connection state, Messenger Page selection, and supported capability summaries. The diagnostics API does not select or return access tokens.
- Added Prisma models and additive migrations `20261121100000_omnichannel_foundation`, `20261121110000_meta_oauth_pending`, `20261121120000_meta_webhook_inbox`, `20261121130000_meta_webhook_processing`, `20261121140000_meta_conversations`, `20261121150000_meta_comment_management`, `20261121160000_meta_comment_actions`, and `20261121170000_meta_comment_action_actor`. All seven were applied to the configured local PostgreSQL database `ceasiunAuth`; no production/Neon database was targeted.
- Added `/crm/api/meta/webhooks` with a shared subscription challenge, channel-specific Meta HMAC signature validation, a capped body reader, per-event stable deduplication, account mapping that fails closed on ambiguity, and an encrypted durable event receipt table. Instagram comments/live comments and Facebook Page feed comments persist into the separate social-comments store. Instagram and Messenger text/postback events create channel-scoped contacts, identities, conversations, and messages through a retryable processor. Supported incoming image, video, audio, and document attachments are validated and archived in account-scoped private storage; the authenticated cron drains both queues.
- Added channel filters and labels to the shared inbox. Social text and media sends use `/crm/api/meta/messages` with encrypted tokens, permission/token checks, a 24-hour customer-service window, rate limits, and idempotency. Outbound attachments are resolved from account-scoped storage by the server; Instagram is limited to image, video, audio and PDF, while Messenger supports the existing image/video/audio/document picker. Signed delivery/read events update outgoing statuses monotonically; Messenger/Instagram echoes can reconcile an ambiguous send only against the exact connection-scoped customer and a unique recent matching pending text.
- Added a Channels tab to contact details and an account-scoped identity-link route. Authorized agents can explicitly move a WhatsApp/Instagram/Messenger identity to a contact; the exact identity's comments, matching conversations, and linked deals follow it, and an internal note records the change. Social replies resolve the recipient from that conversation's exact latest inbound sender and refuse ambiguous threads. The previous contact record remains. Display names are never used to select or merge identities.
- Added `/crm/comments` and account-scoped comment list/action APIs. Agents can publicly reply, privately reply to eligible Instagram and Facebook Page comments, hide/unhide, delete, or locally resolve comments. Instagram private replies are limited to non-Live comments within seven days; Messenger uses Meta's Page Messages `recipient.comment_id` flow. A database reservation prevents duplicate private sends, and ambiguous outcomes are not replayed. The cron marks stale processing actions `unknown` without retrying the external send; admins can now record a verified sent/not-sent outcome after checking Meta. This reconciliation never resends the action. Exact channel-connection identities link comments to an existing contact and conversation; display-name matching is never used. Admins can now resume a cursor-persisted comment-history import across all accessible IG media or published Page feed posts, including comment pages, with retry/backoff and a recent connected-media picker for automation rules. The separate comment action can disable/re-enable comments on known non-Live Instagram media. Imports are idempotent and share the webhook store. Page-wide comment disabling is unavailable because the Page Post Comments API does not support that update; richer analytics remain incomplete.
- Social comments can now be assigned to workspace members, filtered to unassigned or current-user work, and reassigned only while open/hidden. The account-scoped API verifies assignees against the caller's workspace and appends actor/from/to assignment history. Additive migration `20261122100000_social_comment_assignments` was applied to local `ceasiunAuth` at `localhost:5432`; no production database was targeted.
- Extended the shared automation engine for Instagram/Messenger inbound text, first-inbound, keyword, postback, social-comment and Instagram-mention triggers. Comment and mention rules can filter by the exact connected account and select recent media from that account, while still allowing a manually entered platform media ID. Comment rules also filter by channel, keywords and linked-contact status. Comment replies use the guarded public/private action service. Business-authored events and comment edits/moderation updates do not start runs. Per-automation event keys and deterministic action keys prevent duplicate platform replies. Social DM sends retain the existing identity, permission, token, 24-hour-window, idempotency, and takeover checks. Broader channel-aware assignment/handover controls, mention automation reply steps, workflow analytics, and Meta-specific marketing-message campaign APIs remain incomplete.
- Added migration `20261121180000_social_comment_automation` for nullable automation event keys and its unique index; it was applied only to local PostgreSQL `ceasiunAuth` after confirming `localhost:5432`. Production/Neon was not targeted.
- Human takeover is now visible from the inbox even when AI auto-reply is not configured. Taking over pauses WhatsApp automation/flow sends and Instagram/Messenger automated DMs, while manual sends remain available; active WhatsApp flows do not consume inbound messages during the pause. Takeover and resume are recorded as contact activity notes. Existing comments automations remain comment-scoped and do not share a DM conversation pause.
- Added an Instagram `social_mention_received` automation trigger for mentions in comments and captions. Mention receipts use the encrypted webhook queue and retry worker; content is fetched from the referenced Instagram comment/media using a connected account with both `instagram_business_basic` and `instagram_business_manage_comments`. Rules can filter by mention type, keyword/match mode, media ID, and exact linked-contact status. Only an already-linked exact Instagram identity is attached as the contact. Self-authored mentions are skipped, and entry timestamps distinguish separate caption mentions on the same media while preserving webhook retry deduplication. The trigger has no mention-specific automation reply step; manual mention history and reply are implemented. Live Meta behavior remains unverified.
- Mention slice verification: focused Meta and automation suites pass (107 tests across 5 files), TypeScript passes, focused ESLint reports zero errors (two existing Fast Refresh warnings in the automation builder), and the production build passes. Live Meta behavior remains unverified.
- Added durable Meta thread ownership fields to conversations and processed Instagram/Messenger pass/take control handovers plus Business Agent handoff notices. A confirmed different owner or idle/unknown state blocks social sends; the inbox warns the agent while keeping local takeover separate. Migration `20261121190000_meta_conversation_routing` was applied only to local `ceasiunAuth` at `localhost:5432`. Prisma's normal migration command stopped because an older applied migration file has drift; this additive SQL was applied directly and recorded without resetting the database. All 21 migrations now report current.
- Messenger inbox threads now refresh Meta ownership on open and every 30 seconds using the Page Conversations edge. The refresh requires the exact latest inbound Page-scoped customer identity, `MESSAGING` Page task, and `pages_messaging`, `pages_manage_metadata`, and `pages_read_engagement` permissions. Confirmed `is_owner` values update the local send guard; a missing field leaves existing state unchanged. The current Instagram Business Login connection does not use this Page endpoint and remains event-driven. No migration was needed.
- Ownership refresh verification: six service cases plus routing/send and API route suites pass (17 tests total); TypeScript and production build pass. Focused ESLint reports zero errors and one existing warning in `message-thread.tsx`. Live Meta response is unverified.
- Added `/crm/mentions` and account-scoped Instagram mention history for comment and caption @mentions. The webhook worker stores mentions idempotently and attaches only an exact already-linked identity. Agents can use Meta's Instagram `/mentions` endpoint to publish a reply; a durable reservation allows one attempt, and ambiguous/expired in-progress sends become `unknown` without automatic replay. Migration `20261121210000_instagram_mentions_management` is applied only to local `ceasiunAuth` at `localhost:5432`.
- Mention verification: 12 focused mention/webhook tests pass; Prisma validation and local migration status pass; focused ESLint reports zero errors. The production build and its TypeScript check pass, and the build includes `/crm/mentions` plus both mention APIs. Live Meta replies remain unverified.
- Added an account-scoped channel-activity dashboard card using local CRM records: current open conversations, incoming messages, successfully sent outgoing messages, social comments received by external timestamp, and completed public/private comment replies. The card follows the dashboard's 1/7/30/90-day range and refreshes periodically. It does not infer ad reach or other data unavailable in CRM records; no migration was needed.
- Analytics verification: three service/API tests pass, TypeScript passes, focused ESLint has zero errors, and the production build passes. Live account data was not available for an authenticated runtime check.
- Extended the analytics card with channel and employee filters plus an account-scoped employee table. It reports successfully sent messages attributed to actual agent sender IDs for the selected period and currently open/pending conversations by their current assignee. It does not claim historical ownership, response time, or resolution attribution. No migration was needed.
- Employee analytics now also reports average first human response time by channel and employee. It pairs in-period customer messages with the first successful employee reply before the next customer message, excludes unanswered messages and bot replies, and attributes the reply using its stored sender ID. Current open/pending assignment counts still represent current ownership, not historical assignment.
- Employee analytics verification: five focused metric/API tests pass, TypeScript and the production build pass. Focused ESLint passes with the repository's Prettier formatting rule disabled; the normal focused lint command reports formatting-only findings in these legacy-style WACRM files. Authenticated live account rendering remains unverified.
- Comment assignment verification: six focused comment API tests pass, including account roster filtering, invalid assignees, clear assignment, and closed comments. Prisma validation/client generation, TypeScript, and local migration status pass. The final production build includes `/crm/api/meta/comments/[id]/assignment`.
- Added an append-only, account/contact/channel-scoped marketing-consent ledger with source, evidence reference, effective timestamp, and authenticated actor. The contact Channels panel can record grants and withdrawals; the latest event controls eligibility. WhatsApp dashboard sends, API broadcasts, and broadcast resume delivery now fail closed without a current grant. Instagram/Messenger general broadcasts remain unavailable; their separate Meta opt-in product support and eligibility are not implemented. Migration `20261122090000_wacrm_marketing_consent` was applied additively only to local PostgreSQL `ceasiunAuth` at `localhost:5432` and recorded as applied.
- Campaign consent verification: 43 focused consent, contact API, broadcast, resume, and channel-capability tests pass; Prisma validation/client generation, TypeScript, focused ESLint, and the production build pass. Live Meta send behavior remains unverified.
- Current completion estimate: approximately 52% of the requested full omnichannel CRM scope. Meta-specific campaign sending, resolution and historical conversation assignment analytics, broader cross-channel assignment, additional channel capabilities, and live Meta verification remain substantial work. This is a scope estimate; the system is not production-ready.
- Routing slice verification: focused ownership/webhook/send/automation suites pass (84 tests across 5 files), TypeScript and production build pass, and focused ESLint reports zero errors with one existing missing-hook-dependency warning in `message-thread.tsx`. Meta routing requires configuration and current ownership delivered by Meta; live routing remains unverified.
- Added `20261121200000_resumable_social_comment_sync`, a per-connection durable job with persisted post/comment cursors, bounded worker batches, exponential retries and stale-job recovery. Confirmed `localhost:5432` / `ceasiunAuth`, applied the additive SQL, and recorded it; no production database was targeted. Graph pagination also reads cursors embedded in `paging.next` and fails safely when a continuation cursor is missing. The Facebook history reader uses the Page Feed endpoint and published-post filter.
- Added admin import progress/resume/retry UI and a connected-account media picker for comment/mention automation. Automation filters now bind the media ID to the exact social connection, preventing coincidental ID matches across accounts.
- Verification for this slice: Prisma validation and migration status report the local database up to date (22 migrations); focused social comment tests pass (13 tests), automation engine/validation tests pass (92 tests), and `tsc --noEmit` and production build pass. Focused ESLint has zero errors; two existing Fast Refresh warnings remain in the automation builder. Live Meta account import remains unverified.
- Verification for this continuation: Prisma validation/client generation, 129 focused tests across automation, flow, social comment, social send, and takeover guards, TypeScript, focused ESLint (two existing Fast Refresh warnings), and the production build passed. Live Meta behavior remains unverified.
- Local environment inspection found Meta app ID and OAuth callback URI are not configured, and the configured encryption-key format does not pass the application's key validation. No values were printed or changed. OAuth cannot currently be completed until credentials and a valid key are configured; App Review, external business assets, and live Meta behavior remain unverified.
- Verification passed TypeScript, 141 focused Meta/automation tests across 16 files, 2 contact-identity route tests, 2 comment-action reconciliation route tests, focused ESLint with the repository's existing Prettier rule disabled, and the production build. Focused ESLint reports two existing fast-refresh warnings in the automation builder. Live Meta delivery remains unverified because the local Meta app credentials and encryption-key format are not ready.
- Next: continue policy-compliant campaigns and analytics filters/performance reporting, then broaden shared assignment workflows. Configure Meta credentials and a valid encryption key before live testing. The CRM is not complete yet.

Audit baseline: 2026-11-18. This describes repository code, not deployment or production data.

## Current demo delivery (2026-11-18)

- Added an explicitly selected local demo mode for `npm run dev`; it is disabled in production.
- Added a versioned local-file repository, linked synthetic seed records including 21 fictional employees, demo import/export/reset/persona controls, and repository tests.
- Fixed Demo Workspace sidebar navigation and aligned demo inquiry/project API fields with the screens' expected response shapes; the Admin Demo screen now explains when database mode disables its controls.
- Connected public inquiry intake and CRM inquiry/lead/follow-up/client APIs, conversion workflows, and project list/create/status APIs to the local repository while retaining Prisma paths for database mode.
- Replaced the empty `/dashboard` home page with a demo-data overview and added CRM role scoping for demo personas.
- See `DEMO_MODE_AND_INVENTORY.md` for the tested module inventory and gaps. Seed records in HR, finance and support are sample domain data, not complete modules.
- No database migration was applied in this delivery. The CRM migration had already been applied to the prior local PostgreSQL instance in the preceding task.
- Verification: production build passed; demo repository suite 2/2; CRM/demo Playwright suite 18/18 across desktop/mobile. Focused ESLint on new demo files has no errors. A prior full-repo lint scan reported 24,907 findings (24,817 errors and 90 warnings), mostly formatting; the full count was not rerun after formatting new files. Broad invoice browser tests timed out on the existing `/en` route (details in `DEMO_MODE_AND_INVENTORY.md`).
- Follow-up verification (2026-11-19): Chrome against the running dev app confirmed sidebar navigation to `/dashboard/admin-demo`, inquiry rendering, and in-progress project rendering with no browser errors. `npx tsc --noEmit` passed; focused ESLint reported zero errors and three existing Fast Refresh warnings in `TeamDashboardShell.tsx`. Playwright could not start its separate configured server because an existing Next dev server already held the project lock.

## Dashboard/auth/bookings delivery (2026-11-19)

- Moved the internal workspace pages from `/team/*` to `/dashboard/*`; old `/team/*` paths redirect to the matching dashboard route. The dashboard layout and relevant API paths enforce a signed demo session when temporary demo auth is enabled.
- Added a two-step, database-free local demo sign-in with prefilled credentials and OTP. Session/challenge cookies are HTTP-only, signed, expiring, and cleared on sign-out. The temporary credentials live only in `src/lib/demo-auth-config.ts`.
- Removed the obsolete `/admin` panel and public Admin Desk link. Removed the Developer navigation group and Event quota sidebar panel while preserving employee management routes and services.
- Added a separate Bookings route. It shows clearly labelled fictional records without Google credentials, and uses a server-side, read-only Google Calendar connection when configured. See `GOOGLE_CALENDAR_BOOKINGS_SETUP.md` for required OAuth environment variables and booking-selection rules.
- Verification: Next route type generation, TypeScript, and focused ESLint passed. Direct HTTP checks confirmed unauthenticated dashboard/API requests are redirected/denied, demo credentials plus OTP establish a session, authenticated dashboard/bookings requests succeed, and the disconnected feed is labelled Demo. ESLint reported five existing Fast Refresh warnings and no errors. Browser UI verification and production build remain unverified because the already-running Next dev server is using the `.next` output and repeatedly refreshing after the route move; restart it before browser/build verification. Google credentials are not configured, so live synchronization remains unverified.

## WhatsApp CRM route namespace fix (2026-11-20)

- Kept WACRM pages and APIs under `/crm`; `/crm` now redirects to `/crm/dashboard` instead of Ceasiun's `/dashboard` workspace.
- Updated WACRM navigation, page transitions, frontend API calls, invitation and auth callback URLs, WhatsApp webhook URL, and CRM icon to use `/crm` paths. Removed the page-level login redirect from the WACRM dashboard shell.
- Existing API account/session checks remain. `/crm/api/whatsapp/health` now resolves but returns 401 without a WACRM Supabase session.
- Verification: production build passed. Production HTTP checks returned 200 for all ten WACRM sidebar pages; `/crm` redirects to `/crm/dashboard`. Health API route resolves but still requires a WACRM account session.

## CRM module and font repair audit (2026-11-20)

- Fixed the embedded WACRM layout to inherit the host document instead of nesting another `<html>`/`<body>`. Scoped its Inter font variable to `--font-crm-inter` and connected the CRM font tokens to it, removing the self-referencing sans token and undefined mono token. The CRM theme boot script now runs from the host root layout before interactive hydration. Chromium against the production build verified Inter as the computed font on CRM navigation and confirmed its font face loaded.
- Fixed callback destination handling so `/crm` and known legacy CRM paths stay under `/crm`; invalid or host-workspace destinations fall back to `/crm/dashboard`. Fixed a migration artifact in WhatsApp identity cleanup that incorrectly stripped ordinary `@username` handles.
- Added explicit validation for the WhatsApp encryption key format. A malformed key now produces an actionable configuration error instead of an opaque crypto error; the key itself is not logged or recorded.
- Marked all three service-role Supabase client helpers as Next.js server-only modules. Updated the stale TanStack ESLint restriction, registered the Next plugin and current Next-bundled React Hooks rule definitions, and documented the intentional control-character filename sanitizer regex.
- Added `private, no-store` response headers for all `/crm` routes in the host Next.js config. Re-enabled the previously excluded WACRM config test and pointed it at the host config. Added a 10-second Vitest default so the large AI-usage cap test is stable under parallel load.
- Verification: production build passed and includes all ten CRM sidebar pages plus CRM API routes; TypeScript passed; all 156 CRM/WACRM test files passed (1,678 tests). Chromium against the production build returned 200 for all ten sidebar pages, loaded all checked CRM font assets, confirmed Inter as computed navigation font, and reported no JavaScript exceptions. `/crm` redirects to `/crm/dashboard`; the account-scoped health API returns 401 (not 404) without a WACRM session and has `private, no-store`. The callback rejected an external `next` destination; an invalid webhook signature returned 401; unconfigured cron returned 503. No migration was applied.
- Environment audit checked only presence/format, not secret values: `ENCRYPTION_KEY` does not match the documented 64-hex-character format; `AUTOMATION_CRON_SECRET` and `META_APP_ID` are absent. Existing encryption keys were left untouched. WhatsApp token encryption and some scheduled/Meta integration behavior therefore remain configuration-dependent. The WhatsApp health API is present but intentionally account-scoped and returns an auth error without a WACRM session.
- Focused CRM/WACRM ESLint passed with the Prettier rule disabled (`eslint src/app/crm src/wacrm/src --rule 'prettier/prettier: off' --quiet`). The repository has a broader formatting baseline, so this does not claim formatting consistency for every copied file.
- The last successful dependency audit after compatible lockfile fixes reported 20 advisories (16 high, 4 moderate) whose remaining fixes require major upgrades/downgrades. A fresh audit could not reach the npm registry in this verification environment. No forced major-version changes were applied.
- All page routes render without a Ceasiun dashboard login redirect. Data/action APIs remain account-scoped: without a WACRM session, account-backed content cannot load; the no-session browser check showed protected API responses and loading placeholders. This intentionally awaits the user's later CRM account/integration direction and was not weakened by making APIs public.

## Current implementation

- Next.js App Router, TypeScript, Better Auth, Prisma 7, PostgreSQL.
- Public business website and internal team dashboard are present.
- Authentication, employee profile management, client organization/membership schema, and protected Super Admin employee management are present.
- Team project records and APIs are database-backed, but use a free-text organization field and broad team authorization.
- Public inquiries and team CRM records use PostgreSQL in database mode and the demo repository in local demo mode. Rich client profiles still use browser secure storage and demo initialization.
- Calendar, CometChat-based chat, quotation/invoice document generation, receipts, and payment vouchers have routes/components. No general ledger or completed client portal has been verified.

## CRM foundation delivered in source

- Added Prisma models and an additive migration for inquiries, leads, follow-ups, contacts, client accounts, audit events, and encrypted legacy archives.
- Public inquiry form now submits to a rate-limited, validated, idempotent API. Team routes support scoped inquiry/lead access, assignment, pipeline/temperature changes, follow-ups, and audited conversions.
- Added a lead pipeline workspace and shared client-account section. Projects can link to client accounts by stable ID.
- Added reviewed browser-data import with demo filtering and an encrypted, downloadable source archive.
- Public intake captures country; attachment contents are not yet stored (only selected file names are retained).

## Remaining CRM gaps

- The CRM migration has been applied to the prior local PostgreSQL database; production migration status is unknown. The demo transaction/idempotency/role/follow-up scenarios pass, but PostgreSQL-backed workflow tests have not been run.
- Rich client profile CRUD, historical project/document association, and broader project access scoping remain incomplete.
- The calendar still uses in-memory sample events; dashboards, client portal, and accounting remain follow-on work.

## Current delivery status

The CRM foundation is implemented in source but is not production-ready until the migration is safely deployed and database-backed workflow/permission tests pass. Deployment configuration, production database state, and live integration behavior are not verified here.

Update this file after each significant implementation or verification pass.

## WACRM Team auth and Prisma migration continuation (2026-11-20)

- The approved ownership mapping has been applied: one shared Customer Operations workspace is owned by the active Team Super Admin. The only source business records were imported (one pipeline and five stages); old CRM auth profiles, accounts, invitations, and their passwords were excluded.
- Customer Operations API and data access now use the active Better Auth Team cookie, Team role ceiling, Prisma, and PostgreSQL. The WACRM compatibility client forwards auth/session checks to Better Auth and fluent data operations to the protected Prisma API; it does not create or use Supabase auth sessions. WhatsApp config/webhook and media storage use the Prisma system client and PostgreSQL byte storage.
- Legacy WACRM invitation redemption and member role/removal APIs are retired. The CRM roster is read-only and Team Super Admin/Admin users are directed to Team user management. Removed the CRM invitations Prisma model/table; profile/roster reads map to active Team users.
- Added WACRM Prisma relation metadata and database foreign keys, the storage table, unique/index constraints, and a PostgreSQL `wacrm_dashboard_overview` function. The function was executed successfully against local `ceasiunAuth`; all expected dashboard JSON keys were returned. `DATABASE_URL` was not switched to Neon; do not disclose or alter its value without direction.
- Verification on 2026-11-20: `npx prisma validate`, `npx prisma generate`, `npx prisma migrate status` (11 migrations, current database up to date), `npx tsc --noEmit`, and `npm run build` passed. Live Meta/WhatsApp delivery and any Neon/production database remain unverified. Do not claim these integrations are production-ready from local checks alone.

## WACRM list-query and error-state repair (2026-11-21)

- Fixed the Prisma compatibility adapter's `orderBy` mapping: scalar sort fields now use Prisma `SortOrder` strings instead of `{ sort }` objects, which caused list queries for templates, flows, automations, notifications and other ordered CRM data to fail validation. Existing explicit tie-break ordering remains in place; PostgREST null-placement hints are not passed through because this generated client rejects that input shape.
- Updated API-key rich-text renderers to normalize translated children with `React.Children.toArray`, addressing the reported missing React key warning.
- Improved template, flow, automation and notification load failures with readable retry states. Detailed query exceptions remain in browser/server logs rather than being exposed as the whole page message. Fixed the AI settings loading label and made the AI Agent tabs wrap on narrow screens.
- Verification: `npx tsc --noEmit` and `npm.cmd run build` passed; focused ESLint passed for all seven touched UI files. Linting the shared data adapter reports three existing issues elsewhere in that file (two `any` types and one `prefer-const`), not in the changed ordering block. No tests, migration, browser session, or live provider operation was run. The UI/API still requires an authenticated, linked Team user and the configured local PostgreSQL database; production and Meta behavior remain unverified.

## Team dashboard WACRM integration (historical snapshot, superseded below; 2026-11-20)

- Started the requested WACRM move to Better Auth + Prisma/PostgreSQL. Prisma now models the 36 CRM business tables; Supabase auth profiles and invitations are excluded. Additive migration `20261120170000_wacrm_prisma_schema` was applied to the configured current PostgreSQL database (`ceasiunAuth`). The user clarified Neon may be a later target.
- The WACRM source has two old accounts and two auth profiles, but no active Team user email matches. Business data is otherwise empty except for one pipeline and five stages. The source accounts/profiles have not been copied. The user directed us to discard Supabase-auth users and use Team cookies/roles; ownership treatment for old records remains to be approved.
- Added a one-time importer at `scripts/migrate-wacrm-data-to-prisma.mjs`. It is prepared to create one shared Team CRM workspace and map non-null legacy user references to the active Team Super Admin, but automatic review blocked the transfer because it changes account and record ownership. Do not run until the user approves that mapping or chooses another ownership strategy. Prisma validation/client generation, importer syntax, and `npx tsc --noEmit` passed.
- Clarified the no-profile access response: a Team user must be invited to the intended WACRM account by that account's owner and accept the invitation while signed in to Team. This preserves account isolation and prevents guessing which customer account to expose.
- Fixed the Customer Operations access message caused by requiring Better Auth `emailVerified` even though Team provisioning does not send verification emails. Access continues to require an active Team session, same-email WACRM profile with a confirmed WACRM email, account membership, and a WACRM role within the Team role ceiling. `npx tsc --noEmit` passed after the fix.

- Mounted WACRM Inbox, notifications, contacts, pipeline, broadcasts, automations, flows, AI agents, and settings beneath the existing Team dashboard at `/dashboard/customer-operations/*`; retained `/crm/*` page URLs as redirects and kept `/crm/api/*` routes available.
- Added a Team-to-WACRM session bridge. Customer Operations requires an active Better Auth Team account, a same-email WACRM profile with a confirmed WACRM email, an existing WACRM account membership, and a WACRM role no higher than the Team role ceiling. The Team email verification flag is not required because Team provisioning does not issue verification emails. Team sign-out clears the delegated WACRM session.
- Preserved the invitation workflow inside the Team experience. Legacy `/crm/join/:token` links redirect to the integrated acceptance screen; redemption requires an authenticated active Team session, checks the invitation role against the Team role ceiling, and then uses the existing atomic WACRM redemption RPC. A WACRM data identity is provisioned only for a valid invitation; the RPC performs the membership change. No migrations were applied.
- Reused the existing WACRM Supabase data, RLS, realtime, Storage, and RPC behavior. Account API routes using `getCurrentAccount` / `requireRole` validate the Team identity. Direct browser Supabase requests now pass through a shared short-lived Team authorization check; the embedded shell revalidates periodically and clears access on failure.
- Added WACRM overview widgets below the existing Team dashboard overview; they remain absent if no linked account can be established. WACRM styles are scoped to the embedded area to avoid overriding the host dashboard theme.
- Routed CRM password changes and "sign out everywhere" through the Team Better Auth account. The CRM profile email is now read-only so it cannot diverge from the verified Team email that secures the identity link.
- Added Team password-recovery and reset screens. Better Auth sends reset emails through the existing Nodemailer sender; `NODEMAILER_EMAIL` and `NODEMAILER_PW` are not present in the local env files, so email delivery needs deployment configuration.
- Verification: after the Team password-recovery changes, `npm run build`, `npx tsc --noEmit`, focused ESLint, and all 158 CRM/WACRM test files passed (1,687 tests). The build lists all ten Customer Operations modules, their nested workflow routes, both Team-WACRM auth endpoints, and Team password-recovery routes. No production identity pairing, live Meta integration, email delivery, or interactive invitation redemption was exercised. Local demo-auth accounts do not satisfy Better Auth checks and cannot access WACRM.
- Existing WACRM screens still use Supabase for RLS-scoped reads/writes, realtime, and Storage. REST/Storage calls revalidate Team authorization at least every 15 seconds; realtime connections are refreshed by the embedded shell every four minutes and on tab return. That leaves a short revocation window for already-open realtime connections. Live deployment credentials and account pairings must be validated before production enablement.

## WACRM Team auth and Prisma migration progress (historical snapshot, superseded above; 2026-11-20)

- The user authorized merging the two legacy WACRM account spaces into one `Ceasiun Customer Operations` workspace, owned by the Team Super Admin. The approved one-time importer copied 6 populated business records: one pipeline and five stages. Old WACRM account/profile/auth-user records and invitation records were excluded. The schema migration created the WACRM business tables in the current `DATABASE_URL` target. No `.env` connection value was changed or exposed.
- WACRM access now resolves Better Auth's Team cookie, active Team user, Team role ceiling, and shared Prisma workspace. A private, rate-limited Prisma data endpoint scopes table operations to that workspace; legacy WACRM login/signup/recovery pages redirect to Team `/auth`. A compatibility browser client routes CRM fluent queries through that API. WACRM's legacy profile query shape is backed by Team users, and profile edits update the signed-in Team user's name/avatar.
- TypeScript and `prisma validate` pass. Migration deploy/status and the six-row import were previously verified against the current local PostgreSQL target.
- This is an in-progress migration, not a complete replacement yet. CRM RPC operations still return an explicit “not moved to Prisma yet” error; file storage endpoint is not implemented; the WhatsApp webhook still uses Supabase service access; invitation and a few other server routines need conversion. The Prisma schema currently lacks the full FK/index constraints from the old database. Those areas must be completed before CRM workflows can be called fully database-integrated. No production/Neon target was verified.

## WACRM Prisma data-path continuation (historical snapshot, superseded above; 2026-11-20)

- Added Prisma-backed `wacrm_storage_objects` (16 MB bounded objects, account-scoped paths, Team-cookie access, signed expiring URLs for Meta media delivery) and deployed its migration to local `ceasiunAuth`.
- The WhatsApp webhook and WhatsApp config routes now use the Prisma-backed system client instead of Supabase service-role clients; inbound media mirroring writes to PostgreSQL storage. Legacy CRM account invitations, member role/removal, and ownership transfer are retired so Team user management remains the source of membership and role changes. The roster reads active Team users.
- Added Prisma implementations for RPC-backed presence, atomic counters/claim, broadcast leases/recipient creation, flow graph replacement/timeouts, contact tag filtering, AI knowledge search, inbound conversation summary updates, and webhook failure counting. Added core uniqueness/query indexes as a deployed Prisma migration.
- Verification: `npx tsc --noEmit`, `npx prisma validate`, `npx prisma migrate status`, and `npm run build` passed. The local DB reports all 8 discovered migrations applied.
- Superseded implementation note (2026-11-24): `dashboard_overview` now runs through the protected Prisma RPC allowlist and account-scoped PostgreSQL function; embedded relations found in the current CRM call sites are resolved by the compatibility adapter with account scoping and selection projection. Other runtime details (Meta callback delivery, signed media URL from the deployed public hostname, and production database state) need live deployment verification. This is still not a fully verified end-to-end CRM migration.

- Auth maintenance switch correction (2026-12-12): local .env and .env.example now set NEXT_PUBLIC_AUTH_ENABLED=true; wrangler.jsonc production var was already rue. Missing/false still intentionally disables login and private dashboard APIs through src/lib/auth-maintenance.ts. Restart the Next dev server after changing this build-time variable. Resend setup remains required for OTP email delivery.

# Password recovery (2026-12-13)

- Forgot-password and reset-password routes now use the focused password form visual system and present the recovery as request, inbox, and new-password steps. Reset tokens expire after 15 minutes; the new branded Resend template has a clickable reset button and says to ignore the email if unsolicited. The server page queries the Better Auth verification record and user before rendering password fields; a missing, expired, consumed, or invalid link only shows the request-new-link path. Reset requests have an atomic five-minute per-email cooldown across browsers plus a three-per-five-minute IP cap; email identities are HMAC-hashed into the existing rateLimit table. Throttled and unknown-account requests return the same generic confirmation, so neither accounts nor cooldown state are disclosed. Successful resets revoke existing sessions and clear forced temporary-password status. No migration or dependency added.
