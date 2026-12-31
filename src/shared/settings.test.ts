import { expect, it, vi } from "vitest";

import { readSettings } from "./settings";

// Only Next.js knows this import. For a test, an empty module is enough.
vi.mock("server-only", () => ({}));

const GOOD = {
  SHOP_API_URL: "http://localhost:8000",
  SESSION_SECRET: Buffer.alloc(32).toString("base64"),
  REDIS_URL: "redis://localhost:6379/4",
  STOREFRONT_SECRET: "x".repeat(32),
};

it("reads the address of the shop API", () => {
  expect(readSettings(GOOD).shopApiUrl).toBe("http://localhost:8000");
});

it("does not delay requests, unless asked to", () => {
  expect(readSettings(GOOD).shopApiDelayMs).toBe(0);
  expect(readSettings({ ...GOOD, SHOP_API_DELAY_MS: "300" }).shopApiDelayMs).toBe(300);
});

it.each([undefined, "", "localhost:8000", "ftp://localhost"])("rejects %j", (value) => {
  expect(() => readSettings({ ...GOOD, SHOP_API_URL: value })).toThrow("SHOP_API_URL");
});

it.each([undefined, "secret", Buffer.alloc(16).toString("base64")])(
  "does not accept %j as a secret",
  (value) => {
    expect(() => readSettings({ ...GOOD, SESSION_SECRET: value })).toThrow("SESSION_SECRET");
  },
);
