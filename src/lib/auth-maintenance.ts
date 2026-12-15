/**
 * Authentication maintenance switch.
 *
 * Default: disabled (fail-closed). Set NEXT_PUBLIC_AUTH_ENABLED=true in
 * wrangler.jsonc vars (Cloudflare production) or .env.local (local dev) to
 * enable authentication. Missing or any other value keeps auth disabled.
 *
 * NEXT_PUBLIC_ prefix ensures the value is baked into the Next.js build and
 * is available in both server and client contexts, matching the same pattern
 * used by NEXT_PUBLIC_DEMO_AUTH_ENABLED.
 */
export const isAuthEnabled = process.env.NEXT_PUBLIC_AUTH_ENABLED === "true";
