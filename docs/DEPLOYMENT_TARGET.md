# Deployment Target

## Cloudflare Workers is the production runtime

This application is deployed to **Cloudflare Workers** through `@opennextjs/cloudflare`.

For every feature and dependency:

- Check the installed Next.js/OpenNext/Wrangler versions and `docs/architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md` first.
- Keep application routes on the supported Next.js Node.js runtime backed by Workers `nodejs_compat`; do not assume a normal Node server API works in Workers.
- Verify required Cloudflare bindings in `wrangler.jsonc` and generated `src/cloudflare-env.d.ts` types.
- Do not rely on local filesystem persistence, a permanent process, or unconfigured Cloudflare products.
- Verify production changes with an OpenNext build and Workers preview when feasible. `next dev` or `next build` alone does not prove Worker compatibility.

This target is a standing architecture requirement for all future implementation work.
