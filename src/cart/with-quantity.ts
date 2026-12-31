import { cents } from "@/shared/money";
import type { Cart } from "./cart";

export interface Change {
  variantId: string;
  quantity: number;
}

/** What the cart will probably look like after a change. The shop API has the last word. */
export function withQuantity(cart: Cart, { variantId, quantity }: Change): Cart {
  const lines = cart.lines
    .map((line) =>
      line.variantId === variantId
        ? { ...line, quantity, total: cents(line.unitPrice * quantity) }
        : line,
    )
    .filter((line) => line.quantity > 0);
  return { lines, total: cents(lines.reduce((sum, line) => sum + line.total, 0)) };
}
