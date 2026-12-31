import { readCart } from "@/cart";
import { requireUser } from "@/session";
import { Checkout } from "./checkout";
import { OrderLines } from "./order-lines";

export async function CheckoutPage() {
  await requireUser("/checkout");
  const { lines, total } = await readCart();

  // Also for an empty cart: after the order, this component stands around the "thank you".
  return (
    <Checkout canOrder={lines.length > 0}>
      <OrderLines lines={lines} total={total} />
    </Checkout>
  );
}
