import { queryOptions, skipToken } from "@tanstack/react-query";
import type { VariantId } from "@/shared/brand";

export const STOCK_INTERVAL_MS = 10_000;

/** Everything about this question in one place: its name, how to ask, and how often. */
export const stockQuery = (variantId: VariantId | undefined) =>
  queryOptions({
    queryKey: ["stock", variantId],
    // `skipToken` means that there is nothing to ask yet.
    queryFn: variantId ? ({ signal }) => fetchStock(variantId, signal) : skipToken,
    refetchInterval: STOCK_INTERVAL_MS,
  });

async function fetchStock(variantId: VariantId, signal: AbortSignal): Promise<number> {
  const response = await fetch(`/api/stock/${variantId}`, { signal });
  // `fetch` is content with any answer. React Query only learns of a failure from an error.
  if (!response.ok) throw new Error(`The stock answered with ${String(response.status)}`);
  return (await response.json()) as number;
}
