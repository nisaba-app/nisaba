import path from "node:path";
import type { NextConfig } from "next";

// Per-entity result pages, retired when results moved to `/search`.
export const RETIRED_RESULT_ROUTES = ["/books", "/agents", "/users"] as const;

const SEARCH_ROUTE = "/search";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@ft/shared"],
  outputFileTracingRoot: path.join(__dirname, ".."),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "gutenberg.pglaf.org",
        pathname: "/cache/epub/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/logo.png",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate",
          },
        ],
      },
    ];
  },
  async redirects() {
    return RETIRED_RESULT_ROUTES.map((source) => ({
      source,
      destination: SEARCH_ROUTE,
      permanent: true,
    }));
  },
};

export default nextConfig;
