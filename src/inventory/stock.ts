import "server-only";
import type { VariantId } from "@/shared/brand";
import { request } from "@/shared/shop-api/request";
import { dataOf } from "@/shared/shop-api/result";

/** How many pieces can be ordered right now. The shop API answers for up to 100 variants. */
export async function readStock(variantIds: VariantId[]): Promise<Map<VariantId, number>> {
  const stock = dataOf(await request("GET /stock", { query: { variant_id: variantIds } }));
  return new Map(stock.map((entry) => [entry.variant_id as VariantId, entry.available]));
}
