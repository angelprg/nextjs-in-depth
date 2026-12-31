import { CartLines } from "./cart-lines";
import { cartStore } from "./store";

export async function CartView() {
  const store = await cartStore();
  return <CartLines saved={await store.read()} />;
}
