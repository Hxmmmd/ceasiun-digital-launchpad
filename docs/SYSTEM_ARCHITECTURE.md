# System Architecture

## Current stack

> **Current deployment:** this application is deployed through `@opennextjs/cloudflare` to Cloudflare Workers; Next.js App Router/Route Handler work must use the Next Node runtime supported by the adapter. See the canonical standard linked above for actual runtime, binding and version details.

- Next.js App Router with React and TypeScript under `src/app`.
- Better Auth with Prisma adapter; server session lookup is used by API routes.
- PostgreSQL through Prisma 7; generated client lives under `generated/prisma`.
- Tailwind and shared UI primitives alongside existing custom dashboard styles.
- Playwright is installed for browser-level workflows; ESLint and the Next production build are available.

## Current boundaries and persistence

- Public pages and protected internal `(dashboards)/dashboard` routes coexist in the same Next.js app. `/dashboard/*` is a compatibility redirect to `/dashboard/*`.
- Temporary local dashboard authentication uses a short-lived signed HTTP-only challenge/session cookie in the current demo auth path. It is isolated in demo auth configuration and does not create Better Auth or database records. When disabled, the dashboard layout falls back to the existing Better Auth session. (Historical architecture notes may mention `src/proxy.ts`; see current handoff for the active redirect convention.)
- Team layout mounts `TeamDashboardShell` and a client-side `ClientManagementProvider`.
- Legacy client management initializes demo records and persists edits through browser secure storage. Shared CRM client accounts are available, but the older rich profile editor remains browser-backed; reviewed imports retain a private encrypted archive.
- Inquiry management now uses `/api/inquiries` and authenticated `/api/team/crm/inquiries` PostgreSQL records. Legacy browser records remain available through review/import; sample fixtures are excluded.
- Team projects use `/api/team/projects` and Prisma `TeamProject`; new projects can link to a CRM client account by ID while the legacy free-text organization field remains.
- Existing schema contains Better Auth user/session/account records, employee profiles/files/audit, client organizations/memberships, team projects, and CRM inquiry/lead/follow-up/contact/client-account/audit/archive records.
- Local development now has an explicitly selected `BUSINESS_DATA_MODE=demo` path. The `BusinessRepository` contract in `src/lib/business-repository.ts` selects a local adapter backed by `src/lib/demo-store.ts` and ignored `.data/ceasiun-demo.json`; CRM/project route handlers use it before querying Prisma. Production `NODE_ENV` disables this adapter.
- Calendar currently uses in-memory demo events. Chat uses CometChat packages and an external configured service. Invoice/quotation generation and browser-secure drafts are present, but a financial ledger/accounting model was not found.
- Bookings uses a separate server-side Google Calendar events feed when configured; absent credentials produce clearly marked demo records. It does not populate the general Calendar agenda. See `GOOGLE_CALENDAR_BOOKINGS_SETUP.md`.

## Architecture direction

Keep Next.js route handlers as the server boundary, Zod for request validation, Prisma transactions for conversions, and shared authorization helpers for CRM access. Treat PostgreSQL as authoritative for shared business records. Link projects and CRM/client records with stable foreign keys while retaining legacy display fields during a safe transition. Keep public intake separate from authenticated team mutation routes. Avoid returning private notes or unrelated organization data to public callers.

For database-free demonstrations, keep the JSON repository behind the API boundary. It is a single-process development adapter only and must not become a production fallback. Add operations through repository/service contracts or explicit route adapters rather than reading the demo file inside React components. Validate imports before replacing the store and retain source browser data until import is reviewed.

## Known constraints

Existing user data may exist only in one browser's storage; it cannot be discovered or migrated by a database migration alone. Provide an explicit authenticated review/import path and exclude known demo records. Do not run a production migration or assume database connectivity as part of local code changes. Existing uncommitted repository changes are part of the starting workspace and must be preserved.
# System Architecture

> **Deployment/runtime authority:** read [Cloudflare Workers and OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md) for the version-aware runtime, feature matrix, bindings, data, cache, security, and deployment contract. This overview describes product architecture; it does not override the adapter standard.
