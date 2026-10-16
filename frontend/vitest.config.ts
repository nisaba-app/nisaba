import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
      "@ft/shared": path.resolve(import.meta.dirname, "../packages/shared/src"),
    },
  },
  test: {
    // Node environment: the URL contract is pure logic and needs no DOM.
    environment: "node",
    include: [
      "src/**/*.test.ts",
      "src/**/*.test.tsx",
      // Routing config lives at the frontend root, outside `src`.
      "next.config.test.ts",
    ],
  },
});
