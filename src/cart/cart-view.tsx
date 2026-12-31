import { CartLines } from "./cart-lines";
import { readCart } from "./store";

export async function CartView() {
  return <CartLines saved={await readCart()} />;
}
