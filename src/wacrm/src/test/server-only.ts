// Next.js consumes the `server-only` marker during its production build.
// The server-side unit tests replace that compile-time marker with this
// inert module so Vitest does not need the optional npm package installed.
export {};
