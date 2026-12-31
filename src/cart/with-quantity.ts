import { cents } from "@/shared/money";
import { type Cart, toCart } from "./cart";

export interface Change {
  variantId: string;
  quantity: number;
}

/** What the cart will probably look like after a change. The shop API has the last word. */
export function withQuantity(cart: Cart, { variantId, quantity }: Change): Cart {
  return toCart(
    cart.lines
      .map((line) =>
        line.variantId === variantId
          ? { ...line, quantity, total: cents(line.unitPrice * quantity) }
          : line,
      )
      .filter((line) => line.quantity > 0),
  );
}
