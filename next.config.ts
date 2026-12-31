import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
