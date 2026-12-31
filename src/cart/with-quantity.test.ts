import { expect, it } from "vitest";
import type { VariantId } from "@/shared/brand";
import { cents } from "@/shared/money";
import type { Cart } from "./cart";
import { withQuantity } from "./with-quantity";

const line = (variantId: string, price: number, quantity: number) => ({
  variantId: variantId as VariantId,
  name: variantId,
  unitPrice: cents(price),
  quantity,
  total: cents(price * quantity),
  available: 9,
});
const CART: Cart = { lines: [line("shirt", 1990, 2), line("coat", 9900, 1)], total: cents(13880) };

it("calculates the line and the whole cart again", () => {
  expect(withQuantity(CART, { variantId: "shirt", quantity: 3 })).toEqual({
    lines: [line("shirt", 1990, 3), line("coat", 9900, 1)],
    total: 15870,
  });
});

it("removes a line without pieces", () => {
  expect(withQuantity(CART, { variantId: "coat", quantity: 0 })).toEqual({
    lines: [line("shirt", 1990, 2)],
    total: 3980,
  });
});

it("does not change the old cart, to which we may have to go back", () => {
  const before = structuredClone(CART);
  withQuantity(CART, { variantId: "shirt", quantity: 0 });
  expect(CART).toEqual(before);
});
