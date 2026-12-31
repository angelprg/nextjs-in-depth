import "server-only";
import { cache } from "react";
import { requestAsUser } from "@/session";
import type { VariantId } from "@/shared/brand";
import { type Cents, cents } from "@/shared/money";
import type { CartRead } from "@/shared/shop-api/generated";
import { dataOf } from "@/shared/shop-api/result";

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

const EMPTY: Cart = { lines: [], total: cents(0) };

/** The cart of whoever asks. The header and the page share one request. */
export const readCart = cache(async (): Promise<Cart> => {
  const result = await requestAsUser("GET /cart");
  if (!result.ok && result.problem.kind === "not-logged-in") return EMPTY;
  return toCart(dataOf(result));
});

function toCart({ lines, total_minor }: CartRead): Cart {
  return {
    lines: lines.map((line) => ({
      variantId: line.variant_id as VariantId,
      name: line.name,
      unitPrice: cents(line.unit_price_minor),
      quantity: line.quantity,
      total: cents(line.total_minor),
      available: line.available,
    })),
    total: cents(total_minor),
  };
}

export const countPieces = ({ lines }: Cart) =>
  lines.reduce((sum, { quantity }) => sum + quantity, 0);
