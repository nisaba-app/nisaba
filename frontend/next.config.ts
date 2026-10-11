import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // @ft/shared ships TypeScript source (no build step). Next has to compile it
  // as part of the app instead of treating it as an external node_modules
  // package, otherwise the shared code is left untranspiled at runtime.
  transpilePackages: ["@ft/shared"],
  // This repo is an npm workspace, so the app lives in a subdirectory of the
  // project root.
  outputFileTracingRoot: path.join(__dirname, ".."),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "gutenberg.pglaf.org",
        pathname: "/cache/epub/**",
      },
      {
        protocol: "https",
        hostname: "thumb.wikimedia.org",
        pathname: "/wikipedia/commons/**",
      },
    ],
  },
};

export default nextConfig;
