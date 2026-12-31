import "server-only";
import { cacheLife } from "next/cache";
import type { ProductId, VariantId } from "@/shared/brand";
import { type Cents, cents } from "@/shared/money";
import type { ProductRead } from "@/shared/shop-api/generated";
import { request } from "@/shared/shop-api/request";
import { dataOf } from "@/shared/shop-api/result";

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
  variants: Variant[];
}

/** The newest products. */
export async function listProducts(): Promise<Product[]> {
  // The answer is kept and used again for all visitors.
  "use cache";
  cacheLife("minutes");

  const page = dataOf(await request("GET /products", { query: { limit: 24 } }));
  return page.items.map(toProduct);
}

/** From the words of the shop API to ours. This is the only place that knows both. */
function toProduct({ id, slug, name, description, variants }: ProductRead): Product {
  return {
    id: id as ProductId,
    slug,
    name,
    description,
    variants: variants.map((variant) => ({
      id: variant.id as VariantId,
      name: variant.name,
      price: cents(variant.price_minor),
    })),
  };
}
