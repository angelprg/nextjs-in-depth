import "server-only";
import { cache } from "react";
import { requestAsUser } from "@/session";
import type { VariantId } from "@/shared/brand";
import { cents } from "@/shared/money";
import type { CartRead } from "@/shared/shop-api/generated";
import { dataOf, type Result } from "@/shared/shop-api/result";
import { type Cart, type CartStore, toCart } from "./cart";

/** The header and the page share one request. */
const load = cache(async () => fromShopApi(dataOf(await requestAsUser("GET /cart"))));

/** The cart of a customer who has logged in. The shop API keeps it. */
export const accountCart: CartStore = {
  read: () => load(),

  async count() {
    const { lines } = await load();
    return lines.reduce((sum, { quantity }) => sum + quantity, 0);
  },

  async add({ variantId, quantity }) {
    return translate(
      await requestAsUser("POST /cart/items", { body: { variant_id: variantId, quantity } }),
    );
  },

  async setQuantity(variantId, quantity) {
    const path = { variant_id: variantId };
    return translate(
      quantity === 0
        ? await requestAsUser("DELETE /cart/items/{variant_id}", { path })
        : await requestAsUser("PUT /cart/items/{variant_id}", { path, body: { quantity } }),
    );
  },
};

const translate = (result: Result<CartRead>): Result<Cart> =>
  result.ok ? { ok: true, data: fromShopApi(result.data) } : result;

function fromShopApi({ lines }: CartRead): Cart {
  return toCart(
    lines.map((line) => ({
      variantId: line.variant_id as VariantId,
      name: line.name,
      unitPrice: cents(line.unit_price_minor),
      quantity: line.quantity,
      total: cents(line.total_minor),
      available: line.available,
    })),
  );
}
