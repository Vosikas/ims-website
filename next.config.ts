import type { NextConfig } from "next";

// The Panhellenic exams platform is the eClass, its own app (IMS-product/ECLASS). The site always
// links to /panhellenicexams, so when the eClass gets its address only ECLASS_URL has to change.
const eclassUrl = process.env.ECLASS_URL ?? "http://localhost:3000/login";

const nextConfig: NextConfig = {
  async redirects() {
    // Temporary, so browsers don't remember an address that will still change.
    return [{ source: "/panhellenicexams", destination: eclassUrl, permanent: false }];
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
