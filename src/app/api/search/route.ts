import type { NextRequest } from "next/server";
import { searchProducts } from "@/catalog/search";

/** For scripts in the browser, which cannot reach the shop API. */
export async function GET(request: NextRequest) {
  return Response.json(await searchProducts(request.nextUrl.searchParams.get("q") ?? ""));
}
