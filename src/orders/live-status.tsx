"use client";

import type { OrderStatus } from "@/shared/shop-api/generated";
import { StatusDetails } from "./order-status";
import { useOrderStatus } from "./use-order-status";

export function LiveStatus({ orderId, known }: { orderId: string; known: OrderStatus }) {
  const status = useOrderStatus(orderId, known);
  return (
    // A screen reader says it when something changes in here.
    <div aria-live="polite">
      <StatusDetails status={status} />
    </div>
  );
}
