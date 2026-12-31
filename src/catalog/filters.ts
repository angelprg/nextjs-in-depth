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
