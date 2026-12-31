import { defineConfig } from "vitest/config";

export default defineConfig({
  // Makes `@/shared/...` work in tests as well, with the paths from tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: {
    include: ["*.test.ts", "src/**/*.test.{ts,tsx}"],
    // Tests must not depend on the settings of whoever runs them.
    env: {
      SHOP_API_URL: "http://shop.test",
      SESSION_SECRET: Buffer.alloc(32).toString("base64"),
      REDIS_URL: "redis://redis.test",
      STOREFRONT_SECRET: "x".repeat(32),
    },
  },
});
