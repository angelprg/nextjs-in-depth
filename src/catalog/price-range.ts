import { cents, type Cents, formatPrice } from "@/shared/money";

/** "€39.00", or "from €39.00" if some variants cost more. */
export function priceRange(prices: Cents[]): string {
  if (prices.length === 0) return "Not available";
  const lowest = cents(Math.min(...prices));
  const allEqual = prices.every((price) => price === lowest);
  return allEqual ? formatPrice(lowest) : `from ${formatPrice(lowest)}`;
}
