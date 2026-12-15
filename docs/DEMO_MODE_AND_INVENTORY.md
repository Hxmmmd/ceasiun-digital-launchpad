# Demo Workspace and Current Implementation Inventory

## Purpose

The app now has an explicit, local-only demo mode so core relationship and delivery flows can be exercised without a PostgreSQL server. Run `npm run dev` to launch the local demo workspace. The development launcher selects `BUSINESS_DATA_MODE=demo` unless the operator explicitly sets a different value. `isDemoMode()` also requires a non-production Node environment, so a production server cannot silently use local demo storage.

## Demo data and safeguards

- The `BusinessRepository` contract and local adapter are in `src/lib/business-repository.ts`; file persistence and seed generation live in `src/lib/demo-store.ts`. The repository initializes `.data/ceasiun-demo.json` and writes replacements atomically. `.data/` is ignored by Git.
- The seed contains 21 synthetic employees and linked clients, contacts, inquiries, leads, follow-ups, projects, tasks, milestones, time entries, quotes, contracts, expenses, income, vendors, purchase orders, attendance, leave, payroll, calendar items, conversations, tickets, documents, assets, audit events, and notifications.
- Employees use reserved `.demo` email addresses. The records are fictional and must not be treated as real staff or customer information.
- The Demo Workspace dashboard page has been removed. The local-only `/api/team/demo` control endpoint remains for other demo data workflows and CRM end-to-end fixtures; it is disabled outside demo mode. Role changes are stored in development cookies; server APIs still scope CRM data by role and owner.
- Invalid/import-incompatible data is rejected. Import requires all supported collections, 21 employees, and valid project-to-client links. It replaces the demo workspace only after validation.
- The reviewed legacy browser import still leaves the browser copy untouched and excludes known demo records. In demo mode, imported legacy records are added to the local workspace; the source archive is not retained server-side. Export the workspace separately for a backup.
- No migration was applied as part of this demo-mode delivery. The CRM migration had already been applied to the prior local database in the earlier task; this implementation does not connect to it while running in demo mode.

## Working workflows in demo mode

- Public `/api/inquiries` validates and rate-limits submissions, persists them locally, and treats a repeated submission key as a duplicate.
- Team inquiry and lead APIs list, scope, update and assign records; inquiry-to-lead and won-lead-to-client conversion preserve the original records and are safe to retry.
- Follow-ups can be created, completed and rescheduled; stage and temperature remain separate values.
- The project list API reads and creates projects linked to a client ID, and restricts employee project changes to their own records. The existing UI can update project status.
- `/dashboard` shows a demo-data dashboard with scoped CRM, delivery and finance summaries plus next actions.

## Existing modules found during audit

| Area                                                                 | Current data source                                              | Verified boundary / gap                                                                            |
| -------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| CRM inquiries, leads, follow-ups, client accounts                    | PostgreSQL in database mode; local JSON repository in demo mode  | Core workflow and demo mode integrated; assignment/record scope checked in APIs                    |
| Projects                                                             | Prisma in database mode; local JSON repository in demo mode      | Client ID links supported; project member/task/time-entry UI and full project audit are incomplete |
| Rich client profiles                                                 | Browser secure storage and sample records                        | Not yet migrated to the shared repository; preserve local data and use reviewed import             |
| Employees and private employee files                                 | Better Auth + Prisma                                             | Requires database mode; keep any private files and encrypted archives unchanged                    |
| Invoices, quotations, receipts and vouchers                          | Browser secure storage/IndexedDB plus document generation routes | Existing editing/PDF flows remain; not integrated with the demo ledger or shared client identities |
| Calendar                                                             | In-memory sample events                                          | Not persisted/shared; demo seed events are not yet wired to the calendar UI                        |
| Team chat                                                            | CometChat SDK and configured external service                    | No internal shared chat repository or offline demo transport                                       |
| Finance/accounting                                                   | Existing invoice/document screens                                | No verified general ledger, double-entry posting, approvals, or cash-flow model                    |
| HR, support, marketing, procurement, assets, document knowledge base | Partial screens/data or seeded demo domain records               | Seed demonstrates the domain map; full CRUD and API workflows remain roadmap items                 |
| Role dashboards, client portal, automation and reporting             | Incomplete                                                       | Follow-on work after the shared data and permissions foundations mature                            |

## Configuration

- Local offline demo: `npm run dev`.
- Force database mode while developing: set `BUSINESS_DATA_MODE=database` in the shell before starting the dev script. Database-backed screens still need a configured and reachable database.
- Production: the local file repository is disabled regardless of a `demo` value; configure PostgreSQL/Prisma and production auth before deployment.
- `CEASIUN_DEMO_DATA_FILE` may point repository tests to an isolated file. Do not point it at shared or production data.

## Known limitations

This is Stage 1 of the business system: architecture, connected seed, the CRM-to-client path, and project list/status integration. The Demo Workspace dashboard page and sidebar entry have been removed; demo storage and its local-only control endpoint remain for other demo workflows and E2E fixtures. Seeded HR, finance, procurement and support collections are not equivalent to their full management modules. The local JSON repository is for a single-user development workspace, not multi-process or production persistence. Existing invoicing and CometChat continue on their current storage/services.

## Verification (2026-11-18)

- `npm run build`: passed (including Prisma client generation and TypeScript).
- `npm run test:demo`: 2 repository persistence/reset/import tests passed.
- `npx playwright test crm-intake.spec.ts`: 18 workflow/browser checks passed across desktop and mobile.
- Focused ESLint on the new repository, demo pages/routes and workflow test: no errors; existing Fast Refresh warnings remain in the team dashboard shell/layout.
- A full repository `npm run lint` scan reported 24,907 findings (24,817 errors and 90 warnings), mostly Prettier formatting issues. The newly added demo files were formatted and pass focused ESLint afterward; the full repository count was not rerun, and unrelated files were not mass-reformatted.
- Full `npm run test:e2e`: production build passed; the repository-wide browser run hit existing invoice UI timeouts on `/en` and was stopped. The dedicated CRM/demo suite above passed.
