import type { VariantId } from "@/shared/brand";
import { type Cents, cents } from "@/shared/money";
import type { Result } from "@/shared/shop-api/result";

export const MAX_QUANTITY = 99;

export interface CartLine {
  variantId: VariantId;
  name: string;
  unitPrice: Cents;
  quantity: number;
  total: Cents;
  /** How many the shop has. May be less than `quantity`, because a cart reserves nothing. */
  available: number;
}

export interface Cart {
  lines: CartLine[];
  total: Cents;
}

export const toCart = (lines: CartLine[]): Cart => ({
  lines,
  total: cents(lines.reduce((sum, line) => sum + line.total, 0)),
});

/** Something for the cart. The slug tells to which product the variant belongs. */
export interface Item {
  variantId: VariantId;
  slug: string;
  quantity: number;
}

/** What can be done with a cart, no matter where it is kept. */
export interface CartStore {
  read(): Promise<Cart>;
  /** Only the number of pieces, for the header of every page. */
  count(): Promise<number>;
  /** Adds to what is there already. */
  add(item: Item): Promise<Result<Cart>>;
  /** With 0, the line disappears. */
  setQuantity(variantId: VariantId, quantity: number): Promise<Result<Cart>>;
}
