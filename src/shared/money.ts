import type { Brand } from "./brand";

/** Whole cents, as the shop API uses them. 39.90 euros are 3990. */
export type Cents = Brand<number, "Cents">;

export function cents(amount: number): Cents {
  if (!Number.isSafeInteger(amount)) throw new RangeError(`${String(amount)} is not whole cents`);
  return amount as Cents;
}

const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

export const formatPrice = (amount: Cents) => euros.format(amount / 100);
