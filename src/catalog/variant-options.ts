import type { Variant } from "./products";

export interface VariantOption extends Variant {
  colour: string;
  size: string;
}

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

/**
 * The shop API has a single name for a variant, such as "Navy / M". By agreement with the
 * staff, it contains the colour and the size. Sorts by colour, and from small to large.
 */
export function toOptions(variants: Variant[]): VariantOption[] {
  return variants
    .map((variant) => {
      const [colour = "", size = "One size"] = variant.name.split(" / ");
      return { ...variant, colour, size };
    })
    .sort(
      (a, b) => a.colour.localeCompare(b.colour) || SIZES.indexOf(a.size) - SIZES.indexOf(b.size),
    );
}
