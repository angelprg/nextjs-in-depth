/** What the product list can be asked for, as it is written in the address. */
type Parts = Partial<
  Record<"category" | "sort" | "min" | "max" | "cursor", string | number | undefined>
>;

/**
 * The address of the product list with these filters. Without the defaults and without
 * empty fields, because equal lists should have equal addresses.
 */
export function addressOf(parts: Parts) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries<string | number | undefined>(parts)) {
    if (value !== undefined && value !== "" && value !== "newest") query.set(name, String(value));
  }
  return query.size > 0 ? (`/products?${query.toString()}` as const) : "/products";
}
