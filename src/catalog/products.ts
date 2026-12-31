import "server-only";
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

/** The newest products, of one category or of all. */
export async function listProducts({
  category,
  limit = 24,
}: { category?: string; limit?: number } = {}): Promise<Product[]> {
  const page = dataOf(await request("GET /products", { query: { category, limit } }));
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
