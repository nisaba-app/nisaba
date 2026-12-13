import { describe, expect, it } from "vitest";
import nextConfig from "./next.config";

describe("retired result routes", () => {
  it("redirects /books, /agents and /users to /search permanently", async () => {
    const configured = nextConfig.redirects;
    if (typeof configured !== "function") {
      throw new Error(
        "expected next.config to define redirects() as a function",
      );
    }

    await expect(configured()).resolves.toEqual([
      { source: "/books", destination: "/search", permanent: true },
      { source: "/agents", destination: "/search", permanent: true },
      { source: "/users", destination: "/search", permanent: true },
    ]);
  });

  it("uses exact single-segment sources, so detail routes are never swallowed", async () => {
    const configured = nextConfig.redirects;
    if (typeof configured !== "function") {
      throw new Error(
        "expected next.config to define redirects() as a function",
      );
    }

    for (const entry of await configured()) {
      // No wildcard, path-to-regexp segment or `has` matcher: the source
      // matches that path and nothing below it, e.g. not `/books/42`.
      expect(entry.source).toMatch(/^\/[^/]+$/);
      expect(entry.has).toBeUndefined();
    }
  });
});
