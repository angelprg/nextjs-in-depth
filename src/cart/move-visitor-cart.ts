import "server-only";
import { accountCart } from "./account-cart";
import { readEntries, writeEntries } from "./visitor-cart";

/**
 * After a login: takes what the visitor has collected into the cart of the account. If both
 * contain the same variant, the higher quantity wins.
 *
 * This can be repeated as often as necessary, because it says how many there should be, and
 * not how many more. The cookie disappears last, so nothing is lost if an attempt breaks off.
 */
export async function moveVisitorCart(): Promise<void> {
  const items = await readEntries();
  if (items.length === 0) return;

  const { lines } = await accountCart.read();
  const present = new Map(lines.map((line) => [line.variantId, line.quantity]));
  for (const { variantId, quantity } of items) {
    if (quantity <= (present.get(variantId) ?? 0)) continue;
    // A refusal is no reason to stop. The product may no longer exist.
    await accountCart.setQuantity(variantId, quantity);
  }
  await writeEntries([]);
}
