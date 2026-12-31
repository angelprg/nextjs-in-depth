import { defineConfig, devices } from "@playwright/test";

// Not 3000, so that `pnpm dev` can keep running.
const address = "http://localhost:3100";
// The same application, but with a shop API and a Redis that are not there.
const addressWithoutApi = "http://localhost:3101";
// Here, each access token counts as too old, so every request has to replace it.
const addressWithOldTokens = "http://localhost:3102";

export default defineConfig({
  testDir: "e2e",
  // A test that only sometimes passes hides a mistake. So there is no second attempt.
  retries: 0,
  // `test.only` is useful while writing a test, and would skip all others in CI.
  forbidOnly: !!process.env.CI,
  use: {
    // Records each step of a failed test: `pnpm exec playwright show-trace <file>`.
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "shop",
      use: { ...devices["Desktop Chrome"], baseURL: address },
      testIgnore: "without-api.spec.ts",
    },
    {
      name: "without API",
      use: { ...devices["Desktop Chrome"], baseURL: addressWithoutApi },
      testMatch: "without-api.spec.ts",
    },
  ],
  // Tests what visitors get, and not the development server. The second one starts when
  // the first one answers, so it finds a finished build.
  webServer: [
    {
      command: "pnpm build && pnpm start --port 3100",
      url: address,
      // The tests are the server in front of ours, and tell us who the visitor is.
      env: { TRUSTED_PROXIES: "1" },
    },
    {
      command: "pnpm start --port 3101",
      url: addressWithoutApi,
      env: { SHOP_API_URL: "http://localhost:8999", REDIS_URL: "redis://localhost:8999" },
      // It reports each failed request, which is right, and would hide our results.
      stderr: "ignore",
    },
    {
      command: "pnpm start --port 3102",
      url: addressWithOldTokens,
      env: { SESSION_REFRESH_BEFORE_SECONDS: String(24 * 60 * 60) },
    },
  ],
});
