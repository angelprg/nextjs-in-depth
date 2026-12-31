import "server-only";
import { request } from "@/shared/shop-api/request";
import { dataOf } from "@/shared/shop-api/result";

export interface Category {
  slug: string;
  name: string;
}

export async function listCategories(): Promise<Category[]> {
  const categories = dataOf(await request("GET /categories"));
  return categories.map(({ slug, name }) => ({ slug, name }));
}
