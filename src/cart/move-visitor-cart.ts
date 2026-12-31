import "server-only";
import { accountCart } from "./account-cart";
import { readEntries, writeEntries } from "./visitor-cart";

/** After a login: adds what the visitor has collected to the cart of the account. */
export async function moveVisitorCart(): Promise<void> {
  for (const item of await readEntries()) {
    // A refusal is no reason to stop. The product may be gone, or there are 99 already.
    await accountCart.add(item);
  }
  await writeEntries([]);
}
