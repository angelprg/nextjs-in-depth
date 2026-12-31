import { defineConfig, devices } from "@playwright/test";

// Not 3000, so that `pnpm dev` can keep running.
const address = "http://localhost:3100";

export default defineConfig({
  testDir: "e2e",
  // A test that only sometimes passes hides a mistake. So there is no second attempt.
  retries: 0,
  // `test.only` is useful while writing a test, and would skip all others in CI.
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: address,
    // Records each step of a failed test: `pnpm exec playwright show-trace <file>`.
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Tests what visitors get, and not the development server.
  webServer: {
    command: "pnpm build && pnpm start --port 3100",
    url: address,
  },
});
