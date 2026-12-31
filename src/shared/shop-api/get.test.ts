import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { get } from "./get";

vi.mock("server-only", () => ({}));

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("SHOP_API_URL", "http://shop.test");
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

it("asks the shop API and returns its answer", async () => {
  fetchMock.mockResolvedValue(Response.json([{ id: "1", name: "Shirts", slug: "shirts" }]));

  const categories = await get("/categories");

  expect(fetchMock).toHaveBeenCalledWith(new URL("http://shop.test/categories"));
  // `slug` is only accepted because the type follows from "/categories".
  expect(categories.map((category) => category.slug)).toEqual(["shirts"]);
});

it("fails when the shop API reports an error", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 503 }));

  await expect(get("/products")).rejects.toThrow("GET /products answered with 503");
});
