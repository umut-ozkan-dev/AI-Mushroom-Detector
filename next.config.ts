import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // All identification data lives in client-side IndexedDB.
  cacheComponents: false,
  partialPrefetching: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
