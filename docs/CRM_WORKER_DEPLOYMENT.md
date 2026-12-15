# CRM worker scheduling

> **Scope:** the root Ceasiun Next.js application deployment is `npm run deploy` through OpenNext and Wrangler, described in [Cloudflare Workers and OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md). This guide describes a separate GitHub Actions scheduler that calls the CRM's authenticated HTTP endpoints. Its use of “worker” means scheduled application work; it does not mean a Cloudflare Worker binding, Queue, or Cron Trigger.

The repository includes a GitHub Actions workflow at `.github/workflows/crm-workers.yml`. Three jobs call the WhatsApp scheduled-broadcast worker, Meta webhook queue worker, and automation worker every five minutes, offset from the top of the hour. The automation worker resumes delayed runs and creates persistent notifications for due WACRM contact follow-ups. Follow-up notifications require Supabase migrations `061_automation_internal_notifications.sql` and `062_wacrm_contact_follow_ups.sql`. The workflow uses the existing authenticated endpoints and does not store credentials in the repository. GitHub runs scheduled workflows from the default branch and may delay them during periods of high Actions load ([GitHub schedule documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)).

## Deployment configuration

Set the following values before enabling the workflow on a deployment:

- In the CRM host's production environment, set `AUTOMATION_CRON_SECRET` to a randomly generated secret with at least 32 characters.
- In GitHub repository **Settings → Secrets and variables → Actions → Variables**, add `CRM_BASE_URL` with the deployed HTTPS origin, such as `https://crm.example.com` (no path suffix).
- In GitHub repository **Settings → Secrets and variables → Actions → Secrets**, add `AUTOMATION_CRON_SECRET` with the same value configured on the CRM host.
- Push this workflow to the repository's default branch and enable GitHub Actions. Scheduled workflows run from the default branch; `workflow_dispatch` is available for an intentional manual run.

When either repository setting is absent, all three jobs exit without calling the CRM. Once configured, the broadcast job processes due WhatsApp campaigns through the existing consent-checked delivery path, the automation job resumes due executions and sends follow-up alerts, and the Meta job drains queued social events and maintenance work. Do not point the workflow at a development or demo deployment with real scheduled recipients.

## Verification limits

The workflow configuration can be inspected locally, but this workspace cannot configure GitHub repository secrets, deploy the CRM host, or confirm an external scheduled run. Verify the first run in GitHub Actions after configuring the host and repository settings. Do not use a live campaign as a test; use Meta test assets and a controlled test schedule.

## Current release prerequisites

- Deploy prepared Supabase migrations `061_automation_internal_notifications.sql` through `066_wacrm_social_comment_unread.sql` to the intended hosted project before enabling all new notification, follow-up, Meta app settings, broadcast association, invitation guard, and social-comment unread behavior. Confirm the project/environment before applying any migration.
- The local Prisma database `ceasiunAuth` is up to date at 43 migrations. This does not prove hosted Supabase state.
- This workspace has no `SUPABASE_ACCESS_TOKEN`, so it cannot inspect the hosted project or deploy those migrations through the Supabase Management API yet.
# CRM Worker Deployment

> This document covers the separate scheduled CRM HTTP worker workflow. The root Next.js site deployment/runtime standard is [Cloudflare Workers and OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md). The existence of this workflow does not configure a Cloudflare Cron Trigger or Cloudflare Queue.
