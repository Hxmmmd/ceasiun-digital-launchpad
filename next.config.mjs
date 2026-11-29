const nextConfig = {
  typedRoutes: false,
  turbopack: {},
  // Puppeteer's BiDi modules are loaded through webpack-ignored dynamic
  // imports. Include them in the server trace so OpenNext's esbuild bundle can
  // resolve the imports even though the Cloudflare path uses Browser Run.
  outputFileTracingIncludes: {
    '/*': ['./node_modules/puppeteer-core/lib/esm/puppeteer/bidi/**/*.js'],
  },
  async headers() {
    return [
      {
        source: "/crm/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ];
  },
};
export default nextConfig;
