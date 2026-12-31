import "server-only";
import { currentUser } from "@/session";
import { accountCart } from "./account-cart";
import type { Cart, CartStore } from "./cart";
import { moveVisitorCart } from "./move-visitor-cart";
import { visitorCart } from "./visitor-cart";

/** The cart of whoever asks. This is the only place that knows that there are two kinds. */
export async function cartStore(): Promise<CartStore> {
  return (await currentUser()) ? accountCart : visitorCart;
}

export async function readCart(): Promise<Cart> {
  return (await cartStore()).read();
}

/** Only for server actions. Finishes a move that broke off at the login. */
export async function cartForChange(): Promise<CartStore> {
  const store = await cartStore();
  if (store === accountCart) await moveVisitorCart();
  return store;
}
