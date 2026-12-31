import { notFound } from "next/navigation";
import { requireUser } from "@/session";
import { formatDay } from "@/shared/day";
import { LiveStatus } from "./live-status";
import { OrderLines } from "./order-lines";
import { findOrder } from "./orders";

export async function OrderDetails({ id }: { id: string }) {
  await requireUser(`/orders/${id}`);
  const order = await findOrder(id);
  // The same answer for an order of somebody else. A stranger should not learn that it exists.
  if (!order) notFound();

  return (
    <>
      <h1 className="text-3xl font-semibold">Order from {formatDay(order.createdAt)}</h1>
      <p className="mt-1 mb-6 text-muted">Number {order.id}</p>
      <LiveStatus orderId={order.id} known={order.status} />
      <div className="mt-8">
        <OrderLines lines={order.lines} total={order.total} />
      </div>
    </>
  );
}
