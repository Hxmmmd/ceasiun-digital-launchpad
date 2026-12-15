# Feature Catalog

Status means verified in source during the repository audit; a visible screen does not prove a complete production workflow.

Current demo delivery inventory and constraints: [DEMO_MODE_AND_INVENTORY.md](DEMO_MODE_AND_INVENTORY.md).

Planned central authentication with role-based subdomain portals (not implemented): [SUBDOMAIN_PORTAL_PLAN.md](architecture/SUBDOMAIN_PORTAL_PLAN.md).

## Existing

- Public marketing pages for services, products, work/case studies, process, contact, careers, and legal content.
- Better Auth sign-in and PostgreSQL-backed identity; Super Admin-only employee management with profile/file handling and audit records.
- Dashboard navigation and role-adjacent work areas for inquiries, clients, projects, calendar, bookings, chat, quotations, invoices, receipts, and payment vouchers.
- Team projects have PostgreSQL-backed list/create/status APIs and service data; new projects can link to CRM client accounts while existing projects may remain unlinked.
- Invoice and quotation generation/PDF workflows and CometChat integration are present.

## Delivered in the local demo foundation

- Local-only, versioned business repository with a connected 21-employee fictional seed and administrator controls.
- Database-free CRM intake, qualification, assignment scope, follow-ups, conversion history, client listing and project API workflow.
- Demo-data team overview with role-scoped workload and next actions.
- Database-free two-step local authentication and a separate Bookings page. Google Calendar-backed booking reads require the credentials and OAuth scope documented in `GOOGLE_CALENDAR_BOOKINGS_SETUP.md`; without them, only labelled demo records are shown.

See `DEMO_MODE_AND_INVENTORY.md` for implemented boundaries and incomplete modules.

## Omnichannel CRM foundation (2026-11-21)

- Conversation teams can be created and maintained by workspace admins, with membership validated against account profiles. Agents can assign conversations to either an individual or a team; assignment history records the previous/current team and authenticated actor. Team members can filter the inbox to their teams across channels, and team-owned conversations are excluded from Unassigned. The migration is applied to the local database only; broader automation remains open.
- Automation assignment can now rotate active eligible Team users per automation step with an atomic database cursor; specific-agent mode validates the profile and clears previous team ownership. The two additive cursor migrations are applied only to the local database. Broader automation workflows remain open.
- The automation list's View Logs action opens an account-scoped analytics page with successful, partial, failed, and other outcomes, success rate, lifetime run count, and a 50-row recent execution history with expandable step details and errors. Totals cover the entire selected 7/30/90-day window.
- Automation workflows can add an internal note to a linked contact. The action is account-scoped and idempotent across retries of the same run step; simulation does not write notes.
- Automation workflows can send an idempotent in-app alert to a selected account member through the shared realtime Notifications feed.
- Agents can schedule and complete contact follow-ups from the inbox sidebar. Automations can schedule follow-ups against a contact and assign them to the current conversation agent or a chosen teammate; the existing cron worker emits a deduplicated due alert.
- The shared automation builder supports new-lead/deal-created and lead/deal-stage-changed triggers with optional pipeline and destination-stage filters. Protected deal creation and stage-move APIs dispatch account-scoped events after validating linked records.
- Automation conditions support prior customer messages across account-owned conversations, linked Instagram/Messenger comments, and Instagram mentions. The comparison excludes the triggering event by provider timestamp; test mode can exercise returning-customer and first-interaction branches without writes.
- The shared automation builder can branch on local business hours using an editable timezone, weekday selection, and open/close time range. Test mode uses the sample event timestamp; overnight windows map after-midnight time to the window's start weekday.

- Audited WACRM as an official WhatsApp Cloud API CRM and added initial Instagram and Messenger runtime paths.
- Added a channel capability contract, centralized configurable Meta Graph API version, Prisma models for connections/contact identities/channel-specific conversations/comments, and signed Instagram/Messenger OAuth connection flows.
- Admins can inspect connection/setup readiness in Customer Operations settings and select a Facebook Page after OAuth. Tokens are encrypted before storage; diagnostics do not return tokens. Existing conversations default to WhatsApp.
- CRM Settings → Channels now includes an account-admin Meta Developer settings panel. Meta/Instagram App IDs, app secrets, public CRM origin, and webhook verify tokens can be configured per WACRM account. App secrets and generated webhook tokens are encrypted at rest, secret reads return only presence flags, and the generated webhook token is displayed once. OAuth derives its callback from the configured origin; webhook challenge/signature verification can use the stored account configuration. The local migration is applied and Supabase migration 065 is prepared only.
- Instagram/Page webhooks verify Meta signatures, cap the raw body, create independently deduplicated event receipts, and encrypt payloads in a durable queue. Local encryption is now valid, but no Meta-issued App ID or production host exists, so OAuth and external account behavior are not live-verified.
- Admin channel settings show per-connection pending/processing/failed webhook counts and stale queue warnings. Admins can explicitly requeue the five latest failed events when the account/token is active; retry cycles preserve lifetime attempt counts and record the actor/time. Migration `20261122190000_meta_webhook_manual_recovery` is applied only to local `ceasiunAuth`; actual event delivery still requires the configured cron and authorized Meta test assets.
- The automation builder provides side-effect-free test mode for saved or unsaved workflow configuration. It uses the production trigger matcher, activation validation, sample message/contact data, and nested condition branch simulation; it does not send messages, call webhooks, or change CRM data. Live provider behavior remains unverified.
- Automation creation, duplication, and saves preserve account-scoped immutable snapshots with actor/time metadata. The editor can load any of the newest 30 snapshots without saving them automatically. Migration `20261122200000_automation_versions` is applied only to local `ceasiunAuth`; creation, duplication, and edits persist automation data, steps, and history together in one account-scoped transaction. Edits serialize through a per-automation advisory lock.
- The durable retrying event processor ingests Instagram comments/live comments, Facebook Page feed comments, Instagram/Messenger text and postback messages, delivery/read receipts, outbound echoes, and supported incoming media attachments in private account-scoped storage. Instagram comment/caption mentions are stored in an account-scoped history, can trigger opt-in `social_mention_received` automations, and have a manual public reply surface; ambiguous replies are marked unknown and never replayed automatically. Mentions attach only an exact already-linked identity. Meta pass/take handovers and Business Agent handoff notices update the exact conversation's owner state, and sends pause unless Meta confirms this app owns the thread. Messenger inbox threads also poll the Page Conversations API for `is_owner` while open; Instagram Business Login remains event-driven because the documented endpoint requires a Facebook-linked Professional account/Page access token. The channel-filtered inbox supports social text, image, video, audio, and document sends through account-verified storage URLs (Instagram documents are limited to PDF). Social sends retain token/permission checks, the 24-hour window, rate limits, and idempotency. The Social Comments page supports public replies, one-time eligible private replies, hide/unhide, delete, resolve, and links to an exact-identity-matched contact conversation. Contact details support explicit linking of an existing channel identity, with matching conversations, comments, and deals following that identity. Admins can run a resumable, cursor-persisted import of accessible Instagram media or published Facebook Page Feed posts; the worker imports comment pages in bounded retryable batches. The builder's recent-media picker binds selected IDs to their connected account. Admins can also disable/re-enable comments on known non-Live Instagram media and reconcile unknown action outcomes after checking Meta. The shared automation engine supports opt-in social DM triggers and text replies, comment triggers with a public/private reply step, and Instagram mention triggers with type, keyword, media, exact account, and linked-contact filters. The dashboard now reports local per-channel message, open conversation, comment, reply, and first human response activity; employee rows use actual outbound sender IDs and current open/pending assignees, without implying historical assignment. It does not claim Meta Ads insights. Broader assignment/handover and compliant campaigns remain incomplete. Live Meta behavior is unverified. See [Omnichannel CRM audit](OMNICHANNEL_CRM_AUDIT.md) and [Meta setup checklist](META_DEVELOPER_SETUP_CHECKLIST.md).
- Pipeline analytics now attribute deals only to their exact linked conversation and report open/won/lost counts plus closed win rates for WhatsApp, Instagram, Messenger, unattributed, and unavailable-channel groups. It never infers source from a matching display name or CRM identity.
- The dashboard includes account-level WhatsApp Marketing Lite conversation analytics and optional Meta Ads Insights for Marketing Messages, including a Meta campaign-level breakdown for the selected date window. Broadcast detail supports an agent-selected Meta campaign association verified against the configured ad account and stored with the broadcast; linked broadcasts show that campaign's daily spend and reported rates for a 7/30/90-day window. This is not causal attribution; the insights still require a configured ad account ID and `ads_read` access, and no live Meta account validation is claimed.
- Consolidated activity analytics include account-scoped current open/pending team workload by channel, with channel, employee, and team filters. The UI identifies team workload as current assignment state rather than historical ownership during the selected period.
- The dashboard pipeline card filters visible open deal values/counts by stage and retains clearly labeled whole-pipeline win rate and time-to-win figures.
- WhatsApp campaign analytics can filter a selected creation-date cohort to one campaign; per-campaign delivery values are identified as current lifetime counters.
- Inbox channel tabs show realtime unread-message totals. Agents can filter conversations assigned to themselves across all three channels and statuses, persist priority, and review actor-attributed assignment history for inbox changes. Automated and legacy assignment events without an authenticated actor remain identified as system/unknown.
- The contacts directory can filter by WhatsApp, Instagram, or Messenger and combine that selection with search, tags, last interaction (7/30/90 days or no recorded activity), assigned employee/unassigned work, pipeline stage, open/won/lost deal status or no pipeline deal, created-date bounds, and current WhatsApp broadcast membership. A channel match requires an existing account-scoped identity or conversation; recency uses messages, linked social comments, and Instagram mentions, constrained to the selected channel. Assignment matches account-scoped conversations or social comments; unassigned conversations exclude team-owned work. Pipeline filters derive from account-scoped deals; stage and status must match the same deal. Campaign membership uses the account-scoped broadcast recipient snapshot. Eligible Instagram/Messenger Marketing Messages campaign flows remain a separate gap.

### Campaign consent safeguards (2026-11-22)

- Contact records include an append-only permission history for WhatsApp, Instagram, and Messenger. Each event records the source, optional evidence reference, event time, and authenticated actor; a later withdrawal supersedes an earlier grant.
- WhatsApp broadcast sends, public API broadcasts, and resumed delivery fail closed without a current permission grant. The audience wizard previews account-scoped contacts with a current grant and valid WhatsApp number, applies excluded tags, and treats CSV numbers without an existing CRM contact as ineligible without creating records. WhatsApp campaigns can be scheduled and cancelled before their due time; a shared-secret cron worker claims due campaigns and reuses the delivery consent guard. The worker must be called on a recurring schedule in the deployment environment.
- Account integrations can append contact marketing-consent events through `POST /api/v1/contacts/{id}/consent` with the existing `contacts:write` scope and an idempotency key. Agents can also generate 30-day signed customer permission/opt-out links; the public form requires customer confirmation and appends an idempotent CRM consent event. These paths record CRM evidence, not Meta-issued opt-in tokens. Instagram and Messenger are not exposed as general campaign channels because their marketing-message products require separate token lifecycle and eligibility handling. See the [public API guide](../src/wacrm/docs/public-api.md) and [omnichannel audit](OMNICHANNEL_CRM_AUDIT.md).
- A GitHub Actions schedule calls the existing scheduled WhatsApp broadcast and Meta webhook workers every five minutes once the deployed CRM URL and shared cron secret are configured. See [CRM worker deployment](CRM_WORKER_DEPLOYMENT.md); an external run is not yet verified.
- WhatsApp settings read and display Meta's current Marketing Messages onboarding status separately from standard Cloud API health. The campaign composer can opt into `/marketing_messages` for immediate and scheduled delivery; the sender rechecks `ONBOARDED` status and current WhatsApp CRM consent and never falls back to standard sends when eligibility cannot be confirmed. Meta business onboarding and eligible-account delivery remain unverified; conversion reporting is not implemented.
- The dashboard reads Meta's account-level WABA `conversation_analytics` for the `MARKETING_LITE` category, and shows daily marketing-conversation and cost totals over the selected 1/7/30/90-day range. The report is separate from CRM campaign recipient events and does not attribute account totals to individual campaigns. Live WABA permission/data verification and campaign/ad conversion insights remain open.
- The campaign list and composer now label WhatsApp as the only connected send channel. Meta documents the old Messenger Recurring Notifications flow as deprecated on February 10, 2026 and describes a replacement partner API; Instagram's current overview lists Marketing Messages as a new product. This app has not verified its access or send requirements, and does not use the deprecated route.
- Channel Activity reports account-scoped campaign and recipient totals, delivery/read/reply/failure counts, and rates for WhatsApp campaigns created in the selected rolling range; these are current lifetime counters. Campaign detail also reports daily sent/delivered/read/replied/failed events over 7/30/90 days from an account-scoped event ledger, including retries recorded after migration. Older failure/retry history cannot be reconstructed, and external Meta campaign/ad metrics are not represented.
- Campaign detail shows a current CRM pipeline snapshot for saved broadcast recipients linked to exact CRM contacts: linked-contact coverage and open/won/lost deal counts. This is current audience overlap only and does not claim the campaign caused a deal.

### Social comment assignment (2026-11-22)

- Agents can assign open or hidden social comments to an account member, clear assignment, and filter the queue to unassigned or assigned-to-me work.
- The API checks account membership and records actor, previous assignee, and new assignee in an append-only history. Resolved and deleted comments cannot be reassigned.
- Additive migration `20261122100000_social_comment_assignments` is applied only to local `ceasiunAuth`; Meta comment activity itself is unchanged.

### Employee omnichannel activity reporting (2026-11-22)

- The dashboard can filter channel totals and employee activity. Employee totals use sender IDs on successful outbound messages, actual first human response samples, and current assignees on open/pending conversations, with the authenticated account roster as the boundary.
- First response time pairs an incoming message with the first successful human reply before the next incoming message; unanswered messages and automated replies are excluded. The shared account reply goal is measured across WhatsApp, Instagram, and Messenger, including employee-level within-goal counts. Conversation status and assignment changes are recorded from migration `20261122110000_conversation_event_history` onward. Resolution metrics count close cycles, measure from the latest customer message in that open cycle, and attribute the result to the assignee at close. Earlier close cycles cannot be reconstructed; campaign attribution and external platform insights are not inferred.

### Instagram mention reply automations (2026-11-22)

- The automation builder can reply to the exact persisted Instagram comment/caption mention that fired an opt-in `social_mention_received` trigger. The action is account/connection/event-scoped and uses the existing one-attempt send reservation; uncertain delivery remains for manual review. No migration is required. Live Meta sending remains unverified.

## Incomplete or prototype-backed

- CRM inquiry intake, inquiry review/assignment, lead temperature/stage, follow-ups, and inquiry-to-lead / won-lead-to-client conversions use PostgreSQL in database mode and the local repository in demo mode. Database-backed workflow scenarios remain unverified.
- Legacy rich client management still uses browser secure storage and demo initialization; shared CRM accounts appear in the client list, but rich profile CRUD has not moved to PostgreSQL.
- Client pages model accounts, projects, invoices, quotations, contracts, and activity in browser data; these are not yet authoritative financial/client records.
- Team projects still have broad employee access; old project records are not linked automatically.
- Calendar/chat screens exist, but full business-specific visibility, agenda, and client communication integration need further review.
- Invoice generation is not a general ledger, accounts receivable/payable system, or financial reporting module.

## Missing essentials

- Database-backed verification for CRM idempotency, role scoping, conversion, follow-ups, and import/archive recovery; production migration status is unverified.
- Secure inquiry attachment upload/storage and file validation; the current public intake retains selected file names only.
- Rich shared client profile CRUD and association of imported client records to historical projects/documents.
- Client portal completion, role-specific overview dashboards, integrated calendar agenda, accounting ledger, and financial reports.

## Recommended next additions

- Activity timeline and email/meeting capture linked to inquiry, lead, client, and project, to prevent context loss.
- Configurable service catalog and proposal-to-contract handoff before recurring billing.
- Data retention and consent controls for public inquiry attachments and personal details.

Priorities and dependencies are maintained in `DEVELOPMENT_ROADMAP.md`.
# Feature Catalog

> **Runtime contract:** the root Next.js application deploys through OpenNext to Cloudflare Workers. Before implementing server, data, storage, caching, or background features, read the authoritative [Cloudflare Workers and OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md). Cloudflare products without Wrangler bindings are options, not active integrations.
