import { afterEach, expect, it, vi } from "vitest";
import { HomeSections } from "./home-sections";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

// `fails` expects a failure, so this test documents a known problem. As soon as somebody
// solves it, the test complains and `fails` has to go.
it.fails("sends all requests without waiting for an answer", async () => {
  vi.stubEnv("SHOP_API_URL", "http://shop.test");
  // This shop API never answers, so whoever waits for it never gets to the next request.
  const fetchMock = vi.fn(() => new Promise<never>(() => undefined));
  vi.stubGlobal("fetch", fetchMock);

  void HomeSections();
  await vi.waitFor(() => {
    expect(fetchMock).toHaveBeenCalledTimes(3);
  }, 200);
});
