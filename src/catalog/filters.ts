import { z } from "zod";

/** Whole euros, as somebody types them. Empty fields of a form arrive as "". */
const Euros = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.coerce.number().int().min(0).max(10_000).optional(),
);

// `catch` replaces what is wrong. Anybody can write anything into an address, and an
// unknown sort order is no reason for an error page.
const Filters = z
  .object({
    category: z
      .string()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      .optional()
      .catch(undefined),
    sort: z.enum(["newest", "oldest", "name"]).catch("newest"),
    min: Euros.catch(undefined),
    max: Euros.catch(undefined),
    cursor: z.string().optional().catch(undefined),
  })
  // "From 90 to 20" is easy to understand, so we do not complain about it.
  .transform(({ min, max, ...rest }) =>
    min !== undefined && max !== undefined && min > max
      ? { ...rest, min: max, max: min }
      : { ...rest, min, max },
  );

export type Filters = z.infer<typeof Filters>;

/** From the part of the address after the question mark. */
export const parseFilters = (searchParams: Record<string, string | string[] | undefined>) =>
  Filters.parse(searchParams);

/**
 * The address of the product list with these filters. Without the defaults, because equal
 * lists should have equal addresses.
 */
export function addressOf(filters: Partial<Filters>) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries<string | number | undefined>(filters)) {
    if (value !== undefined && value !== "newest") query.set(name, String(value));
  }
  return query.size > 0 ? (`/products?${query.toString()}` as const) : "/products";
}
