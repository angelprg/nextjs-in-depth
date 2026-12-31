import type { NextConfig } from "next";

const imageStorage = new URL(process.env.IMAGE_STORAGE_URL ?? "http://127.0.0.1:9000/images");

const nextConfig: NextConfig = {
  images: {
    // Next.js loads and shrinks pictures for whoever asks. Without a strict list, anybody could
    // use our server to load anything.
    remotePatterns: [new URL(`${imageStorage.href}/products/**`)],
    // Next.js refuses private addresses. The storage on a laptop has one, a real one has not.
    dangerouslyAllowLocalIP: imageStorage.hostname === "127.0.0.1",
  },

  // The current caching model: nothing is cached unless the code asks for it. New projects
  // start with both options, and step 13 explains the first one.
  cacheComponents: true,
  partialPrefetching: true,

  // Links to pages that do not exist become type errors.
  typedRoutes: true,

  // Tailwind reads the class names in the code and writes the CSS for them.
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },

  // `next dev` writes an AGENTS.md if a coding agent starts it. We want to know every file here.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
