import "server-only";
import { cache } from "react";
import { requestAsUser } from "@/session";
import { type Cents, cents } from "@/shared/money";
import type { OrderRead, OrderStatus } from "@/shared/shop-api/generated";
import { dataOf } from "@/shared/shop-api/result";

export interface Order {
  id: string;
  status: OrderStatus;
  createdAt: Date;
  lines: { variantId: string; name: string; quantity: number; total: Cents }[];
  total: Cents;
}

/** The orders of the customer, with the newest one first. */
export async function listOrders(): Promise<Order[]> {
  return dataOf(await requestAsUser("GET /orders")).map(toOrder);
}

/** Returns undefined if there is no such order, or if it belongs to somebody else. */
export const findOrder = cache(async (id: string): Promise<Order | undefined> => {
  const result = await requestAsUser("GET /orders/{order_id}", { path: { order_id: id } });
  // "invalid" is a text that is no id at all.
  if (!result.ok && ["not-found", "invalid"].includes(result.problem.kind)) return undefined;
  return toOrder(dataOf(result));
});

const toOrder = ({ id, status, created_at, lines, total_minor }: OrderRead): Order => ({
  id,
  status,
  createdAt: new Date(created_at),
  lines: lines.map((line) => ({
    variantId: line.variant_id,
    name: line.name,
    quantity: line.quantity,
    total: cents(line.total_minor),
  })),
  total: cents(total_minor),
});
