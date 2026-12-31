import "server-only";
import { request } from "@/shared/shop-api/request";
import { dataOf } from "@/shared/shop-api/result";
import { priceRange } from "./price-range";
import { toProduct } from "./products";

/** What the browser needs to show a result. A product has much more. */
export interface SearchHit {
  slug: string;
  name: string;
  price: string;
}

export async function searchProducts(words: string): Promise<SearchHit[]> {
  const q = words.trim().slice(0, 100);
  // The shop API needs at least two characters.
  if (q.length < 2) return [];

  const { items } = dataOf(await request("GET /products/search", { query: { q, limit: 20 } }));
  return items.map(toProduct).map(({ slug, name, variants }) => ({
    slug,
    name,
    price: priceRange(variants.map((variant) => variant.price)),
  }));
}
