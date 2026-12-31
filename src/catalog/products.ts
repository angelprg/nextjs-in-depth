import "server-only";
import { cache } from "react";
import type { ProductId, VariantId } from "@/shared/brand";
import { type Cents, cents } from "@/shared/money";
import type { ProductRead } from "@/shared/shop-api/generated";
import { request } from "@/shared/shop-api/request";
import { dataOf } from "@/shared/shop-api/result";
import type { Filters } from "./filters";

export interface Variant {
  id: VariantId;
  name: string;
  price: Cents;
}

export interface Product {
  id: ProductId;
  slug: string;
  name: string;
  description: string;
  category: { slug: string; name: string } | null;
  variants: Variant[];
}

/** A product in a list, with everything that its card shows. */
export interface ListedProduct extends Product {
  image: string | undefined;
}

export interface ProductPage {
  products: ListedProduct[];
  /** Where the next page starts, if there is one. */
  nextCursor: string | undefined;
}

export async function listProducts({
  category,
  sort,
  min,
  max,
  cursor,
  limit = 12,
}: Partial<Filters> & { limit?: number } = {}): Promise<ProductPage> {
  const result = await request("GET /products", {
    query: {
      category,
      sort,
      min_price: min && min * 100,
      max_price: max && max * 100,
      cursor,
      limit,
    },
  });
  // The cursor is from another sort order, or somebody has changed it. Start again.
  if (!result.ok && result.problem.kind === "invalid" && cursor) {
    return listProducts({ category, sort, min, max, limit });
  }

  const page = dataOf(result);
  return {
    products: page.items.map((item) => ({
      ...toProduct(item),
      image: item.image_url ?? undefined,
    })),
    nextCursor: page.next_cursor ?? undefined,
  };
}

/** Returns undefined if there is no such product. */
export const findProduct = cache(async (slug: string): Promise<Product | undefined> => {
  const result = await request("GET /products/by-slug/{slug}", { path: { slug } });
  // "invalid" is a text that cannot be a slug at all, such as "Wool Cardigan".
  if (!result.ok && ["not-found", "invalid"].includes(result.problem.kind)) return undefined;
  return toProduct(dataOf(result));
});

/** From the words of the shop API to ours. This is the only place that knows both. */
export function toProduct({
  id,
  slug,
  name,
  description,
  category,
  variants,
}: ProductRead): Product {
  return {
    id: id as ProductId,
    slug,
    name,
    description,
    category: category && { slug: category.slug, name: category.name },
    variants: variants.map((variant) => ({
      id: variant.id as VariantId,
      name: variant.name,
      price: cents(variant.price_minor),
    })),
  };
}
