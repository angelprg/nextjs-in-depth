import { infiniteQueryOptions } from "@tanstack/react-query";
import type { Filters } from "./filters";
import { addressOf } from "./list-address";
import type { ProductPage } from "./products";

/** All pages of a list that have been loaded, as one answer. */
export const productPagesQuery = (filters: Filters) =>
  infiniteQueryOptions({
    queryKey: ["products", filters],
    queryFn: ({ pageParam, signal }) => fetchPage({ ...filters, cursor: pageParam }, signal),
    initialPageParam: filters.cursor,
    getNextPageParam: (last) => last.nextCursor,
    // Being up to date would mean loading every page again, one after the other.
    staleTime: Infinity,
  });

async function fetchPage(filters: Filters, signal: AbortSignal): Promise<ProductPage> {
  const response = await fetch(`/api${addressOf(filters)}`, { signal });
  if (!response.ok) throw new Error(`The products answered with ${String(response.status)}`);
  return (await response.json()) as ProductPage;
}
