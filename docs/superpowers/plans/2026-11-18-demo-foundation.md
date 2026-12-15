# Demo Foundation Implementation Plan

> **For agentic workers:** Use this document as the Stage 1 handoff. The implementation is complete for checked tasks; follow-on work is recorded below.

**Goal:** Make the existing Ceasiun team experience demonstrable without PostgreSQL while connecting the first business workflows to shared, persistent local data.

**Architecture:** Keep Next.js route handlers and current Prisma paths for database mode. Add a development-only JSON repository behind the same CRM/project APIs, with one connected fictional seed and an admin demo console. The file adapter is disabled in production.

**Tech Stack:** Next.js App Router, TypeScript, Zod, Prisma 7 for the existing database adapter, Node file system for local demo persistence, Playwright.

**Spec:** User-provided master brief dated 2026-11-18.

## Global Constraints

- Preserve existing uncommitted work and current feature routes.
- Do not apply database migrations or connect demo mode to PostgreSQL.
- Keep demo persistence local and out of production.
- Keep sample data synthetic and linked by stable IDs.
- Preserve the existing invoice, receipt, voucher, authentication, encrypted archive and external chat implementations.

## Review Focus

- Repeated public inquiry submissions: one source record only.
- Repeated inquiry/client conversion: return the existing association without losing the original inquiry/lead.
- Sales Representative access: read and mutate only assigned records.
- Import/export: validate relationship integrity and preserve the browser source copy.
- Startup with no PostgreSQL: load dashboard, CRM and project routes without a database query.

---

### Task 1: Local demo repository and connected seed — complete

- Created a versioned local-file repository and tests for seed relationships, persistence, reset, export and import validation.
- Seeded 21 fictional employees and linked records across the requested domain inventory.

### Task 2: Development mode and operator controls — complete

- Added a development launcher that defaults to demo data, and a mode guard that disables demo persistence in production.
- Added admin status, import/export, reset and simulated employee selection at `/dashboard/admin-demo`.

### Task 3: CRM and project API adapters — complete for Stage 1

- Added demo paths for public inquiries, CRM inquiries/leads/follow-ups/client listing, conversions and project list/create/status update.
- Kept database-mode Prisma handlers intact.

### Task 4: Demo dashboard and workflow verification — complete

- Added `/dashboard` summary based on scoped demo repository records.
- Verified production build; 2 repository persistence/reset/import tests; and 18 CRM/demo Playwright checks across desktop and mobile, including API role scope, public idempotency, conversion history, follow-ups, admin controls, dashboard rendering and client-linked projects.
- Full-repo lint findings and broader invoice-browser limitations are recorded in `DEMO_MODE_AND_INVENTORY.md`.

### Follow-on Stage 2

- Complete project members, milestones, task CRUD/dependencies, time, deliverables and approval flow.
- Move rich clients and projects fully to shared records in database mode without discarding browser data.
- Persist calendar events and connect follow-ups/tasks to the agenda.
- Implement employee/HR CRUD, attendance, leave and payroll with privacy scopes.
- Integrate quotation, invoice, receipt and voucher records with client/project identities and add a ledger only after a reviewable accounting design.
- Add supported internal demo transport or document CometChat requirements, support ticket workflow, procurement, assets, marketing, documents, notifications, audit views and role dashboards.
- Add database integration tests without applying migrations in this task.
