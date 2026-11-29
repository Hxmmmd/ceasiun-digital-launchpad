# Codex Development Instructions

## Mandatory Cloudflare Workers / OpenNext contract

This is a Next.js application deployed to Cloudflare Workers through `@opennextjs/cloudflare`. A standard Next.js implementation is not automatically valid on Workers: verify the installed Next.js, OpenNext and Wrangler versions, the Workers compatibility date and flags, runtime APIs, packages, data providers, and configured bindings before implementation. Never assume “works in Next.js = works in Cloudflare Workers.”

Before a feature implementation, identify its Next.js APIs, inspect adapter support, check all Node.js API and dependency requirements against Workers, check database/storage/background-work needs, inspect Wrangler bindings and generated `CloudflareEnv` types, and choose a supported design. Verify with an OpenNext build and Workers preview when feasible; a `next dev` or `next build` success alone does not verify Workers runtime behavior. For incompatible dependencies, document the concrete incompatibility and use a verified compatible approach while preserving product behavior and access controls. For new npm dependencies, review runtime imports, native binaries, bundle impact, and workerd behavior. Use npm; do not add another package-manager lockfile.

The Next.js Edge Runtime is not this project's Workers runtime. Do not add `export const runtime = "edge"` to application routes. OpenNext expects the Next.js Node.js runtime backed by Cloudflare's partial Node.js compatibility. The existing `src/app/crm/icon.tsx` Edge route is a documented existing exception; do not copy that pattern. Proxy/Middleware support is adapter-version-sensitive and experimental for the installed OpenNext line; avoid introducing it without checking the canonical standard. Never assume filesystem persistence or a permanent server process in production.

Read `docs/architecture/CLOUDFLARE_WORKERS_OPENNEXT_STANDARD.md` before changing application architecture, runtime, deployment, data access, or bindings. That document is the authoritative, version-aware compatibility reference. Keep it current when compatibility decisions change.

## Ceasiun product context

For demo behavior and the current module audit, read `docs/DEMO_MODE_AND_INVENTORY.md`. Read `docs/PROJECT_STATUS.md` and `docs/SESSION_HANDOFF.md` first, then the relevant product, architecture, permissions, workflow and feature references. Preserve existing behavior, do not apply migrations during demo work, and update status/handoff after significant changes.

This repository is the durable source of truth for the Ceasiun product. Before changing product code, read the relevant references in `docs/`: `BUSINESS_CONTEXT.md`, `PRODUCT_VISION.md`, `SYSTEM_ARCHITECTURE.md`, `ROLES_AND_PERMISSIONS.md`, `PROJECT_STATUS.md`, and `SESSION_HANDOFF.md`, plus the feature/workflow references relevant to the task. Inspect the current implementation and preserve existing behavior. Follow `ARCHITECTURAL_DECISIONS.md`; do not build a module in isolation when it affects another workflow. After significant work, update status, decisions, and handoff. Never describe a UI-only slice as complete when its data, permissions, or integrations are missing.

The documentation index is `docs/FEATURE_CATALOG.md`; the business roadmap is `docs/DEVELOPMENT_ROADMAP.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
