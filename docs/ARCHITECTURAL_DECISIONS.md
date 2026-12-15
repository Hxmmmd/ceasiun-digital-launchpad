# Architectural Decisions

## ADR-062: Keep password history as hashes and distinguish reset from change (2026-12-13)

**Decision:** Record the previous credential hash transactionally whenever Better Auth updates a credential password, retaining the latest 10 hashes. During authenticated password changes, reject candidates matching the active or historical hash for every account except the bootstrap Super Admin. Password reset by a valid email token skips the reuse restriction, so an account owner who forgot their password may choose a previously used password. Never store retrievable/plaintext passwords.

**Reason:** Password reuse controls need comparison data, but storing old plaintext passwords would expose credentials if the database were accessed. Reset and change flows have different proof-of-ownership semantics.

**Consequence:** An additive migration creates `user_password_history` and a PostgreSQL trigger on credential password updates; the trigger records inside the same transaction and prunes history beyond 10 entries. Password history can detect reuse but cannot reveal or recover the original text of an old password. Super Admin exemption uses the protected bootstrap flag rather than a role string.

## ADR-061: Enforce shared password strength rules and single-use reset links (2026-12-13)

**Decision:** Require passwords to be 8–128 characters and contain at least one uppercase letter, one number, and one Unicode punctuation/symbol. Apply the same rule in password reset, first-login password change, account provisioning, and authenticated password change UIs and server endpoints. Keep password reset tokens valid for 15 minutes and consume them atomically during successful password update.

**Reason:** A single policy avoids differences between the UI and API and gives users clear password guidance. Short-lived, atomically consumed reset tokens cannot be replayed after a successful reset.

**Consequence:** No schema migration is required. Existing passwords are not rewritten; policy is checked when a password is created or changed. Reset-link requests continue to use generic public responses to prevent account enumeration.

## ADR-060: Provision Client accounts with a scoped portal and hard session expiry (2026-12-13)

**Decision:** Super Admin can provision a Better Auth `client` account and link it to one client organization. Client has no Better Auth admin permissions and is routed to a dedicated portal that resolves organization scope from the authenticated membership. Provisioned clients must change the admin-issued temporary password after their first OTP-verified sign-in. The bootstrap Super Admin bypasses this forced-change flow. Better Auth sessions expire absolutely after 24 hours with session refresh disabled.

**Reason:** Clients need a private onboarding path and organization-scoped access without gaining access to internal CRM/dashboard surfaces. The Super Admin's owner-managed password should not trigger the employee/client temporary-password process. Sensitive workspace access should require fresh authentication at least once per day.

**Consequence:** No schema migration is needed because role is a string and the client organization/membership tables already exist. The portal currently exposes shared project status only; financial, document, and richer client workflows remain incomplete. Sessions end at 24 hours and require a new sign-in; there is no refresh-token extension.

## ADR-059: Gate forced password changes on the server session (2026-12-13)

**Decision:** `/auth/change-password` is a dynamic server-rendered route that only renders its client form for an active, authenticated, OTP-enabled account whose `mustChangePassword` flag is true. Unauthenticated or unverified sessions return to `/auth`; accounts without a forced change go to `/dashboard`. The completion API independently enforces the same account state and still verifies the current password before updating it.

**Reason:** Hiding the form in client code is not access control. A directly entered URL must receive a server decision, and the write endpoint must reject requests outside the forced first-login flow.

**Consequence:** Bootstrap/admin-provisioned accounts retain the intended first-login password change. Direct navigation without a valid session cannot render the form, and a normal account cannot invoke the forced-change endpoint. No database schema change is required.

## ADR-058: Use Better Auth for production account security (2026-12-12)

**Decision:** Use Better Auth with the Prisma adapter and Neon PostgreSQL as the sole application authentication system. Disable public registration and passwordless sign-in. Require verified email and email OTP 2FA for active dashboard accounts, use database-backed rate limiting and short sessions, and require a password change after admin provisioning. Send security mail through Resend's HTTP API.

**Reason:** The product needs auditable, administrator-provisioned access with working email verification, mandatory second factor, and durable security state across Cloudflare Workers instances. Demo auth and process-local rate limits do not meet that requirement.

**Consequence:** Auth tables and a database rate-limit table are additive Prisma migrations. Account category is only Better Auth `admin`/`user`; business/team role labels remain UI-only and do not grant access or write backend role data. Existing business tables/columns are preserved. The bootstrap account is identified by a protected flag. Production deployment still requires a valid Resend API key and verified sender plus a successful Worker preview.

## ADR-057: Keep OpenNext Cloudflare as the deployment contract (2026-11-25)

**Decision:** The existing Next.js application continues to deploy through `@opennextjs/cloudflare` to Cloudflare Workers using npm and Wrangler. Feature implementations must be checked against the locked framework/adapter/tool versions, Workers compatibility date/flags, and configured bindings. Next.js Edge Runtime routes are not allowed for new work.

**Reason:** The product is already structured and deployed around OpenNext. A generic Next.js implementation or a service available in a Cloudflare account does not establish compatibility/configuration in this repository.

**Consequence:** `docs/architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md` is the authoritative compatibility matrix and binding/service record. PostgreSQL on Neon remains the primary database. No framework migration or Cloudflare service adoption is implied. Revisit this decision only through a separate explicit architecture review.

## ADR-056: Use Neon pooled PostgreSQL for application traffic

**Decision:** The Prisma application runtime uses `@prisma/adapter-neon` with `DATABASE_URL_POOLED`; Prisma CLI configuration continues to use direct Neon `DATABASE_URL` for schema and migration commands. Remove stale local-Postgres entries from the active environment file so development points to Neon.

**Reason:** The application targets Cloudflare Workers, where Prisma's Neon serverless adapter is edge-compatible. Runtime application traffic uses Neon's pooled endpoint; Prisma CLI schema operations use the direct endpoint.

**Consequence:** A read-only `SELECT 1` through the pooled endpoint and the Next.js production build pass. No migrations were applied. Cloudflare Worker secret configuration remains unverified until Wrangler has Cloudflare authentication.

## ADR-053: Move an account-scoped open deal from an automation

**Decision:** Add a pipeline stage action that only updates an open deal belonging to the automation account and selected pipeline. Prefer the exact deal from a deal lifecycle event; for other contact events, require exactly one open matching deal. Validate that the destination stage belongs to the selected pipeline, compare the current stage during the update, and dispatch the normal `deal_stage_changed` trigger after a successful change. Cap nested stage-changing automation actions at five transitions per chain.

**Reason:** The shared automation brief includes pipeline updates. A broad contact-based update could silently choose the wrong deal, while skipping the lifecycle trigger would bypass existing stage-change workflows. Account scope, ambiguity failure, optimistic concurrency, and a chain limit preserve those invariants.

**Consequence:** If a contact has zero or multiple open deals in the selected pipeline, the automation step fails visibly in its run log and leaves deals unchanged. No schema migration is required. The builder's test mode describes the planned move without writing data.

## ADR-054: Evaluate previous interaction before the triggering event

**Decision:** Define “previous interaction” as an earlier customer-authored message in a conversation owned by the automation account, a linked social comment, or a linked Instagram mention. Compare each event's stored activity time strictly before the verified provider event timestamp. Expose “has previous interaction” and “first interaction” choices in the shared automation builder and dry-run simulator.

**Reason:** The current inbound message/comment/mention is persisted before automation dispatch, so counting all matching history would incorrectly make every event appear to be a returning interaction. Account-scoped conversation IDs and account/contact filters preserve tenant isolation; outbound agent messages do not count as customer history.

**Consequence:** No migration is required. If no CRM contact is linked, “first interaction” matches and “has previous interaction” does not. Missing or invalid event timestamps fall back to the current time. The test simulator accepts an explicit sample history flag and performs no database writes.

## ADR-055: Evaluate business hours in the configured local time zone

**Decision:** Model a business-hours automation condition as an IANA time zone, an explicit set of local weekdays, and an `HH:mm-HH:mm` interval. Defaults in the builder are Monday through Friday, 09:00–17:00; the owner can change the schedule. Use the triggering event time in production and the selected sample time in dry-run mode.

**Reason:** A time-of-day-only check cannot distinguish an open weekday from a closed weekend. Local wall-clock evaluation must also behave consistently around time zones, daylight-saving changes, and intervals that cross midnight.

**Consequence:** Closing time is exclusive; for an overnight interval, the after-midnight portion belongs to the weekday on which the interval started. Invalid time zones, malformed intervals, empty weekdays, duplicate days, and out-of-range weekdays fail validation or evaluate false. No database migration is needed because the schedule is stored in the automation condition config.

## ADR-052: Configure Meta developer app credentials in protected CRM settings

**Decision:** Store Meta App IDs and public origin per CRM account, and encrypt Meta app secrets plus webhook verification tokens with the existing WACRM AES-256-GCM helper. Expose a private Settings API to account owners/admins; reads return presence/source flags but never credential values. Generate callback and webhook URLs from the configured public origin. Store a SHA-256 lookup hash for Meta webhook challenges and retain an encrypted copy only for one-time display/recovery-free use. Keep environment variables as backward-compatible server-side fallbacks.

**Reason:** Meta-issued app identifiers and secrets do not exist until the operator creates them at Meta. The CRM must allow an authorized operator to enter those values later without committing them to source control or exposing them to client bundles. The same encrypted key already protects WACRM channel tokens, so it must be generated securely and kept stable.

**Consequence:** Instagram and Messenger OAuth resolve account credentials and callback origin from the signed-in account configuration. Webhook challenge checks support stored hashes, and POST signature checks use the matching account app secret. A local additive migration is applied; Supabase migration `065_wacrm_meta_app_configs.sql` is prepared but not deployed. The Meta App ID and real public hostname remain operator-provided prerequisites.

## ADR-051: Store WACRM follow-ups against shared contacts

**Decision:** Add an account-scoped `contact_follow_ups` table for WACRM follow-up tasks, linked to an existing WACRM contact and optionally to its conversation. Store an assigned teammate, due time, status, and nullable automation idempotency key. Use the existing authenticated API boundary for agent create/complete operations and the existing automation worker to create due alerts in the shared notification feed.

**Reason:** WACRM contacts are separate from Ceasiun's inquiry/lead schema, so using `crm_follow_up` would create a false or missing relationship. Follow-up tasks should stay with the actual omnichannel contact and conversation.

**Consequence:** The contact sidebar shows and manages these tasks; automation retries cannot duplicate a task, and due notifications use the existing notification idempotency index. The local Prisma migration is applied; Supabase migration `062_wacrm_contact_follow_ups.sql` and the preceding notification migration must be applied before rollout. The scheduled worker still requires deployment verification.

## ADR-050: Route automation alerts through the shared notification feed

**Decision:** Add a `send_internal_notification` automation action that targets one selected account member and writes an `automation_alert` row to the existing notifications table. Verify the recipient belongs to the automation account and scope optional contact/conversation references. Deduplicate by a nullable unique `(account_id, automation_key)` derived from automation, run, and step IDs.

**Reason:** Automation alerts should use the existing persistent, realtime in-app notification experience without creating a second notification service. Retries and resumed runs must not create duplicate alerts.

**Consequence:** The existing notification UI renders the stored title/body and opens a verified linked conversation when present. The new type and index require migration `20261123170000_automation_internal_notifications` (local Prisma) and `061_automation_internal_notifications.sql` (Supabase); only the local Prisma migration has been applied.

## ADR-049: Make automation internal notes idempotent

**Decision:** Add an `add_internal_note` automation step that writes to the existing account-scoped contact notes table. Require a linked contact in the same account, interpolate the configured text, cap it at 2000 characters, and upsert using a nullable unique `(account_id, automation_key)` where the key combines automation, run, and persisted step IDs. Keep the simulation path read-only.

**Reason:** Automation retries and resumed runs must not duplicate internal notes, and an automation must never attach a note to another account's contact.

**Consequence:** Ordinary user-created notes continue to store a null automation key. The additive migration is applied to local `ceasiunAuth`; production rollout must apply the migration before activating automations that use this step. The note author is the automation owner.

## ADR-011: Keep WABA Marketing Lite insights account-scoped (2026-11-23)

**Decision:** Read daily WhatsApp `conversation_analytics` for the `MARKETING_LITE` category with the connected WABA token, and display conversation and cost totals at the WABA level. Do not attribute these values to individual CRM campaigns or report them as conversions.

**Reason:** Meta documents conversation analytics as an account-level WABA metric. The returned category data is not keyed to the CRM's own broadcast record, and campaign/ad conversion insights use separate Marketing API reporting and access.

**Consequence:** The dashboard can compare Meta's aggregate marketing-conversation activity with local CRM campaign delivery records without implying they are the same metric. Campaign-specific/ad conversion reporting requires separate validation and access.

## ADR-010: Gate WhatsApp Marketing Messages sends on onboarding (2026-11-23)

**Decision:** Allow the campaign composer to select Meta's `/marketing_messages` endpoint for immediate or scheduled WhatsApp delivery. Preserve that choice in the existing campaign template metadata; check `marketing_messages_onboarding_status` at delivery time and require `ONBOARDED`. A failed check is terminal for that send pass and must not fall back to `/messages`.

**Reason:** The current Meta onboarding guide exposes a distinct Marketing Messages API endpoint for optimized marketing sends on the Cloud API phone number. `ELIGIBLE` is not the same as completed onboarding. Marketing sends also remain subject to current WhatsApp CRM consent.

**Consequence:** Existing sends remain on `/messages` unless explicitly opted in. Scheduled and resumed campaigns preserve the endpoint choice. Live eligibility, account onboarding, conversion reporting, and Instagram/Messenger marketing campaign products still require separate validation and implementation.

## ADR-004: Contact assignment filters follow assigned work (2026-11-23)

**Decision:** Define the contacts directory's assigned-employee filter through account-scoped conversations and social comments linked to each contact. Unassigned conversations must have neither an employee nor a team assigned.

**Reason:** The contact model has no direct owner field, while inbox conversations and social comments already carry employee assignments. This keeps the filter aligned with persisted ownership and avoids presenting a synthetic contact owner.

**Consequence:** A contact may match if any linked conversation or social comment meets the selected assignment. An employee with team-only assignment does not match as an individual; team filtering remains separate work.

## ADR-005: Contact lifecycle filters use existing deals (2026-11-23)

**Decision:** Derive contact pipeline-stage and lead/customer lifecycle filters from account-scoped deals linked to contacts. When stage and status filters are combined, both must match one deal.

**Reason:** The existing CRM stores pipeline stages and open/won/lost lifecycle on deals, while contacts have no independent customer-status field. Reusing the deal source keeps the filter consistent with the pipeline board and avoids a duplicate lifecycle state.

**Consequence:** Contacts with multiple deals can appear in more than one lifecycle segment. A no-deal filter returns contacts without any deal in the active account. These filters do not create or update a contact status.

## ADR-006: Broadcast membership filters use the recipient snapshot (2026-11-23)

**Decision:** Define current campaign membership for contacts through the persisted, account-scoped WhatsApp `broadcast_recipients` snapshot.

**Reason:** The recipient snapshot is the authoritative list actually selected when a broadcast was created; recomputing membership from current contact fields could change past campaign audiences.

**Consequence:** This filter reflects existing WhatsApp broadcasts only. It does not claim support for Instagram or Messenger Marketing Messages campaigns, which require separate product eligibility and token flows.

## ADR-007: Customer consent links are signed and action-bound (2026-11-23)

**Decision:** Use a 30-day HMAC-signed link, derived from `BETTER_AUTH_SECRET`, bound to one account, contact, channel, and consent action. The public form requires an explicit confirmation and records the event idempotently in the existing consent ledger.

**Reason:** A customer needs a direct path to confirm a marketing permission or opt out without an authenticated CRM account. Binding the action prevents a grant link from being reused to revoke permission or vice versa, and a short expiry limits bearer-link exposure.

**Consequence:** Link possession grants permission to submit only the signed action for its specific contact/channel. The stored event is CRM evidence; Meta-issued opt-in tokens and account eligibility remain separate integrations.

## ADR-008: Schedule durable workers through the repository (2026-11-23)

**Decision:** Use a repository-owned GitHub Actions schedule to call the existing idempotent/claim-protected broadcast and Meta webhook worker endpoints every five minutes. Authenticate with the existing shared `AUTOMATION_CRON_SECRET` header.

**Reason:** The worker routes already enforce authorization and safe claiming. Keeping the interval and calls in version control makes deployment expectations reviewable without introducing another runtime scheduler dependency.

**Consequence:** The workflow remains inert until a deployed `CRM_BASE_URL` and matching GitHub/host secret are configured and the workflow is on the default branch. Scheduled campaign sends can then occur for campaigns already due; no live endpoint was called as part of implementation.

## ADR-009: Use the current WhatsApp Marketing Messages status field (2026-11-23)

**Decision:** Query `marketing_messages_onboarding_status` for WhatsApp Marketing Messages eligibility and onboarding diagnostics. Do not request the deprecated `marketing_messages_lite_api_status` field.

**Reason:** Meta's current onboarding guide identifies the onboarding field as the preferred status and marks the Lite status field deprecated from Graph API v24.0. Requesting only the current field avoids relying on a retired API contract.

**Consequence:** CRM settings show the raw onboarding/eligibility state only. The status does not grant access or confirm send permissions; the CRM still needs eligible business onboarding and a separate Marketing Messages send implementation.

## ADR-003: Local demo repository (2026-11-18)

**Decision:** Keep Prisma/PostgreSQL as the shared production path. Use a JSON file under `.data/` only for local development demonstrations and API workflow checks when PostgreSQL is unavailable. Select demo mode through `BUSINESS_DATA_MODE`; the development launcher defaults to demo, while the mode guard rejects demo persistence under production `NODE_ENV`. Keep the adapter behind existing Next.js APIs.

**Reason:** The current app needs to demonstrate shared workflows without a database while preserving a future-compatible API boundary.

**Consequence:** The local repository is a single-process development tool, not production persistence, a substitute for multi-process transactions, or a place for real customer/employee records.

## ADR-001: Repository documentation is product memory

**Decision:** Keep business context, product vision, architecture, permissions, workflows, inventory, roadmap, status, decisions, and handoff in Git. `AGENTS.md` points to these records.  
**Reason:** Codex accounts and sessions do not share dependable memory.  
**Consequence:** Significant work updates status and handoff alongside code.

## ADR-002: PostgreSQL is the shared business source of truth

**Decision:** New CRM workflows use PostgreSQL via the existing Prisma/Next.js stack. Browser storage remains only a source for an explicit, reviewed import of legacy user-entered records.  
**Reason:** Multiple staff members need consistent records, authorization, and transaction-safe conversion.  
**Consequence:** Existing local data cannot be migrated by a database-only migration; the app must upload reviewed data from the user's browser and exclude demo fixtures.

## ADR-003: Preserve entity boundaries

**Decision:** Keep inquiry, lead, organization/company, contact, client account, and project as separate related concepts. Keep lead temperature and stage separate.  
**Reason:** Qualification and delivery have distinct ownership, history, privacy, and business lifecycles.  
**Consequence:** Use foreign keys and transactions; do not overload a contact or free-text organization as the whole CRM model.

## ADR-004: Enforce access at the server boundary

**Decision:** Shared authorization helpers and scoped database queries govern CRM routes; UI visibility is supplementary. Audit assignment and conversion.  
**Reason:** URL/API identifier changes must not bypass access controls.  
**Consequence:** Role changes require tests for direct route access and record scoping.

## ADR-005: Preserve browser data before switching its source

**Decision:** Show the user-created browser records for review, exclude known inquiry/client demo fixtures, import normalized CRM records idempotently, and retain a recoverable encrypted source archive using the existing private-data encryption key. Keep the browser copy intact.  
**Reason:** The database cannot discover records stored only in one browser, and existing client records include related details beyond the first CRM schema.  
**Consequence:** The user must trigger import while signed in as a CRM manager/admin; the encryption key must be configured before import.

## ADR-006: Add Sales Representative as an explicit role

**Decision:** Sales access is granted by the explicit `Sales Representative` account role, not by the employee category alone. Manager/Admin/Super Admin can manage team pipeline; sales representatives are scoped to assigned inquiries and owned leads.  
**Reason:** Job category data is descriptive and cannot safely act as authorization.  
**Consequence:** Existing sales employees need an authorized role update before they can use the CRM.

## ADR-007: Temporary demo dashboard authentication and external bookings

**Decision:** Keep temporary email/password + OTP demo authentication in one clearly replaceable configuration and validate it on the server using signed, expiring HTTP-only cookies. Protect dashboard pages and internal API families at the Next.js proxy boundary; keep the existing Better Auth fallback for when demo auth is disabled. Treat Google Calendar Bookings as a separate read-only feed; show visibly labelled sample data when Google is not configured.

**Reason:** The dashboard needs usable local access without creating database identity records, while client appointments must remain distinct from the internal agenda and must not be represented as connected without OAuth credentials.

**Consequence:** Demo credentials are public test values and must never be used for real accounts. Google connection needs an OAuth refresh token with Calendar events read-only scope. The booking feed uses a strict timed-event, external-attendee and configurable-keyword heuristic; it does not claim every Calendar event is a booking.

## ADR-008: Keep copied WACRM routes in the `/crm` namespace

**Decision:** Mount WACRM pages and API routes under `/crm`; make `/crm` open `/crm/dashboard`; do not apply the Ceasiun dashboard's page-level sign-in redirect to WACRM. Keep WACRM's existing API account/session checks.

**Reason:** The copied application assumes root-level paths, while the host already owns routes such as `/dashboard`. Prefixing WACRM navigation and API paths prevents collisions and 404s without moving the copied folders.

**Consequence:** The routes remain under `/crm`; business API access is now gated by the Team Better Auth session and Prisma workspace. See ADR-012 for the current identity/data boundary.

## ADR-009: Embed WACRM under the host document and scope its font tokens

**Decision:** Keep the host App Router root layout as the only document root. WACRM's nested layout provides its theme and components inside a normal element, and its typography uses a CRM-specific font variable mapped through CRM CSS tokens.

**Reason:** Nested document tags are invalid in the App Router, and a self-referencing font token can leave CRM text using unexpected fallback fonts.

**Consequence:** CRM styles remain isolated through its CSS variables without creating another document or changing the host site's typography.

## ADR-010: Do not cache CRM responses in shared/browser caches

**Decision:** Apply `Cache-Control: private, no-store` to the mounted `/crm` route namespace in the host Next.js config.

**Reason:** CRM pages and APIs can contain account-specific messages, contacts, configuration, and tokens; the copied application's old standalone cache policy did not carry over when the routes moved under the host app.

**Consequence:** Each CRM response is fetched fresh and cannot be stored by a shared cache. Hashed Next.js static assets keep their normal immutable caching behavior.

## ADR-011: Mark service-role clients as server-only

**Decision:** Import Next.js's `server-only` marker in each helper that constructs a Supabase service-role client.

**Reason:** Service-role credentials bypass row-level security and must never enter a Client Component bundle. Route-only call sites are not a durable guard against a future import from client code.

**Consequence:** Next.js fails the build if these helpers are accidentally imported into a Client Component; Vitest maps the compile-time marker to an inert test module.

## ADR-012: Use Team identity and Prisma as the only WACRM identity and data source

**Decision:** WACRM access is authenticated by the existing Better Auth Team session and authorized by the Team role ceiling. CRM business data, RPC behavior, and object storage are served through Prisma/PostgreSQL. The CRM membership roster is derived from Team users; legacy CRM invitations and role/removal mutations are retired.

**Reason:** The user directed that Customer Operations use existing Team accounts, roles, and PostgreSQL instead of a separate Supabase authentication system. Legacy WACRM auth identities do not map to active Team users and were intentionally discarded.

**Consequence:** The old Supabase-style client interface may remain temporarily for copied modules, but it delegates auth to Better Auth and data/RPC/storage calls to protected Prisma endpoints. It must not instantiate Supabase auth or data clients. Prisma scalar `orderBy` fields must use `SortOrder` strings; the nested null-placement form is not accepted by the generated client currently in use. Local PostgreSQL is currently configured; deployment to Neon/production and live Meta behavior require separate verification.

## ADR-013: Reconcile ambiguous social comment actions without automatic replay

**Decision:** An admin may record a verified sent or not-sent outcome for an account-scoped social comment action in `unknown` state. Reconciliation updates only the local action status and never calls Meta. Actions remain non-replayable automatically; a deliberate retry is available only when the operator confirmed that the external action was not sent and the action remains eligible.

**Reason:** Network failures can leave external delivery ambiguous. Replaying replies or moderation calls can create duplicates or unintended changes, while an operator needs a supported way to clear the unknown state after checking the Meta account.

**Consequence:** The audit row is retained with its original request and text, and its status reflects the operator's resolution. Private replies preserve their one-attempt reservation even when the operator confirms they were not sent.

## ADR-014: Extend the shared automation engine with explicit channel scope

**Decision:** Keep one automation engine and add channel selection to message, keyword, interactive-reply, first-inbound, and tag-added triggers. Missing channel configuration means WhatsApp for backward compatibility. Social message sends route through the channel-aware social sender; unsupported WhatsApp template and interactive steps are rejected for social selections. Social webhook dispatch uses a stable event fingerprint in the existing automation log to avoid replaying steps after webhook recovery.

**Reason:** Instagram and Messenger need to share CRM conditions/actions without inheriting WhatsApp message formats, and webhook retries must not send duplicate replies. Existing automations should retain their current WhatsApp behavior until an operator opts into another channel.

**Consequence:** Social text replies retain the shared sender's identity, permission, token, idempotency, and customer-service-window checks. Conversation-level human takeover is enforced on automated WhatsApp and social DM sends; WhatsApp flows do not consume inbound replies while paused. Manual sends remain available. Comment automation is addressed by ADR-015; Meta Conversation Routing ownership, full handover events, and social interactive message types remain open.

## ADR-015: Run comment automation from durable comment events

**Decision:** Dispatch a shared automation trigger only for a newly received Instagram or Messenger comment after the comment is saved. Filter by channel, optional keyword, platform media ID, and whether the exact channel identity already links to a CRM contact. Provide a dedicated public/private reply step that calls the same guarded comment-action service as manual replies. Keep comment threads separate from DM conversations.

**Reason:** Comment replies have distinct eligibility and one-private-reply rules. Reusing the comment action service preserves these checks and its delivery reservations; a generic DM send cannot safely target a comment. Comment-created echoes and webhook retries must not create reply loops or duplicate CRM actions.

**Consequence:** A stable event key is stored on each automation log with a database uniqueness constraint, and the comment action uses a deterministic per-step key. Business-authored comments and non-add comment updates do not trigger runs. The rule currently accepts a platform media ID rather than offering a post picker; exact contact linking exists only when an operator has linked the channel identity. Live Meta behavior and the local migration do not imply production readiness.

## ADR-016: Treat Instagram mentions as automation events, not comments

**Decision:** Process Instagram comment and caption mentions from the existing encrypted webhook queue, fetch the referenced text through the Instagram mentions fields, and dispatch an opt-in `social_mention_received` trigger. Match only an exact existing Instagram identity and use the webhook event fingerprint for deduplication. Do not route caption mentions through comment persistence or comment-reply actions.

**Reason:** Mention webhooks have different payloads for comments and captions, and Instagram exposes a distinct mentions reply endpoint. Treating a media caption as a social comment would create incorrect history and reply eligibility.

**Consequence:** The automation trigger supports type, media, keyword, and contact-link filters. Manual mention history and public replies use a distinct account-scoped record and one-attempt reservation; no mention-specific automation reply action is available. Live delivery still depends on connected Instagram credentials and permissions.

## ADR-017: Keep Meta thread ownership separate from local takeover

**Decision:** Store Meta's reported thread-control state separately from the WACRM teammate takeover flag. Process pass/take control events and Business Agent handoff notices through the durable webhook worker, scope them by the exact channel identity, and block social sends when Meta has reported anything other than confirmed ownership.

**Reason:** WACRM's local pause controls automations and flows but does not transfer ownership in Meta. Treating these flags as equivalent could resume sends while another connected app or Meta Business Agent still owns the thread.

**Consequence:** Accounts that have never reported routing state preserve the existing send path. Once Meta reports ownership, idle, or an unknown state, sends require confirmed `owned`. Messenger inbox threads poll the Page Conversations `is_owner` field while open when the required Page routing permissions are available; Instagram Business Login remains event-driven, and no control-transfer action is exposed. Live routing needs Meta configuration and verification.

## ADR-018: Keep marketing consent auditable and gate campaign sends

**Decision:** Store marketing permission changes as append-only account/contact/channel/purpose events. Record the authenticated actor, event time, stated source, and optional evidence reference. The latest event determines whether a contact is currently eligible for a channel's marketing campaign. WhatsApp broadcast and resume delivery fail closed unless the latest event is a grant. Do not enable Instagram or Messenger campaigns based only on a CRM-entered consent record; their supported Marketing Messages eligibility and platform token must also be verified.

**Reason:** Consent can be withdrawn, and rewriting an earlier grant erases the audit trail. A local grant record is useful evidence but is not proof of Meta platform eligibility or an issued Marketing Messages token.

**Consequence:** Existing WhatsApp campaign contacts without a recorded grant are blocked and need a sourced grant event before sending. WhatsApp audience eligibility preview and scheduled dispatch reuse that grant rule; scheduled dispatch additionally needs the shared cron secret and an external recurring invocation. Instagram/Messenger Marketing Messages, their platform-issued eligibility tokens, external consent intake, and campaign analytics remain separate implementation work. The current local migration is additive; production deployment is not implied.

## ADR-019: Keep social comment ownership account-scoped and auditable

**Decision:** Store a current assignee on each root social comment and append an assignment event whenever that assignee changes. Verify the target user belongs to the caller's CRM account before updating. Keep assignment history separate from Meta comment actions and do not permit assignment changes after a comment is resolved or deleted.

**Reason:** Social comments need an accountable team owner without treating the comment author as a CRM identity or conflating an internal ownership change with a public Meta action.

**Consequence:** The comments queue can filter unassigned and current-user work, while the append-only event records actor, previous assignee, and new assignee. Assignment IDs are account-profile IDs rather than foreign keys to external platform identities. The additive migration has only been applied to local `ceasiunAuth`.

## ADR-020: Link pipeline deals to explicit account-scoped conversations

**Decision:** Let an agent start a deal from the active inbox conversation and store the existing nullable conversation relation on the deal. Validate that the selected conversation belongs to both the deal contact and the caller's account whenever a deal insert or reference-changing update is made.

**Reason:** Agents should be able to continue a social or WhatsApp conversation as a pipeline opportunity without creating duplicate contacts or guessing identity from a display name. A conversation link must not cross contact or account boundaries.

**Consequence:** Inbox-to-pipeline creation preselects the current contact and conversation, and the deal form permits selecting another conversation for that contact. The schema already contains the nullable relation, so no migration was needed. This does not verify external Meta delivery or account configuration.

## ADR-021: Record conversation status and assignment history in PostgreSQL

**Decision:** Capture conversation creation, status transitions, and assignee changes with a database trigger in an account-scoped event table. Calculate resolution metrics from each `closed` transition and its open cycle, preserving the assignee at closure.

**Reason:** The current `closed_at` field resets when a conversation reopens, so it cannot measure separate close cycles or historical assignment. A database trigger records changes regardless of whether they come from the inbox, an API route, or an automated workflow.

**Consequence:** The dashboard reports close-cycle resolution counts and durations by channel and closing assignee. Historical cycles before the additive migration cannot be reconstructed. Inbox assignment changes now set a transaction-local actor value before the trigger runs; legacy and automated updates without actor context remain unattributed. The migrations were applied only to local `ceasiunAuth`.

## ADR-022: Apply the account reply goal consistently across channels

**Decision:** Use the existing account `replyTargetMinutes` value to measure successful first human replies for WhatsApp, Instagram, and Messenger. Report both the count and share of measured first replies inside the goal, and exclude automated replies and unanswered customer messages.

**Reason:** A reply target is a workspace service expectation, and channel-only reporting would hide whether social inbox work meets the same expectation. The metric should describe completed first responses rather than imply that unanswered threads met the target.

**Consequence:** Channel and employee analytics show goal compliance using the current account setting. Existing account configuration is reused; no migration or per-channel target is introduced.

## ADR-023: Preview WhatsApp consent without mutating campaign contacts

**Decision:** Resolve the broadcast audience on the server within the authenticated account, apply excluded tags, and count contacts as eligible only when their latest WhatsApp marketing consent is granted and their stored phone number is valid. Match CSV phones against existing account contacts without inserting or updating contacts; unmatched CSV numbers count as ineligible. Keep the send and resume consent checks as independent enforcement points.

**Reason:** A campaign preview should help an operator identify missing consent before dispatch, while an uploaded list must not create CRM records just because the operator is inspecting eligibility. The estimate must use the same account boundary and latest-event consent rule as the delivery guard.

**Consequence:** The wizard displays eligible and ineligible counts with a point-in-time limitation. This does not prove Meta will accept a message or enable Instagram/Messenger Marketing Messages, whose platform-specific opt-in token and eligibility rules remain separate.

## ADR-024: Dispatch scheduled broadcasts through the existing delivery path

**Decision:** Persist the scheduled broadcast and its recipient/template-parameter snapshot before changing its status from `draft` to `scheduled`. A shared-secret cron endpoint conditionally claims due scheduled or partially drained broadcasts and uses the existing server-side resume planner and delivery function. Cancel only while a broadcast is still `scheduled` and its due time is in the future. The resume planner independently rejects future and cancelled broadcasts.

**Reason:** A schedule must not send before its complete recipient set is durable, race a cancellation, or bypass the existing per-recipient consent check and retry behavior. Reusing the same planner also keeps frozen template parameters and optional media headers consistent with resumed sends.

**Consequence:** Deployments must set `AUTOMATION_CRON_SECRET` and invoke `/crm/api/whatsapp/broadcast/cron` periodically with the secret in `x-cron-secret`; the local environment currently lacks that setting, so local due-time dispatch is not configured. Large sends drain in capped passes; a stale lock can be reclaimed after the existing 30-minute window, with the same uncertainty limits as manual resume after an interrupted provider request. No schema migration was needed because `scheduled_at` and delivery lock columns already existed.

## ADR-025: Expose campaign availability by verified channel capability

**Decision:** The campaign list and composer explicitly identify their current outbound campaign support as WhatsApp-only. Do not expose Instagram or Messenger bulk-send controls until the exact current Marketing Messages product, account/app eligibility, opt-in token flow, permissions, cadence, and delivery reporting are validated for this integration. Do not implement the deprecated legacy Messenger Recurring Notifications `notification_messages` route.

**Reason:** A shared inbox capability or local marketing-consent record does not grant Meta campaign eligibility. Meta's legacy Messenger documentation records a February 10, 2026 deprecation and points Partners to a replacement API; Instagram Messaging now lists a Marketing Messages API. The product availability is confirmed, but this app has not validated the products' current access, consent-token, send, cadence, and reporting contracts or received eligible Meta test access.

**Consequence:** Existing WhatsApp template campaigns continue through their consent-checked send path. Social DMs, comments, and eligible replies remain subject to their own messaging windows and checks. Campaign UI and docs must describe WhatsApp-only campaign sends until current product contracts, eligible access, and test evidence support another channel. No schema change is introduced by this UI policy.

## ADR-026: Report campaign cohorts using local delivery counters

**Decision:** Channel Activity reports WhatsApp campaigns by account and campaign creation date. For campaigns created during the selected rolling range, show the current broadcast recipient, send, delivery, read, reply, and failure counters. Label these as lifetime local CRM delivery totals and do not present them as events limited to the selected period or as Meta reach/ad insights.

**Reason:** The current broadcast schema persists aggregate counters and campaign creation time, but not a complete timestamped event ledger for every recipient status transition or external ad metric. Reconstructing exact period activity from the current counters would be misleading.

**Consequence:** The dashboard can compare recent campaign cohorts without a schema migration. Exact event-time reporting, per-campaign time series, and Meta campaign/ad reporting require separate event records or authorized platform sources.

## ADR-027: Attribute pipeline source only through linked conversations

**Decision:** Report a deal's source channel only from the exact `conversation_id` linked to that deal. Keep deals without a conversation in an `unattributed` group, and put linked conversations whose channel cannot be read in a separate `unknown` group. Calculate channel win rate from won and lost deals only.

**Reason:** A display name, phone number, or contact-level identity cannot prove which channel originated a deal. Exact conversation linkage is already validated against the deal contact and account, and it avoids fabricating channel attribution.

**Consequence:** Pipeline analytics can show per-channel open/won/lost counts and closed win rates without a schema change. Deals not explicitly linked to a conversation stay visible as unattributed rather than disappearing or being guessed.

## ADR-028: Preserve broadcast recipient status events

**Decision:** Record each broadcast recipient's sent, delivered, read, replied, and failed status transition in an append-only account- and campaign-scoped event table. Use provider timestamps when available and database time for local send failures without a provider event. Keep event counts separate from current campaign lifetime counters.

**Reason:** Recipient rows retain only the latest status, so they cannot support time-series reporting or preserve failed attempts across retries. Existing milestone timestamps allow partial backfill, but overwritten history cannot be inferred.

**Consequence:** Campaign detail can show daily event counts and retries over a selected range. Event history begins with the additive migration except for existing sent/delivered/read/reply timestamps that can be backfilled; older failures and prior retry cycles remain unavailable. The migration was applied only to local `ceasiunAuth`.

## ADR-029: Persist conversation priority in the shared inbox

**Decision:** Store a default-false `is_priority` flag on the account-scoped conversation and update it through an authenticated route constrained by both conversation ID and account ID. Use the shared inbox list and filter for all channels.

**Reason:** Agents need a persistent way to distinguish urgent work across WhatsApp, Instagram, and Messenger without conflating priority with conversation status or assignment.

**Consequence:** Priority is visible in the thread and list and can be filtered across channels. It records current priority only; this decision does not introduce a priority-change audit log. The additive migration was applied only to local `ceasiunAuth`.

## ADR-030: Attribute human inbox assignment changes at the database trigger

**Decision:** The authenticated inbox assignment route sets the acting user in a transaction-local PostgreSQL setting before updating the account-scoped conversation. The existing event trigger copies that actor ID into the append-only event in the same transaction. Reads resolve actor and assignee names only from profiles in the same account.

**Reason:** A follow-up update to an event row could attach the wrong actor under concurrent assignment changes. Transaction-local context keeps the conversation update and its actor attribution atomic while preserving trigger coverage for assignments from other paths.

**Consequence:** Inbox assignment history identifies authenticated human changes. Historical rows and system/automation changes that do not establish actor context remain null and are displayed as former team member or system/automation. The additive migration was applied only to local `ceasiunAuth`.

## ADR-031: Store account-scoped conversation teams separately from account membership

**Decision:** Add conversation teams and team membership as account-scoped CRM records. Validate every selected member against the workspace's existing profiles. Let each conversation be assigned to one individual or one team through the inbox route, and record previous/current team IDs in the existing conversation event ledger. Resolve team names only within the caller's account.

**Reason:** Account membership is shared across product areas and is not a substitute for CRM routing groups. Separate teams allow CRM-specific membership without changing employee roles or other project teams.

**Consequence:** Admins manage teams in Members settings; agents can route conversations to those teams, and team members can filter the inbox to their own teams. The local additive migration adds nullable team assignment and history fields. Deletion is refused while conversations still use a team. Automated individual round-robin assignment is implemented separately; system assignment events without actor context remain unattributed.

## ADR-032: Attribute human AI takeover assignment changes in the same transaction

**Decision:** Update inbox AI takeover/resume state through an account-scoped Prisma transaction. Set the signed-in actor in transaction-local PostgreSQL context before changing conversation assignment so the existing database trigger records human assignment history atomically. Resuming AI clears both individual and team ownership.

**Reason:** The AI takeover controls are manual ownership actions and must appear in the same assignment timeline as direct inbox assignments. A resumed conversation must release either ownership form so routing and automation do not disagree about who owns the thread.

**Consequence:** The takeover route remains agent-only and verifies the conversation through the caller's account before mutation. Activity notes continue to be recorded through the existing RLS-scoped client. No schema migration was needed; prior takeover changes are not retroactively attributed.

## ADR-033: Extend social messaging windows only from verified ad referrals

**Decision:** Keep the standard 24-hour social reply window unless a signed Meta webhook identifies an ad referral with `source: ADS`, a numeric ad ID, the exact sender identity, and a valid timestamp. Persist unmatched referral events by account and channel connection, then attach them to the exact conversation when either webhook arrives first. For confirmed Click-to-Messenger/Click-to-Direct conversations, allow the documented fixed seven-day period from the first ad-started inbound message; later messages do not reset that ad deadline. Use the same expiry calculation in the sender guard and inbox timer.

**Reason:** A generic referral link or recent message cannot prove eligibility for Meta's ad-specific window. Referral/message webhooks may arrive in either order, while the send decision must remain tied to the exact social identity and verified ad source.

**Consequence:** The additive local migration stores the referral and the conversation's ad-window start/ad ID. Other entry points retain the 24-hour limit, and live eligibility remains subject to Meta app configuration and authorized account testing. The Meta app must subscribe to the relevant referral webhook.

## ADR-034: Route automated Instagram mention replies through the mention ledger

**Decision:** An Instagram mention automation can reply only when triggered by a verified webhook that has persisted the mention. Pass the returned mention row ID, connection ID, and stable mention event key to the automation step; verify all three with the automation account before sending through the existing one-attempt mention action.

**Reason:** A mention reply is a platform-specific response to the original comment or caption mention, not a normal DM. The ledger already enforces permissions, one-attempt reservation, and manual review when delivery is uncertain.

**Consequence:** The builder exposes a mention-reply step for `social_mention_received` automations. No migration is required; stable trigger-key logging prevents webhook retries from creating a second automation run. Live Meta behavior still needs authorized account testing.

## ADR-035: Serialize automation round-robin assignment per step

**Decision:** Select the next active eligible Team user through a PostgreSQL function keyed by account, automation, and assignment step. Serialize each key with a transaction advisory lock and persist the selected text user ID as that step's cursor. The Prisma-backed system worker calls the function through an explicit RPC allowlist entry; specific-agent mode continues to verify the selected profile before updating a conversation.

**Reason:** Selecting an arbitrary first profile is not round-robin, and concurrent automation runs must not assign the same position in the cycle. The host identity table stores Team IDs as text and the legacy `profiles` table is only a compatibility view, so the function must use the real Team user source and retain the ID's text representation.

**Consequence:** Eligible roles follow the existing Team role mapping (`Super Admin`, `Admin`, `Manager`, `Sales Representative`); viewers and inactive users are excluded. Conversation assignment clears any previous team owner. The additive migrations were applied only to local `ceasiunAuth`; broader workspace membership is not modeled by this host identity adapter and live CRM behavior remains subject to account testing.

## ADR-036: Scope automation analytics to the selected account and period

**Decision:** Aggregate automation execution status counts using both the current WACRM account ID and automation ID, with a caller-selected rolling 7-, 30-, or 90-day window. Return exact period-wide counts separately from a newest-first sample of at most 50 detailed execution logs.

**Reason:** The execution counter on an automation is lifetime-only and cannot report period success rates. A bounded recent log list is useful for diagnosis, while analytics totals must not be inferred from that truncated sample or include another account's rows.

**Consequence:** The Logs view reports period success, partial, failure, other-status, and success-rate metrics alongside the latest 50 step-level records. Pagination of detailed execution rows remains follow-up work.

## ADR-037: Dispatch lead lifecycle automations from protected deal writes

**Decision:** Treat WACRM pipeline deals as lead records for automation events. Dispatch `deal_created` after a protected account-scoped create and `deal_stage_changed` only after an actual locked-row stage transition. Include deal, pipeline, stage, prior-stage, contact, status, and event key in the automation context. Route UI create/update/move writes through server APIs that validate linked records before dispatch.

**Reason:** The UI previously wrote deals directly through the compatibility data API, which could not reliably distinguish a real stage transition or prevent callers from fabricating trigger payloads. A protected server write can compare the prior stage and verify linked records.

**Consequence:** The visual builder exposes pipeline and destination-stage filters. Stage changes that leave a deal in the same stage do not dispatch. Automations must choose actions suitable for deals without a linked conversation; existing messaging steps keep their normal policy checks.

## ADR-038: Requeue dead-letter Meta events with an explicit retry baseline

**Decision:** Permit account admins to manually requeue only failed social webhook events for a connected, non-expired Meta account. Compare-and-set the failed status and lifetime attempt count so two admins cannot queue the same dead-letter event concurrently. Keep cumulative attempts, but store the cumulative-at-requeue baseline so the processor applies its normal bounded eight-attempt backoff to each explicitly authorized retry cycle. Record retry count, actor, and timestamp.

**Reason:** Automatically replaying an exhausted event forever can amplify repeated failures, while permanently stuck dead letters have no recovery path. Resetting the lifetime attempt counter would erase useful operational history. An explicit, auditable retry cycle preserves both bounded retries and that history.

**Consequence:** Admin settings show only the five most recent failed event types/timestamps per connection and a queue-again action; payloads and stored error text stay private. The additive migration is applied only to local `ceasiunAuth`. Requeued work still depends on the configured webhook worker/cron and remains unverified against live Meta accounts.

## ADR-039: Keep automation test runs side-effect-free

**Decision:** Preview a builder's current workflow by validating it, evaluating its real trigger matcher against a synthetic sample context, and simulating condition branches and message interpolation. Bound requests by payload size, total steps, and nesting depth. Do not call send providers, webhooks, or CRM mutation handlers.

**Reason:** Operators need to inspect trigger matching and branch selection without contacting customers or changing CRM data. Reusing the production trigger matcher keeps trigger behavior aligned, while a separate simulator avoids invoking the side-effecting execution engine.

**Consequence:** Test results are a planned path, not evidence of delivery, live Meta eligibility, external webhook success, or cron timing. The current builder configuration can be tested before saving; immutable automation version history remains separate follow-up work.

## ADR-040: Preserve automation revisions as account-scoped snapshots

**Decision:** On initial creation, duplication, and each successful save, capture the automation's trigger configuration, activation state, and nested step tree in an immutable version row with an account-scoped monotonic sequence, actor, and timestamp. Serialize sequence allocation with a transaction advisory lock. Permit agents to browse the latest 30 snapshots and load one into the editor; require an explicit subsequent save to apply it.

**Reason:** Editing automation steps in place otherwise destroys the prior workflow, making accidental changes and regressions difficult to recover from. Loading a snapshot into the editor allows review before activation or persistence.

**Consequence:** Migration `20261122200000_automation_versions` adds the history table and is applied only to local `ceasiunAuth`. Snapshots follow the automation's account and deletion lifecycle; older entries beyond the 30-item editor/API window are not yet paginated. Automation creation, duplication, and PATCH now write configuration/steps and their initial or prior/resulting snapshots in one account-scoped Prisma transaction. PATCH operations acquire the per-automation advisory lock before reading or changing state, serializing edits and version allocation; failures roll back the whole operation.

## ADR-041: Diagnose WhatsApp Marketing Messages Lite separately

**Decision:** Read `marketing_messages_lite_api_status` and `marketing_messages_onboarding_status` from the configured WABA in the existing server-side WhatsApp health path and display the result in WhatsApp settings. Treat lookup failure as a separate diagnostic failure; it must not downgrade a valid standard Cloud API connection. Do not enable Lite sending from eligibility status alone.

**Reason:** Meta exposes WABA eligibility/onboarding through the WhatsApp Business Account Graph API fields, but actual Marketing Messages Lite sending requires separate Advanced Access and WABA onboarding. The existing CRM campaign sender uses the standard Cloud API and has no Lite-specific send, partner onboarding, or insights workflow.

**Consequence:** No schema migration is needed. The current diagnostic needs the existing token's WABA permissions and account ID. The settings message explicitly says app permissions, template support, onboarding, send access, and reporting must be verified separately; only accounts Meta reports as onboarded can be considered for later Lite send integration.

## ADR-042: Capture inbound WhatsApp marketing opt-outs idempotently

**Decision:** Treat exact standalone WhatsApp messages `STOP`, `STOP ALL`, `UNSUBSCRIBE`, `CANCEL`, `END`, `QUIT`, and `REMOVE` as marketing-consent revocations. Append one account/contact-scoped ledger event per provider message ID and suppress CRM flow execution, outbound automation, and AI replies for that inbound event. If the revocation cannot be stored, stop processing the event.

**Reason:** Customers need a direct way to revoke marketing permission, and webhook retries must not create duplicate consent events. The existing append-only ledger preserves source and evidence without rewriting earlier consent history.

**Consequence:** Migration `20261123120000_wacrm_whatsapp_optout_idempotency` adds a nullable idempotency key and unique account/channel/key index; it is applied only to local `ceasiunAuth`. The implementation handles inbound WhatsApp text only; other channel-specific opt-out semantics and external consent intake remain future work.

## ADR-043: Require reconnection after a rejected social access token

**Decision:** When an Instagram or Messenger send receives Meta Graph API error code 190, mark that account-scoped channel connection reauth_required, fail the rejected message, and surface a reconnect action in channel settings. Do not retry the message automatically.

**Reason:** Meta access tokens can be revoked before their recorded expiration, and the failure is often discovered only when an API request is made. Reusing the rejected token only causes more failed sends; replaying the message would add risk without resolving authorization.

**Consequence:** No migration is required. The behavior relies on Meta's explicit invalid-token code 190 and covers social DM sends; other Meta error classifications and live revocation behavior remain to be verified with authorized assets.

## ADR-044: Refresh near-expiry Instagram Login tokens in the existing cron

**Decision:** Refresh connected Instagram Login tokens only while they remain valid and are within seven days of their recorded expiry. Require the granted instagram_business_basic permission, call Meta's graph.instagram.com refresh endpoint server-side, encrypt the replacement token, and condition the write on the account, connection, active status, and old encrypted token. Mark a connection reauth_required only when Meta confirms the token is invalid. Do not make Messenger or WhatsApp token-refresh assumptions.

**Reason:** Meta documents a 60-day Instagram Login token lifecycle, permits a refresh only for an unexpired token at least 24 hours old, and requires instagram_business_basic. The existing authenticated social webhook cron already runs scheduled recovery work and can perform this maintenance without adding infrastructure.

**Consequence:** No schema migration is needed. The existing cron must remain scheduled in deployment. Each run checks at most ten near-expiry connections, and stale concurrent updates are skipped. Transient failures are counted without changing connection state; production behavior still requires validation with an authorized Instagram Professional account.

## ADR-045: Disconnect social accounts locally without deleting CRM history

**Decision:** Allow account admins to disconnect Instagram and Messenger connections by clearing their stored access and refresh credentials, expiry, and granted permission list, then setting the connection status to disconnected. Preserve the connection row and all CRM history. Stop accepting new webhooks for disconnected accounts and discard their already-queued events. Treat local disconnect separately from revoking the app grant at Meta.

**Reason:** Teams need to stop CRM access without deleting historical conversations, comments, or assignments. Keeping a tombstone connection preserves foreign-key integrity and allows the same account to be reconnected later.

**Consequence:** No schema change is needed. Reconnection reuses the account-scoped connection row. Revoking the Meta app grant remains an owner action in Meta settings; this action only removes the CRM's stored token. An event already processing concurrently may finish before it observes the disconnect state.

## ADR-046: Accept external consent events through the scoped contacts API

**Decision:** Let account integrations append marketing grant/revocation events for an existing account-scoped contact through `POST /api/v1/contacts/{id}/consent`, protected by `contacts:write`. Require channel, status, source, and idempotency key; preserve optional evidence reference and event time. Prefix the stored source with the API key ID so machine-originated events are auditable.

**Reason:** External website or form systems need a server-to-server way to record the permission they collected without bypassing the consent ledger or relying on manual CRM entry. Retried form submissions must not create duplicate events or silently attach to a different contact.

**Consequence:** The endpoint only writes CRM evidence to an existing contact and remains account-scoped. It does not collect permission itself, mint Meta platform tokens, or authorize Instagram/Messenger marketing campaigns. No schema migration is needed; the existing consent idempotency key is reused.

## ADR-047: Filter contacts by existing channel relationship

**Decision:** Define a contact's channel membership as having an account-scoped channel identity or conversation on that channel. Apply this definition on the server with the existing search and tag filters, exact count, and pagination. Keep channel membership separate from contact identity merging.

**Reason:** The contact directory needs platform segmentation without guessing from names or phone numbers. A phone number alone does not prove that a contact has communicated on WhatsApp, and an Instagram identity must not be conflated with a Messenger identity.

**Consequence:** The authenticated endpoint returns contacts and their tags only within the current account. No migration is needed; contacts with no identity or conversation on a channel do not appear in that channel's filter.

## ADR-048: Measure contact recency from customer activity events

**Decision:** Define contact activity recency from account-scoped conversations' latest message time, linked social comments' external creation time (falling back to local creation only when external time is unavailable), and linked Instagram mention event time. A selected channel constrains every event source to that channel; "no recorded interaction" excludes conversations with messages and linked social events.

**Reason:** Using database import or update time would make old comments appear newly active after a history sync. Channel-scoped recency must also avoid qualifying an Instagram contact solely because of a recent WhatsApp conversation.

**Consequence:** The contacts endpoint computes recency filters in SQL-backed Prisma queries with exact counts and pagination. No schema migration is needed. Interactions not linked to a contact remain outside contact recency.

## ADR-052: Store an explicit Meta campaign association on CRM broadcasts

**Decision:** Allow an account agent to link a CRM broadcast to one Meta campaign by ID. Verify the campaign against the same account's configured Meta ad account before storing its ID, name, link time, and actor. Keep the association removable and account-scoped.

**Reason:** A CRM broadcast and a Meta Ads campaign can be related operationally, but matching their metrics by date or name alone would imply attribution that the available data does not establish.

**Consequence:** Broadcast detail can display a verified operator-selected campaign association. The relationship does not claim causal attribution, and CRM recipient counts remain separate from Meta-reported results. The nullable fields require additive migration `20261123190000_wacrm_broadcast_meta_campaign` locally and Supabase migration `063_wacrm_broadcast_meta_campaign.sql` in deployment.

## ADR-053: Keep request redirects in Cloudflare-supported Edge Middleware

**Decision:** This is a historical implementation choice for the current redirect code, not a general feature-support guarantee. Keep redirects limited to Web APIs and `NextResponse`; keep dashboard authentication in its existing layout and CRM/API authorization in route boundaries. Do not place Node-only token verification in middleware. Check the canonical OpenNext standard before changing this convention.

**Reason:** Next.js 16 renamed Middleware to Proxy, while the installed OpenNext version's Node Middleware/Proxy support is experimental and version-sensitive. The root redirect implementation is Web API-only; that does not establish support for arbitrary Middleware features.

**Consequence:** Existing route guards remain server-side. Reassess this historical convention during a Next/OpenNext upgrade and validate in Workers preview. See `architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md` and `CLOUDFLARE_OPENNEXT_AUDIT.md`.
