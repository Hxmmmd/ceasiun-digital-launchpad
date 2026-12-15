# Development Roadmap

Priorities are adjusted to the audited implementation and dependencies.

### Omnichannel CRM initiative (current)

The repository audit, capability/schema foundation, OAuth connection flows, Messenger Page picker, admin diagnostics, signed encrypted webhook queue, retryable comment and direct-message ingestion, delivery/read receipt reconciliation, incoming media archival, account-verified outbound social media, eligible one-time private comment replies, channel-filtered inbox with unread message/comment badges, Social Comments moderation/reply workspace, bounded comment import, policy-gated WhatsApp Marketing Messages campaign sender, aggregate Meta WABA Marketing Lite analytics, Meta ad-account and campaign-level Marketing Messages Ads Insights, idempotent automation internal notes, internal notifications, scheduled contact follow-ups, due alerts, the non-attributed CRM pipeline snapshot for linked campaign recipients, the “Move Deal to Stage” automation action, previous-interaction condition, and business-hours condition are recorded in [OMNICHANNEL_CRM_AUDIT.md](OMNICHANNEL_CRM_AUDIT.md). Broadcast detail supports an operator-selected Meta campaign association verified against the configured ad account; this association is not causal attribution. CRM Settings → Channels accepts account-scoped Meta App IDs, encrypted app secrets, public origin, and webhook token. Local `ceasiunAuth` has 43 migrations applied; Supabase migrations 061–066 are prepared but not deployed. Full Vitest passes (227 files, 2,010 tests), TypeScript, Prisma validation, focused ESLint, Graphify update, and production build pass. Remaining: deploy and verify Supabase migrations, configure and verify scheduled workers, run authorized live Meta tests, confirm whether the Instagram/Messenger Marketing Messages products are available to this app before implementing them, complete broader social automation/analytics work, and run authenticated end-to-end/security checks. External Meta credentials, authorization, public HTTPS origin, hosted database access, and test assets are required for full live validation. Rough local implementation estimate: 87%, not production completion; earlier 98.9% estimates were overoptimistic.

### Delivered Stage 1: demo data and shared workflow foundation

- Local-only shared repository and connected fictional seed.
- CRM inquiry/lead/follow-up/client workflow, project list/status integration, admin demo controls and data-backed overview.
- Verification and remaining gaps are tracked in `DEMO_MODE_AND_INVENTORY.md` and `SESSION_HANDOFF.md`.

1. **CRM completion (current):** rich client profile server records, audit/activity history, proposals/quotations, reminders, and database-backed assignment/visibility tests.
2. **Project delivery:** client/service-linked projects, members, tasks, milestones, deliverables, reviews, workload and time tracking.
3. **Internal operations:** role-specific dashboards, employee/department/manager workflows, attendance, leave and payroll.
4. **Calendar and communication:** shared agenda, role/record visibility, team scheduling, internal/project communication, notifications.
5. **Client portal:** organization-scoped login and project/service/report/file/approval/support views.
6. **Finance and accounting:** chart of accounts, journal/ledger, receivables/payables, expenses, cash/bank, reconciliations, and reports; connect generated documents only after accounting rules are defined.
7. **Supporting operations:** support, procurement, vendors, assets, document knowledge base, marketing and workflow automation.
8. **Automation and insight:** recurring services, renewal/reminder automation, workflow automation, and business intelligence.

Each phase requires a vertical slice with server persistence, validation, authorization, error/empty/loading states, integration, tests, and updated docs. Do not mark a module complete from its UI alone.
# Development Roadmap

> **Implementation prerequisite:** all new server/runtime work must follow [Cloudflare Workers and OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md), which records exact package versions, supported/conditional Next.js features, current bindings, and outstanding runtime verification.
