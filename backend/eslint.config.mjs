import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

// Deliberately NOT enabled:
//   no-explicit-any - drizzle-zod inference produces legitimate `any`, and
//                     flagging it here would bury the rules that matter.
//   consistent-type-imports / naming-convention - tsconfig already governs
//                     module syntax via verbatimModuleSyntax.
export default defineConfig(
  {
    files: ["**/*.ts"],
    plugins: {
      "@typescript-eslint": tseslint.plugin,
    },
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/await-thenable": "error",
      "@typescript-eslint/no-unnecessary-type-assertion": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["tests/**/*.ts", "src/**/*.test.ts"],
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
);
