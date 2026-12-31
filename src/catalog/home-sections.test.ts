import { afterEach, expect, it, vi } from "vitest";
import { NewInCategory } from "./home-sections";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("sends both requests without waiting for an answer", async () => {
  vi.stubEnv("SHOP_API_URL", "http://shop.test");
  // This shop API never answers, so whoever waits for it never gets to the next request.
  const fetchMock = vi.fn(() => new Promise<never>(() => undefined));
  vi.stubGlobal("fetch", fetchMock);

  void NewInCategory({ slug: "knitwear" });
  await vi.waitFor(() => {
    expect(fetchMock).toHaveBeenCalledTimes(2);
  }, 200);
});
