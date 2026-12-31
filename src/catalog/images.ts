import "server-only";
import type { ProductId } from "@/shared/brand";
import { request } from "@/shared/shop-api/request";
import { dataOf } from "@/shared/shop-api/result";

export async function listImages(productId: ProductId): Promise<{ id: string; url: string }[]> {
  return dataOf(
    await request("GET /products/{product_id}/images", { path: { product_id: productId } }),
  );
}
