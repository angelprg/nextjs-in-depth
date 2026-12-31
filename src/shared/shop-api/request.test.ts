import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { request } from "./request";

vi.mock("server-only", () => ({}));

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("SHOP_API_URL", "http://shop.test");
  vi.stubGlobal("fetch", fetchMock);
  // A new one for each call, because the body of a response can only be read once.
  fetchMock.mockImplementation(() => Promise.resolve(Response.json({})));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const requestedAddress = () => (fetchMock.mock.lastCall?.[0] as URL).href;

it("returns the answer", async () => {
  fetchMock.mockResolvedValue(Response.json([{ id: "1", name: "Shirts", slug: "shirts" }]));

  const categories = await request("GET /categories");

  expect(categories.map((category) => category.slug)).toEqual(["shirts"]);
});

it("writes the query into the address, and leaves out what is missing", async () => {
  await request("GET /products", { query: { category: "shirts", limit: 5, cursor: undefined } });
  expect(requestedAddress()).toBe("http://shop.test/products?category=shirts&limit=5");

  await request("GET /stock", { query: { variant_id: ["1", "2"] } });
  expect(requestedAddress()).toBe("http://shop.test/stock?variant_id=1&variant_id=2");
});

it("escapes path parameters", async () => {
  await request("GET /products/{product_id}", { path: { product_id: "../users" } });
  expect(requestedAddress()).toBe("http://shop.test/products/..%2Fusers");
});

it("sends a body as JSON", async () => {
  const body = { email: "ana@example.com", password: "a long password" };
  await request("POST /users", { body });

  expect(fetchMock.mock.lastCall?.[1]).toEqual({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
});

it("fails when the shop API reports an error", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 503 }));
  await expect(request("GET /products")).rejects.toThrow("GET /products answered with 503");
});
