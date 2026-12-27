import type { NextConfig } from "next";
import { CLOUDINARY_REMOTE_IMAGE_PATTERN } from "./src/lib/cloudinaryImageLoader";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      {
        source: "/staff",
        destination: "/admin/login",
        permanent: false,
      },
    ];
  },
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [
      CLOUDINARY_REMOTE_IMAGE_PATTERN,
    ],
    formats: ["image/avif", "image/webp"],
    qualities: [90],
  },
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
