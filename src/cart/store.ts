import "server-only";
import { currentUser } from "@/session";
import { accountCart } from "./account-cart";
import type { CartStore } from "./cart";
import { visitorCart } from "./visitor-cart";

/** The cart of whoever asks. This is the only place that knows that there are two kinds. */
export async function cartStore(): Promise<CartStore> {
  return (await currentUser()) ? accountCart : visitorCart;
}
