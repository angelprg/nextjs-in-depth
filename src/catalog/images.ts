import "server-only";
import type { ProductId } from "@/shared/brand";
import { request } from "@/shared/shop-api/request";
import { dataOf } from "@/shared/shop-api/result";

export interface ProductPicture {
  id: string;
  url: string;
}

export async function listImages(productId: ProductId): Promise<ProductPicture[]> {
  return dataOf(
    await request("GET /products/{product_id}/images", { path: { product_id: productId } }),
  );
}
