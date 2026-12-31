import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderList } from "@/orders";

export const metadata: Metadata = { title: "Your orders" };

export default function OrdersPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Your orders</h1>
      <Suspense fallback={<p role="status">Loading your orders</p>}>
        <OrderList />
      </Suspense>
    </>
  );
}
