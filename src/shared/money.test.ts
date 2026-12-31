import { expect, expectTypeOf, it } from "vitest";
import type { ProductId, VariantId } from "./brand";
import { type Cents, cents, formatPrice } from "./money";

it("formats whole cents as euros", () => {
  expect(formatPrice(cents(3990))).toBe("€39.90");
  expect(formatPrice(cents(119_000))).toBe("€1,190.00");
});

it("refuses parts of a cent", () => {
  expect(() => cents(39.9)).toThrow(RangeError);
});

it("does not let us mix up values of the same base type", () => {
  expectTypeOf<number>().not.toExtend<Cents>();
  expectTypeOf<VariantId>().not.toExtend<ProductId>();
  // The other direction is fine: every id is a string.
  expectTypeOf<ProductId>().toExtend<string>();
});
