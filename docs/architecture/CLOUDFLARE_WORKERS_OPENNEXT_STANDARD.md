# Cloudflare Workers and OpenNext Standard

**Status:** Authoritative project compatibility contract  
**Last inspected:** 2026-11-25  
**Applies to:** the root Next.js application and its Cloudflare Workers deployment

This standard describes the checked-in configuration on the date above. Package versions, account capabilities, and Cloudflare services change; re-check official version-specific documentation and the actual configuration before relying on any conditional capability.

## 1. Current architecture and truth boundaries

The required deployment adapter is `@opennextjs/cloudflare`. The package lock currently resolves Next.js **16.4.5**, OpenNext Cloudflare **1.20.18**, its OpenNext AWS compatibility package **4.2.0**, Prisma CLI/client and Neon adapter **7.10.1**, Wrangler **4.168.0**, and npm lockfile v3. `package.json` declares Node `>=20.0.0` for deployment tooling. The local Node version is an environment fact; it is not the Worker runtime version.

```text
Next.js application
  → Next production build (`npm run build`)
  → OpenNext Cloudflare adapter (`opennextjs-cloudflare build`)
  → `.open-next/worker.js` + `.open-next/assets`
  → Wrangler / Cloudflare Workers (Node.js compatibility)
  → Cloudflare edge network and external providers
```

- **Next.js** supplies App Router rendering, routes, components, and build output.
- **OpenNext** adapts supported Next.js server behavior into a Worker bundle. It is the required adapter; do not replace it with vinext, Vite, `@cloudflare/next-on-pages`, or another framework as part of ordinary feature work. A migration requires a separate, owner-approved architecture project.
- **Workers/workerd** execute each request in an isolated, resource-limited runtime. They are not a durable Node server or a synonym for the Next Edge Runtime.
- **Wrangler** consumes `wrangler.jsonc`, provides local Worker preview, generates binding types, and builds/deploys the OpenNext output.
- **Bindings** are named capabilities explicitly configured for a Worker. Account availability does not create a binding.
- **External providers** currently include Neon PostgreSQL (Prisma runtime adapter) and configured/integrated services described below. They remain external services with their own credentials, network behavior, and availability.

`next dev`, `next build`, and `npm run build` test Next.js/Node build behavior. They do **not** prove OpenNext bundle success or workerd runtime behavior. Use `npm run preview` for a local Worker preview and test affected routes and bindings there. A passing build does not establish production secrets, account entitlements, remote database connectivity, or runtime correctness.

## 2. Checked-in Cloudflare configuration

`wrangler.jsonc` currently names Worker `ceasiun-digital-launchpad`, entry `.open-next/worker.js`, assets `.open-next/assets` bound as `ASSETS`, Browser Run bound as `BROWSER`, compatibility date `2026-11-25`, `nodejs_compat`, `PDF_BROWSER_PROVIDER=cloudflare`, and observability enabled. The OpenNext config pins its build command to `npm run build`; this avoids ambiguous package-manager selection because both `package-lock.json` and a historical `bun.lock` are present in the existing tree. npm is the project package manager. Do not install dependencies with Bun or create another lockfile.

No D1, R2, KV, Durable Object, Queue, Workflow, Hyperdrive, Images, service-worker, or self-reference binding is present in the current Wrangler config. No production secret value is asserted by this document. The Cloudflare API token was unavailable during the 2026-11-25 audit; deployed secret configuration and live account entitlements therefore remain unverified. `BROWSER` is configured, but account-side Browser Run availability and deployed operation still require runtime verification.

### Startup mitigation recorded 2026-12-15

The production deployment failed Cloudflare upload validation with error `10021: Script startup exceeded CPU time limit`. The normal bundled dry run produced 52,081 KiB total / 12,448 KiB gzip. The generated `.open-next/server-functions/default/handler.mjs` is approximately 39.96 MB and is dynamically imported by the OpenNext Worker; the startup CPU profile attributed nearly all sampled startup time to the generated startup module, not a specific user function.

`wrangler.jsonc` now opts out of Wrangler's final single-file bundling and includes a narrow ES module rule for the OpenNext runtime entry modules and lazy server handler. The first remote attempt with this configuration exposed an omitted `cloudflare/next-env.mjs`; the rules now include `.mjs` modules under `cloudflare/` and `middleware/`. Current dry-run reports 14 modules and 41,194 KiB total, including `cloudflare/next-env.mjs` and `middleware/open-next.config.mjs`. Local startup profiling reports 81.3 ms total / 57.4 ms active time (previous bundled local profile: 1,032.8 ms). The total is below Cloudflare's current 64 MiB uncompressed Worker-size limit; the gzip figure is not the current limit. Local profile time does not establish Cloudflare's authoritative startup time.

The user confirmed that the startup-mitigated config deployed as Worker `ceasiun`, version `aae095f1-5534-4da3-b8a3-3cbf7f45e874` (14 modules / 41,194.08 KiB; Cloudflare-reported startup time 20 ms). That version returned Cloudflare `1101 Worker threw exception` for the custom domain. Attached logs identified absolute Windows paths embedded in `next/og` imports for `yoga.wasm?module` and `resvg.wasm?module`; Wrangler had uploaded both WASM modules, but at Worker-relative names. In a local Worker preview, normalizing those WASM paths exposed a second issue: the unbundled ESM handler used `require()` without a module-scoped binding. `scripts/patch-worker-wasm-imports.mjs` now rewrites those imports to paths relative to the handler and initializes `require` through `createRequire(import.meta.url)`. The `preview` and `deploy` scripts run this patch immediately after `opennextjs-cloudflare build`. A fresh `npm run preview` returned HTTP 200 for `/` and `/team`. The fix has not been deployed to production; until the next deployment, the existing production version remains unhealthy. Cloudflare compatibility date `2026-11-25` uses the new module registry; Cloudflare documents `createRequire()` support for Workers using the Node.js module registry [here](https://blog.cloudflare.com/workers-module-registry-nodejs/).

## 3. Next.js feature compatibility matrix

Classification is for the installed adapter and current project configuration, not a promise about every future version. “Supported” means a documented, ordinary adapter path; route-specific runtime testing is still required. Official sources: [OpenNext Cloudflare feature index](https://opennext.js.org/cloudflare), [Cloudflare framework guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/), and [Next.js deployment guide](https://nextjs.org/docs/app/guides/deploying-to-platforms).

| Feature | Classification | Project rule / limitation |
|---|---|---|
| App Router, layouts, static assets, fonts, metadata | Supported | Standard adapter path; validate actual build output and asset routing. |
| Pages Router | Supported with version-sensitive coverage | Adapter supports Next server rendering; prefer the existing App Router for new work. Test legacy behavior in Worker preview. |
| Route Handlers, API endpoints, dynamic routes, redirects, headers, cookies | Supported, with per-API checks | Use Next.js Node runtime by default. Protect every endpoint server-side; redirects/headers must be checked through Workers preview. |
| React Server Components and Client Components | Supported | Server imports must be Workers-compatible; keep secrets and bindings out of client bundles. Streaming performance depends on adapter/runtime path and must be previewed. |
| Server-Side Rendering and Static Site Generation | Supported | Build-time code and request-time code have different environments. Never require runtime-only secrets during prerender. |
| Server Actions | Conditional | Next.js feature; verify adapter's deployed POST/action behavior, origin/CSRF configuration, body limits, and authentication in preview. |
| Incremental Static Regeneration and revalidation | Conditional | Requires a configured compatible cache/incremental-cache strategy and correct adapter support. No `NEXT_INC_CACHE_R2_BUCKET` cache binding is configured, so do not assume shared/persistent ISR caching. Test `revalidatePath`/`revalidateTag` on Worker preview before relying on them. |
| Streaming | Conditional | Adapter/platform handling and downstream buffering affect it. Verify actual response streaming in preview; a buffered response may remain functionally correct but loses progressive delivery. |
| Middleware / Next.js 16 Proxy | Experimental / version-sensitive | OpenNext lists Node Middleware as experimental starting at 1.20.3; Cloudflare's guide has separately described Middleware limitations. Installed 1.20.18 does not remove this uncertainty. The current root `src/middleware.ts` uses Edge Middleware for redirects. Do not add Node imports or move auth/data work into it. Do not migrate to `proxy.ts` without checking exact Next 16 and adapter support and previewing. |
| Next.js Node runtime | Supported and required | OpenNext Cloudflare targets the Next Node runtime backed by Workers' partial Node.js compatibility. This is not a full Node server. |
| Next.js Edge runtime (`runtime = "edge"`) | Unsupported for OpenNext Cloudflare | Do not introduce `export const runtime = "edge"`. Existing `src/app/crm/icon.tsx` is a legacy documented exception using `next/og`; it must be re-evaluated if changed. |
| `next/image` optimization | Conditional | Default Next image optimizer needs a compatible image service/loader. No Cloudflare Images binding is configured. Prefer existing/static asset paths or configure and verify Cloudflare Images integration explicitly. |
| Partial Prerendering / Cache Components / `use cache` | Experimental / version-sensitive | Next 16 uses `cacheComponents` for the newer PPR/Cache Components model. Adapter cache handlers and streaming must be verified for this exact version; do not enable globally based only on Next documentation. |
| `next/after` | Conditional | The Next API may execute after rendering, but Workers lifecycle limits and adapter support govern completion. Use only for short, non-critical work and verify; durable jobs belong in a queue/workflow or existing scheduled worker architecture. |
| Request APIs (`cookies`, `headers`, `draftMode`, URL) / dynamic rendering | Supported with request-context rules | Read in supported server contexts. Request-dependent code cannot be assumed prerenderable or safely shared-cached. |
| Webhooks | Supported with application requirements | Validate signatures against raw request bytes, enforce replay/idempotency controls, and use a durable queue for work exceeding the request lifecycle. |
| Scheduled operations / cron | Conditional; not an in-request Next feature | Current CRM scheduled operations are invoked by GitHub Actions workflow `.github/workflows/crm-workers.yml` against authenticated endpoints. Cloudflare Cron Triggers are not configured. Do not claim they are active. |

### Safe alternatives

If adapter/runtime support is absent, use a documented Node-runtime Route Handler or Server Action if it fits request limits; use Web APIs or a Workers-supported package; use a configured Cloudflare binding for durable/object/background work where justified; or retain the existing external provider. State what is unverified. Do not weaken permissions or claim support from compilation alone.

## 4. Runtime and Node.js API rules

The three terms are distinct: **Next.js Node runtime** is the Next server API target; **Next.js Edge Runtime** is a separate Next.js execution environment; **Cloudflare Workers** is the actual deployment runtime. OpenNext's Cloudflare adapter expects the Next Node runtime. `nodejs_compat` exposes a useful but partial Node API surface. Cloudflare documents APIs as native, partial, or importable stubs that throw on use; import resolution is not proof of functionality.

Current compatibility date is after Cloudflare's 2026-08-04 date when Node compatibility became default. The repository keeps the explicit `nodejs_compat` flag; leave compatibility date/flags under review rather than removing an apparently redundant flag without checking Wrangler and deployment compatibility behavior.

| API family | Current Workers guidance | Project practice |
|---|---|---|
| `node:crypto`, Buffer, streams, URL, HTTP(S), path | Core supported APIs, with API-specific caveats | Usable when the exact method and package path work in workerd; Web Crypto and Web Streams are preferred for portable code. |
| `node:fs` | API available, but Worker filesystem is not durable host disk | Read-only bundled assets may work under supported mechanisms. No local-file persistence, arbitrary host paths, or assumptions about a writable persistent filesystem. |
| `node:os`, `process` | Partial/runtime-specific behavior; `process.env` depends on compatibility date | Use explicit runtime configuration and bindings. Never assume a developer machine environment or a fixed OS/process. |
| `node:net`, `node:tls` | Runtime networking is constrained; outbound TCP sockets have a specific Workers API and destination requirements | The Neon serverless driver is the configured database route. A conventional long-lived pool or arbitrary TCP client is not interchangeable. Assess Hyperdrive or supported serverless driver before adding a new DB integration. |
| `child_process`, `worker_threads`, `cluster`, long-running daemons | Not a general server process model; some imports are nonfunctional stubs or require dated flags | Do not spawn processes, keep daemons alive, or assume worker threads. Move durable/long work to a supported background service. |
| Native addons/binaries | Generally incompatible unless specifically supported by workerd/adapter | Do not add native runtime dependencies without a verified Worker deployment path. Browser Run is used for deployed PDF rendering. |

Use `fetch`, Request/Response/Headers, Web Crypto, streams, URL, FormData, Blob, ArrayBuffer, and other Web APIs where suitable. A compatibility shim can make a module load while leaving a method unimplemented. Check Cloudflare's [Node compatibility reference](https://developers.cloudflare.com/workers/runtime-apis/nodejs/) for the precise method and date, and [TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/) for outbound DB connectivity. Do not treat `node:` imports as categorically forbidden or categorically safe.

Workers have request, CPU, memory, subrequest, bundle, storage, and service-specific limits that vary by plan and change over time. Do not copy quota figures into long-lived guidance without a dated official citation. Assess the current [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and the particular service limits for each feature. Build success is not runtime proof.

## 5. Bindings and Cloudflare services

Before using a Cloudflare service, inspect `wrangler.jsonc`, generated `CloudflareEnv` declarations (currently `src/cloudflare-env.d.ts`), account configuration, and the installed adapter's binding access guidance. Confirm exact binding name/type, environment scope, deployment secrets, local-preview setup, and package integration. Update this document when configuration actually changes. Bindings are server-only; never pass secrets, DB credentials, or privileged binding objects to client components.

OpenNext context access is adapter/version-specific. For the installed adapter, use its documented `getCloudflareContext()` from `@opennextjs/cloudflare` in supported server contexts; use `env` only after the exact binding is declared/configured. Do not assume `process.env` is equivalent to Worker bindings, particularly for secrets or local preview. Inspect the [OpenNext bindings guide](https://opennext.js.org/cloudflare/bindings) and run Wrangler type generation after changing bindings.

| Service | Current project state | Use / constraints |
|---|---|---|
| Workers | Configured deployment target | Server-side application execution; request-scoped lifecycle, not permanent process. |
| Browser Run | `BROWSER` binding configured; account/deployed use unverified | Remote Chromium for PDF rendering. Keep sessions bounded and close them. Account entitlement and production operation must be verified. |
| Workers Static Assets | `.open-next/assets` bound as `ASSETS` | OpenNext static output. Do not repoint without coordinating adapter output. |
| D1 | Not configured | Cloudflare SQLite relational DB. A future option requiring database creation, binding, migrations, driver/ORM compatibility and data-model review. Not a replacement for current PostgreSQL by default. |
| R2 | Not configured | Durable object/blob storage for uploads and assets. Requires bucket and binding. Consider private access, signed URLs, content validation, and lifecycle. Does not provide relational queries. |
| Workers KV | Not configured | Globally distributed key/value with eventual consistency; good for cache/config where stale reads are acceptable. Not for locks, balances, authorization truth, or transactional state. Requires namespace/binding. |
| Durable Objects | Not configured | Single-object coordination/state, WebSockets, and real-time coordination. Requires class binding, migration/tag configuration, and lifecycle design. |
| Hyperdrive | Not configured | Managed connection pooling/optimization to supported external PostgreSQL/MySQL; it is not a database. Current Neon driver path is documented separately; evaluate Hyperdrive with Prisma before switching. |
| Queues | Not configured | Asynchronous at-least-once processing; design idempotent consumers, retries, dead-letter behavior, and queue bindings. |
| Workflows | Not configured | Durable multi-step background processes with retries/waits. Requires account/configuration and a Worker entry point; not equivalent to an ordinary request callback. |
| Workers AI / Vectorize | Not configured | Optional inference and vector retrieval services; require bindings, model/index setup, privacy/security review, cost/plan review, and runtime validation. |
| Cloudflare Images | Not configured | Optional managed image transformations/delivery. Configure its binding/API integration before relying on Next image optimization. |
| Turnstile | Not configured | Optional bot verification. Server must verify tokens and still apply application authorization/rate limits. Site/secret configuration required. |
| Cache / CDN | Cloudflare network and static asset path; no OpenNext persistent cache binding | Edge delivery does not imply Next Data Cache/ISR persistence. Use explicit cache policy and test invalidation. |
| DNS / WAF | Account-level configuration not inspected | Infrastructure controls, not application authorization. Requires zone/account setup. |
| Cron Triggers | Not configured | Could invoke bounded scheduled Worker work after deliberate configuration. Current CRM uses GitHub Actions; avoid activating duplicate schedules. |
| Email | No Cloudflare email binding/config documented | Email uses existing integrations/configuration. Do not imply Cloudflare email delivery is active. |
| Observability | Wrangler `observability.enabled` is true | Does not guarantee all desired logs/traces or retention. Avoid secrets/PII and verify account-side settings. |

Cloudflare plan eligibility, quotas, and billing are account-dependent. Check current official product/pricing documentation at integration time; the table does not imply entitlement or activation.

## 6. Database and Prisma architecture

The primary shared relational database remains **PostgreSQL on Neon**, not D1. The schema datasource is PostgreSQL with no URL embedded in `schema.prisma`. Prisma 7 uses generator provider `prisma-client` with output `generated/prisma`; `prisma7.config.ts` reads direct `DATABASE_URL` for CLI schema/migration work. Runtime client `src/lib/prisma.ts` creates `PrismaNeon` from `@prisma/adapter-neon`, preferring `DATABASE_URL_POOLED` and falling back to `DATABASE_URL`.

This is the actual current pattern. A read-only pooled `SELECT 1` and `npm run build` were recorded on 2026-11-25. That did not validate a deployed Worker or production secret. `DATABASE_URL_POOLED` Worker secret is not confirmed. Do not expose either URL, print secret values, or commit them. Production/preview environments must configure their own secrets and verify a connection from the Worker runtime.

Prisma Client is module-scoped in the current implementation; the Neon serverless driver and adapter must remain compatible with request-isolated Worker execution. Do not introduce a conventional process-long-lived TCP pool without validating it in workerd. Hyperdrive may be evaluated as a transport/pooling layer but is neither configured nor a database. D1 is SQLite and would require a separate, explicitly approved data migration and schema/driver review. Preserve PostgreSQL as primary absent such approval.

Use npm scripts and Prisma 7 configuration for client generation and CLI tasks. Migrations are an explicit database operation, not a documentation or demo step; review environment targeting and backups before applying. Do not run migrations in this documentation work. Keep build-time generation distinct from remote schema operations. Development demo JSON under `.data/` is local-only and must not hold production records.

## 7. Storage, integrations, and background work

Current private WACRM media/object bytes are represented in PostgreSQL (`wacrm_storage_objects`) through the account-scoped Prisma-backed route and expiring signed links; this is not an R2 binding. Do not move it to R2 silently. R2 is a possible future object-storage choice after access-control, migration, retention, and binding design. Browser filesystem paths are not persistent storage.

PDF routes use Cloudflare Browser Run via `BROWSER` when `PDF_BROWSER_PROVIDER=cloudflare`; local Chromium paths are for local/conventional server execution. Do not assume `puppeteer`/Chromium native binaries can run inside the Worker.

CRM scheduled jobs are currently external HTTP calls from `.github/workflows/crm-workers.yml`, protected by `AUTOMATION_CRON_SECRET`; the workflow is inert until GitHub repository variables/secrets and deployed endpoints are configured. Cloudflare Queues, Workflows, and Cron Triggers are future options, not current infrastructure. Request handlers should validate inputs, authenticate/authorize, enforce idempotency, and offload work that exceeds Worker execution limits.

Supabase packages and SQL migrations remain for managed/legacy CRM integration and migration artifacts; they do not mean the app's primary auth/data path uses Supabase. See `docs/CRM_WORKER_DEPLOYMENT.md` and the status/handoff for current external prerequisites.

## 8. Caching and rendering

The current Wrangler file has no R2 incremental-cache bucket or custom cache binding. Do not promise persistent ISR, cross-isolate Next data cache, tag invalidation, or Cache Components behavior from default settings. Public static asset caching and Next data caching are separate concerns. CRM routes set private/no-store headers in `next.config.mjs`. Keep authenticated and tenant-specific responses private; cache only with explicit account-safe keys and verified invalidation.

Before adding `revalidatePath`, `revalidateTag`, `use cache`, `cacheLife`, PPR, or Cache Components, inspect the installed Next.js and OpenNext docs and configure a compatible cache handler/binding if required. Verify freshness/invalidation in Worker preview. `next/after` is not durable job storage.

## 9. Security requirements

Cloudflare infrastructure does not replace application security. Preserve Better Auth sessions, secure cookie settings, server-side role checks, account-scoped queries, and existing permission boundaries. Middleware/Proxy redirects are not authorization; each API and data operation must authenticate and authorize independently. Validate and normalize inputs, rate-limit exposed operations, validate webhook signatures over the correct raw payload, use idempotency/replay protection, and avoid leaking tokens or personal data in logs/errors.

Store deployment secrets using Worker secret configuration or the hosting provider's secret store, never Wrangler plain-text `vars`, client code, docs, or source control. Validate uploads by size, MIME/content and ownership; use private access and short-lived signed links as appropriate. Turnstile, if added, supplements rather than replaces authorization and server validation. Do not weaken access control to accommodate unsupported APIs.

## 10. Local development, build, deployment

- Use **npm** and `package-lock.json`; Node.js `>=20` is declared for tooling. Match current Next/Wrangler/adapter versions from `package-lock.json`.
- `npm run dev` is local Next development and runs Prisma generation first; it is not a Worker preview.
- `npm run build` runs the Next production build and Prisma generation.
- `npm run preview` runs `opennextjs-cloudflare build && opennextjs-cloudflare preview` and is the local Workers-runtime check.
- `npm run deploy` runs `opennextjs-cloudflare build && opennextjs-cloudflare deploy`; deployment requires authorization, configured secrets/bindings, and explicit release intent.
- `npm run cf-typegen` generates Worker binding types; after configuration changes, review the generated binding surface and align `src/cloudflare-env.d.ts`.

OpenNext has documented incomplete Windows support. This repository has previously hit `EPERM` while creating a required symlink in `node_modules`. Windows Developer Mode may permit symlink creation; it is a local build consideration, not a production requirement. WSL2 is recommended for adapter build troubleshooting; keep a WSL checkout inside the Linux filesystem (not `/mnt/...`) and install dependencies independently in Windows and WSL. Do not use Bun commands. The 2026-11-25 audit could not complete OpenNext bundling on this Windows host, so a Linux/WSL adapter build and Worker preview remain outstanding.

## 11. Current application compatibility findings

The repository contains several `runtime = "nodejs"` route declarations, aligned with the adapter model. `src/app/crm/icon.tsx` contains an explicit Edge runtime declaration and is the known exception from the 2026-11-25 audit; it is outside the new-feature rule and its continued compatibility is not established by the general OpenNext route contract. The active root redirect file is `src/middleware.ts`; middleware support remains experimental/version-sensitive. File-backed demo storage is guarded to non-production mode. PDF code has a Cloudflare Browser Run path, but deployed runtime behavior is not verified.

These are documentation findings, not application fixes. Treat any subsequent change to those areas as requiring a fresh compatibility review and Worker preview.

## 12. Official references

- [OpenNext Cloudflare feature and runtime guide](https://opennext.js.org/cloudflare)
- [OpenNext Cloudflare getting started and configuration](https://opennext.js.org/cloudflare/get-started)
- [OpenNext Cloudflare bindings](https://opennext.js.org/cloudflare/bindings)
- [OpenNext Cloudflare caching](https://opennext.js.org/cloudflare/caching)
- [OpenNext Cloudflare image optimization](https://opennext.js.org/cloudflare/howtos/image)
- [Cloudflare Next.js/OpenNext guide](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)
- [Workers Node.js compatibility](https://developers.cloudflare.com/workers/runtime-apis/nodejs/)
- [Workers compatibility dates and flags](https://developers.cloudflare.com/workers/configuration/compatibility-dates/)
- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Workers bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/)
- [Workers TCP sockets](https://developers.cloudflare.com/workers/runtime-apis/tcp-sockets/)
- [Hyperdrive Prisma/PostgreSQL guide](https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/postgres-drivers-and-libraries/prisma-orm/)
- [Browser Run Puppeteer](https://developers.cloudflare.com/browser-run/puppeteer/)
- [Next.js version 16 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-16)
- [Next.js deployment platform guide](https://nextjs.org/docs/app/guides/deploying-to-platforms)
- [Prisma Cloudflare deployment guide](https://www.prisma.io/docs/orm/prisma-client/deployment/edge/deploy-to-cloudflare)

When a general Next.js capability conflicts with the installed adapter docs, follow the more specific OpenNext/Cloudflare guidance and verify against the lockfile version. Record unresolved discrepancies here rather than promising compatibility.
