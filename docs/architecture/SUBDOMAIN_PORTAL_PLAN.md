# Role-Based Subdomain Portals — Agreed Plan

**Status: Planning only — this subdomain setup has not been implemented.**

This document records the requested sign-in and portal-domain behavior so future work can use it as the source of truth. It does not authorize changing live DNS, deploying domains, or changing production authentication configuration by itself.

## Goal

Keep one central sign-in page on the public website, then send each authenticated user to a role-specific portal hostname. The visible portal URL must stay at the hostname root (`/`); do not expose `/dashboard` in these portal URLs.

The examples below use `<root-domain>` because the exact registered domain and its DNS status must be confirmed before configuration. Replace it consistently with the real domain (for example, `ceasiun.com` only if that is the registered domain).

## Agreed user flow

1. Everyone signs in at `https://<root-domain>/auth`.
2. After successful authentication, the server reads the user's authoritative role from the database and redirects to the matching portal root:

   | Account type | Destination |
   | --- | --- |
   | Client | `https://client.<root-domain>/` |
   | Team member | `https://team.<root-domain>/` |
   | Super Admin | `https://admin.<root-domain>/` |

3. There is no `/dashboard` suffix for any of these destinations. The team portal also opens at `team.<root-domain>/`.
4. Each hostname's `/` renders that portal's home screen while keeping `/` visible in the browser. Internal route mapping may be used, but must not change the visible URL.
5. Visiting a protected portal without a valid session sends the visitor to `https://<root-domain>/auth`. After sign-in, the role mapping above decides the destination; a caller-supplied return URL must never override the role's destination.
6. A signed-in user with the wrong role cannot enter another role's portal. Enforce this on server-rendered routes and APIs, not only in navigation or client-side UI.

## Session and authentication requirements

- Better Auth remains the single identity/session authority. No separate login system or duplicate account is intended for each subdomain.
- Configure Better Auth cross-subdomain cookies for the narrowest shared parent domain (for example `.ceasiun.com`, if that is the confirmed root domain). Cookies must remain `HttpOnly`, `Secure` in production, and use an appropriate `SameSite` policy.
- Add only the exact production origins needed to Better Auth's trusted-origin allowlist: the root domain and the three portal subdomains. Do not trust arbitrary hosts or redirect destinations.
- Keep Better Auth's canonical base URL on the root auth domain so email links and sign-in are centralized there. Review `BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL`, callback URLs, reset links, and any OAuth callbacks when implementing.
- Role checks must use the existing server-side authorization model and persisted role/membership data. Do not accept a role or destination from a browser form as authority.
- Shared parent-domain cookies are sent to subdomains. Only configure subdomains controlled by Ceasiun and avoid placing untrusted applications on that parent domain.
- Changing cookie scope can require users to sign in again. Plan for reauthentication and verify logout clears the shared session across portal hosts.

## Cloudflare / deployment plan

Preferred first option: keep the existing Next.js application, OpenNext build, and Worker. Attach the root domain and the three portal subdomains as Custom Domains to that Worker, then route requests by hostname in the application. A new Next.js project is not required for this option.

Manual Cloudflare work, after confirming the exact domain:

1. Ensure the domain is active in the correct Cloudflare zone and its authoritative nameservers point to Cloudflare.
2. In Workers & Pages, open the existing Ceasiun Worker and add Custom Domains for the root domain and each portal subdomain. Cloudflare provisions the DNS records and certificates for Custom Domains.
3. If the domain is already connected to another origin/Worker, plan the cutover before replacing its DNS/routing.
4. Deploy and verify with the project's OpenNext/Workers preview and then the intended production hosts.

Application work for AI/Codex:

1. Inspect the installed Next.js/OpenNext/Wrangler versions and current host-routing support before choosing how each hostname's `/` maps internally. The repository's Cloudflare/OpenNext standard is authoritative; do not assume generic Next.js middleware behavior is automatically supported on Workers.
2. Implement the approved host-to-portal mapping and role-based post-login redirect, preserving `/` in the visible URL.
3. Implement unauthenticated redirects to the central `/auth` page and server-side role enforcement for each portal and API.
4. Configure Better Auth shared cookies, secure attributes, exact trusted origins, and a strict redirect allowlist.
5. Verify client, team, and Super Admin flows; anonymous portal access; wrong-role access; session expiry/logout across hosts; and auth/email callbacks in Workers preview.
6. Update this plan and the status/handoff docs with verified results. Do not describe the feature as complete based on a UI or Next.js-only build.

## Scope boundaries and decisions still needed

- No domain, DNS record, Cloudflare Custom Domain, Worker route, or production secret has been changed for this plan.
- No new role, account, database migration, or user seed is requested just to add these hostnames.
- Affiliate Marketer and any future roles do not yet have an agreed portal hostname. Ask before assigning one.
- Confirm the exact registered root domain before creating hostnames or changing auth URLs.
- A separate Worker from the same repository remains an option if independent deployment/runtime isolation is later required; it is not the preferred initial setup.

## References

- [Cloudflare Workers Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [Better Auth cookies and cross-subdomain sharing](https://better-auth.com/docs/concepts/cookies)
- [Better Auth trusted origins and configuration options](https://better-auth.com/docs/reference/options#trusted-origins)
- [Repository Cloudflare Workers/OpenNext standard](CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md)
- [Repository roles and permissions](../ROLES_AND_PERMISSIONS.md)

