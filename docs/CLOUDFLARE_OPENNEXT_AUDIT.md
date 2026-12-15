# Cloudflare OpenNext Compatibility Audit

> This dated audit records implementation findings and verification attempts. The permanent, version-aware rules and current service/binding inventory are in [Cloudflare Workers and OpenNext Standard](architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md).

**Audit date:** 2026-11-25  
**Target:** Next.js 16.4.5, `@opennextjs/cloudflare` 1.20.18, Wrangler 4.168.0

## Findings and changes

### Middleware and authentication

- This checkout had no root `src/proxy.ts`, although the nested WACRM middleware test imported it. The host app uses `src/app` and has no separately built WACRM Next application or package manifest under `src/wacrm`.
- Cloudflare's current OpenNext guide lists Middleware as supported and Node.js in Middleware as not yet supported. OpenNext 1.20.18 contains Node middleware bundling but labels it experimental and unsupported by its maintainers. The root redirect logic therefore uses `src/middleware.ts`, which only imports Next's request/response APIs and uses no Node modules.
- Existing authentication stays at the current boundaries: the dashboard layout calls `hasDashboardAccess()`, and account/API handlers perform their own authorization. The HMAC token implementation remains server-only in the default Node runtime; its format, secret fallback, payload, purpose, expiry, and timing-safe comparison are unchanged.
- The nested `src/wacrm/src/middleware.ts` remains untouched. It is source inside the host application, not a root Next middleware convention.

### Worker runtime and Node APIs

- OpenNext runs the host app with its Node.js runtime. Wrangler enables `nodejs_compat`; server-side `node:crypto`, `Buffer`, `node:net`, and other supported Node APIs are not moved into Edge Middleware. The one explicitly Edge route, `src/app/crm/icon.tsx`, uses `next/og` and no Node APIs.
- File-backed demo persistence in `src/lib/demo-store.ts` is reached only in non-production demo mode; `isDemoMode()` is false in production. It is not a production Worker data store.
- Invoice and quotation PDF generation previously expected a local Chromium binary. It now uses the Cloudflare Browser Run Puppeteer client and `BROWSER` binding when `PDF_BROWSER_PROVIDER=cloudflare`, closing remote pages/sessions per request. Local and conventional server Chromium selection remains available when that provider is not selected.
- Quotation and team-document PDF handlers no longer read the logo from the request-time filesystem; the existing SVG is bundled as a data URL.
- Prisma uses the existing `pg` adapter. Workers supports outbound TCP sockets; Hyperdrive is the recommended connection path, but an actual database binding/connection and credentials must be supplied for deployment. SMTP/Nodemailer behavior and all account-dependent integrations still need runtime verification.

### OpenNext configuration

- OpenNext and Wrangler dependencies/scripts were already present. Added the adapter config and a Wrangler worker entry, static asset binding, current compatibility date, `nodejs_compat`, observability, and Browser Run binding.
- Both `bun.lock` and `package-lock.json` exist. The adapter selected Bun on Windows even though Bun is absent, so `open-next.config.ts` pins its build command to the existing npm build script.

## Modified and added files

- `src/middleware.ts`: Edge-compatible CRM redirects, preserving case-insensitive matching, path/query behavior, and 307/308 statuses.
- `src/wacrm/src/middleware.test.ts`: redirect tests now import the active host middleware instead of the missing root proxy.
- `src/lib/demo-auth-token.test.ts`: regression coverage for token format, validation, and fail-closed behavior.
- `src/invoify/services/invoice/server/browser.ts`, `pdfPage.ts`: Workers Browser Run path and per-request remote session cleanup.
- `src/app/api/quotation/generate/route.ts`, `src/app/api/team-documents/[kind]/route.ts`, `src/lib/ceasiun-logo.ts`: bundled logo data replaces request-time file reads.
- `src/cloudflare-env.d.ts`: type for the Browser Run binding.
- `package.json`, `package-lock.json`: added `@cloudflare/puppeteer`.
- `open-next.config.ts`, `wrangler.jsonc`: adapter and Worker deployment configuration.
- `docs/PROJECT_STATUS.md`, `docs/SESSION_HANDOFF.md`, `docs/ARCHITECTURAL_DECISIONS.md`: status, handoff, and runtime decision.

No files were removed. No database migrations were applied.

## Verification

- `npx tsc --noEmit`: passed after adding the narrow Browser binding type.
- `npx vitest run src/wacrm/src/middleware.test.ts src/lib/demo-auth-token.test.ts`: 2 files, 13 tests passed.
- Focused ESLint passed on changed source with `no-explicit-any` suppressed; the team-document handler has four findings under the normal rule in existing data/rendering code.
- `npm run build`: passed after the Browser Run and logo changes, including Next's production TypeScript pass and route compilation.
- `npm run cf-typegen`: Wrangler accepted the Browser binding and generated binding types. The generated full runtime type file was replaced with a small binding augmentation to avoid conflicting with the app's DOM types.
- `opennextjs-cloudflare build`: the initial attempt selected missing Bun. After pinning npm, the Next production build and OpenNext middleware/assets steps completed; server bundling stopped on Windows `EPERM` creating a symlink for `@prisma/client`. Repeating with elevated execution produced the same Windows filesystem error.
- `wrangler deploy --dry-run`: could not proceed because `.open-next/worker.js` was not produced after the symlink failure.
- Focused Playwright demo sign-in check: could not start because another Next dev server already held the project lock; the existing process was left untouched.
- `graphify update .`: completed using a task-local Git/XDG config. The graph now includes the current code; 109 SQL files were skipped because the optional SQL parser is absent.
- Full `npm run lint` did not finish within the available run; it emitted no results before being stopped. No deployment or Cloudflare runtime execution was performed.

## Readiness

| Stage | Assessment |
| --- | --- |
| Ready for OpenNext Cloudflare installation | Yes; adapter and Wrangler were already installed, and configuration is prepared. |
| Ready for OpenNext build | Source/configuration are prepared, but not verified on this Windows host. Run in Linux or WSL to confirm. |
| Ready for Cloudflare Workers deployment | No. OpenNext bundle, Wrangler preview, production secrets/database, Browser Run account binding, and authenticated runtime checks remain unverified. |

## References

- [Cloudflare OpenNext adapter guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) — current feature table says Node.js in Middleware is not yet supported.
- [OpenNext for Cloudflare](https://opennext.js.org/cloudflare) — documents Node middleware support as experimental from adapter 1.20.3.
- [Cloudflare Browser Run Puppeteer guide](https://developers.cloudflare.com/browser-run/puppeteer/) — supported Puppeteer integration through a Worker browser binding.
- [Cloudflare Node.js compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/) and [TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/) — Node API compatibility and outbound TCP behavior.
- [Cloudflare Hyperdrive and Prisma](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/prisma-orm/) — recommended PostgreSQL connection approach.
