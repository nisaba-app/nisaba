import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "gutenberg.pglaf.org",
        pathname: "/cache/epub/**",
      },
      {
        // Wikipedia thumbnails resolved by the parser with --wiki-images.
        protocol: "https",
        hostname: "thumb.wikimedia.org",
        pathname: "/wikipedia/commons/**",
      },
    ],
  },
};

export default nextConfig;
