"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { readCart } from "@/cart";
import { requestAsUser } from "@/session";
import { messageFor } from "@/shared/shop-api/result";
import type { CheckoutEvent } from "./checkout-state";

/**
 * Orders what is in the cart. The answer is the event for the checkout. With the same key, the
 * shop API gives the same answer again, and does not take a second order.
 */
export async function placeOrder(key: string): Promise<CheckoutEvent> {
  const result = await requestAsUser("POST /orders", {
    headers: { "idempotency-key": z.uuid().parse(key) },
  });
  // Afterwards the cart is empty, or something in it has changed.
  refresh();
  if (result.ok) return { type: "accepted", orderId: result.data.id };

  const { lines } = await readCart();
  if (lines.some(({ available, quantity }) => available < quantity)) {
    return { type: "refused", message: "Somebody was faster. Please check your cart." };
  }
  return { type: "refused", message: messageFor(result.problem) };
}
