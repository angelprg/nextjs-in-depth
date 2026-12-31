import "server-only";
import { cache } from "react";
import { request } from "@/shared/shop-api/request";
import { dataOf } from "@/shared/shop-api/result";

export interface Category {
  slug: string;
  name: string;
}

/** Several components may ask for this. `cache` answers all of them with one request. */
export const listCategories = cache(async (): Promise<Category[]> => {
  const categories = dataOf(await request("GET /categories"));
  return categories.map(({ slug, name }) => ({ slug, name }));
});
