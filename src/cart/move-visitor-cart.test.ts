import { beforeEach, expect, it, vi } from "vitest";
import type { VariantId } from "@/shared/brand";
import type { Item } from "./cart";
import { moveVisitorCart } from "./move-visitor-cart";

vi.mock("server-only", () => ({}));

// Both carts are in memory here, so that a test can cut the connection where it wants.
const { account, visitor, connection } = vi.hoisted(() => ({
  account: new Map<string, number>(),
  visitor: { items: [] as Item[] },
  connection: { changesLeft: Infinity },
}));

vi.mock("./visitor-cart", () => ({
  readEntries: () => Promise.resolve(visitor.items),
  writeEntries: (items: Item[]) => {
    visitor.items = items;
    return Promise.resolve();
  },
}));

vi.mock("./account-cart", () => {
  function change(variantId: string, quantity: number) {
    if (connection.changesLeft-- <= 0) return Promise.reject(new Error("no connection"));
    account.set(variantId, quantity);
    return Promise.resolve({ ok: true });
  }
  return {
    accountCart: {
      read: () =>
        Promise.resolve({
          lines: [...account].map(([variantId, quantity]) => ({ variantId, quantity })),
        }),
      add: ({ variantId, quantity }: Item) =>
        change(variantId, (account.get(variantId) ?? 0) + quantity),
      setQuantity: change,
    },
  };
});

const item = (variantId: string, quantity: number) => ({
  variantId: variantId as VariantId,
  slug: variantId,
  quantity,
});

beforeEach(() => {
  account.clear();
  connection.changesLeft = Infinity;
});

it("moves everything, and leaves the cart of the visitor empty", async () => {
  visitor.items = [item("shirt", 2), item("coat", 1)];
  await moveVisitorCart();

  expect(Object.fromEntries(account)).toEqual({ shirt: 2, coat: 1 });
  expect(visitor.items).toEqual([]);
});

it("counts nothing twice if the first attempt breaks off", async () => {
  visitor.items = [item("shirt", 2), item("coat", 1)];

  connection.changesLeft = 1;
  await expect(moveVisitorCart()).rejects.toThrow("no connection");
  connection.changesLeft = Infinity;
  await moveVisitorCart();

  expect(Object.fromEntries(account)).toEqual({ shirt: 2, coat: 1 });
});

it("takes the higher quantity if both carts have the same variant", async () => {
  account.set("shirt", 3).set("coat", 1);
  visitor.items = [item("shirt", 2), item("coat", 4)];
  await moveVisitorCart();

  expect(Object.fromEntries(account)).toEqual({ shirt: 3, coat: 4 });
});
