import path from "node:path";
import { defineConfig } from "vitest/config";

const projectRoot = process.cwd();

export default defineConfig({
  resolve: {
    alias: [
      {
        find: "server-only",
        replacement: path.resolve(projectRoot, "src/wacrm/src/test/server-only.ts"),
      },
      {
        find: "@wacrm",
        replacement: path.resolve(projectRoot, "src/wacrm/src"),
      },
      {
        find: "@",
        replacement: path.resolve(projectRoot, "src"),
      },
    ],
  },
  test: {
    environment: "node",
    include: [
      "src/app/[(]dashboards[)]/crm/**/*.test.{ts,tsx}",
      "src/wacrm/src/**/*.test.{ts,tsx}",
      // Host middleware and its Edge-token dependencies live at the src root.
      "src/middleware.test.ts",
      "src/lib/**/*.test.{ts,tsx}",
    ],
    setupFiles: ["src/wacrm/src/test/setup.ts"],
    maxWorkers: 4,
    testTimeout: 10_000,
  },
});
