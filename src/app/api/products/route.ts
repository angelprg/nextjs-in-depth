import type { NextRequest } from "next/server";
import { listProducts, parseFilters } from "@/catalog";

/** For the product list, which continues in the browser. Takes the same filters as its page. */
export async function GET(request: NextRequest) {
  const filters = parseFilters(Object.fromEntries(request.nextUrl.searchParams));
  return Response.json(await listProducts(filters));
}
