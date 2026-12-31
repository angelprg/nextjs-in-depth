import { prerender } from "react-dom/static";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ProductGrid } from "./product-grid";
import { listProducts } from "./products";

vi.mock("server-only", () => ({}));

/** A shop API with as many products as somebody asks for. It counts the requests. */
const fetchMock = vi.fn((address: URL) => {
  if (address.pathname.endsWith("/images")) return Promise.resolve(Response.json([]));
  const items = Array.from({ length: Number(address.searchParams.get("limit")) }, (_, index) => ({
    id: String(index),
    slug: `shirt-${String(index)}`,
    name: `Shirt ${String(index)}`,
    description: "",
    category: null,
    variants: [],
  }));
  return Promise.resolve(Response.json({ items, next_cursor: null }));
});

beforeEach(() => {
  vi.stubEnv("SHOP_API_URL", "http://shop.test");
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  fetchMock.mockClear();
});

it.fails("needs the same number of requests for any number of products", async () => {
  const requestsFor = async (limit: number) => {
    fetchMock.mockClear();
    const { products } = await listProducts({ limit });
    await prerender(<ProductGrid products={products} />);
    return fetchMock.mock.calls.length;
  };

  expect(await requestsFor(12)).toBe(await requestsFor(2));
});
