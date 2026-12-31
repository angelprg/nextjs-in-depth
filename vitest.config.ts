import { defineConfig } from "vitest/config";

export default defineConfig({
  // Makes `@/shared/...` work in tests as well, with the paths from tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
