const nextConfig = {
  typedRoutes: false,
  turbopack: {},
  async redirects() {
    return [
      { source: "/case-studies", destination: "/work", permanent: true },
      { source: "/case-studies/:slug", destination: "/work/:slug", permanent: true },
    ];
  },
  // Puppeteer's BiDi modules are loaded through webpack-ignored dynamic
  // imports. Include them in the server trace so OpenNext's esbuild bundle can
  // resolve the imports even though the Cloudflare path uses Browser Run.
  outputFileTracingIncludes: {
    '/*': ['./node_modules/puppeteer-core/lib/esm/puppeteer/bidi/**/*.js'],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/crm/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ];
  },
};
export default nextConfig;
