import { expect, it, vi } from "vitest";

import { readSettings } from "./settings";

// Only Next.js knows this import. For a test, an empty module is enough.
vi.mock("server-only", () => ({}));

it("reads the address of the shop API", () => {
  const settings = readSettings({ SHOP_API_URL: "http://localhost:8000" });

  expect(settings.shopApiUrl).toBe("http://localhost:8000");
});

it.each([undefined, "", "localhost:8000", "ftp://localhost"])("rejects %j", (value) => {
  expect(() => readSettings({ SHOP_API_URL: value })).toThrow("SHOP_API_URL");
});
