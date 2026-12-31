import Link from "next/link";
import { requireUser } from "@/session";
import { formatDay } from "@/shared/day";
import { formatPrice } from "@/shared/money";
import { StatusLabel } from "./order-status";
import { listOrders } from "./orders";

export async function OrderList() {
  await requireUser("/orders");
  const orders = await listOrders();
  if (orders.length === 0) return <p>You have not ordered anything yet.</p>;

  return (
    <ul className="divide-y divide-line border-y border-line">
      {orders.map(({ id, status, createdAt, lines, total }) => (
        <li key={id} className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <Link href={`/orders/${id}`}>Order from {formatDay(createdAt)}</Link>
            <p className="text-muted">{lines.map(({ name }) => name).join("; ")}</p>
          </div>
          <StatusLabel status={status} />
          <span>{formatPrice(total)}</span>
        </li>
      ))}
    </ul>
  );
}
