import js from "@eslint/js";
import { createRequire } from "node:module";
import nextPlugin from "@next/eslint-plugin-next";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import reactHooksLegacy from "eslint-plugin-react-hooks";
import globals from "globals";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

// Use the React Hooks version shipped with eslint-config-next. The direct
// root dependency predates the rules referenced by current CRM suppressions.
const require = createRequire(import.meta.url);
const requireFromNext = createRequire(require.resolve("eslint-config-next"));
const reactHooks = requireFromNext("eslint-plugin-react-hooks");

export default tseslint.config(
  { ignores: ["dist", ".output", ".vinxi", ".next", "generated"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "@next/next": nextPlugin,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      // Keep the project's existing Hooks rule baseline while loading the
      // Next-bundled plugin above so current rule suppressions resolve.
      ...reactHooksLegacy.configs.recommended.rules,
      ...nextPlugin.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  eslintPluginPrettier,
  {
    rules: {
      "prettier/prettier": ["error", { endOfLine: "auto" }],
    },
  },
);
