import type { NextConfig } from "next";

// The eClass is its own app (IMS-product/ECLASS). The site links to /eclass, and the older
// /panhellenicexams still works, so when the eClass gets its address only ECLASS_URL has to change.
// Locally the two apps keep apart: `npm run dev` opens the eClass on port 3000 and this site on 3100
// (see the "dev" scripts), so the link works with nothing to set.
const eclassUrl = process.env.ECLASS_URL ?? "http://localhost:3000/login";

const nextConfig: NextConfig = {
  async redirects() {
    // Temporary, so browsers don't remember an address that will still change.
    return [
      { source: "/eclass", destination: eclassUrl, permanent: false },
      { source: "/panhellenicexams", destination: eclassUrl, permanent: false },
    ];
  },
  // News images come from the school's WordPress (lib/news.ts accepts no other host).
  images: {
    remotePatterns: [{ protocol: "https", hostname: "ims.edu.gr", pathname: "/wp-content/uploads/**" }],
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    globalNotFound: true,
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
