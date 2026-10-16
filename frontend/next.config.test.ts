import { describe, expect, it } from "vitest";
import nextConfig, { RETIRED_RESULT_ROUTES } from "./next.config";

/**
 * Detail routes that must survive the retired-route redirects above. A
 * trailing slash, wildcard or path-to-regexp segment in a `source` would
 * swallow these and break every deep link in the app.
 */
const DETAIL_PATHS = ["/books/42", "/agents/42", "/users/42"] as const;

/**
 * Resolves the config's routing entries. The return type is inferred from
 * `NextConfig["redirects"]` — `next`'s top-level `Redirect` type is the
 * `NextResponse.redirect` descriptor, not the routing entry, so importing it
 * would not describe these objects.
 */
async function redirects() {
  const configured = nextConfig.redirects;
  if (typeof configured !== "function") {
    throw new Error("expected next.config to define redirects() as a function");
  }
  return configured();
}

describe("retired result routes", () => {
  it("redirects every retired route to /search permanently", async () => {
    const entries = await redirects();

    for (const source of RETIRED_RESULT_ROUTES) {
      expect(entries).toContainEqual(
        expect.objectContaining({
          source,
          destination: "/search",
          permanent: true,
        }),
      );
    }
  });

  it("covers /books, /agents and /users", () => {
    expect([...RETIRED_RESULT_ROUTES]).toEqual(["/books", "/agents", "/users"]);
  });

  it("declares no duplicate sources", async () => {
    const entries = await redirects();
    const sources = entries.map((entry) => entry.source);

    expect(new Set(sources).size).toBe(sources.length);
  });

  it("uses exact single-segment sources and never a detail route", async () => {
    const entries = await redirects();

    for (const entry of entries) {
      // A source with no wildcard, no path-to-regexp group, no `has` matcher
      // and exactly one path segment matches that path and nothing below it.
      // That is what keeps `/books/42` off the redirect.
      expect(entry.source).not.toMatch(/[*:()]/);
      expect(entry.source).toMatch(/^\/[^/]+$/);
      expect(entry.has).toBeUndefined();

      expect(DETAIL_PATHS).not.toContain(entry.source);
    }
  });

  it("redirects to a route the search page can handle", async () => {
    // `/search` on its own bounces home via `hasSearchIntent`; nothing else
    // needs to know these routes exist.
    for (const entry of await redirects()) {
      expect(entry.destination).toBe("/search");
    }
  });
});
