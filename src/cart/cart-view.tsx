import { readCart } from "./cart";
import { CartLines } from "./cart-lines";

export async function CartView() {
  return <CartLines saved={await readCart()} />;
}
