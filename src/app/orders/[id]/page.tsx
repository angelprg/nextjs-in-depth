import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderDetails } from "@/orders";

export const metadata: Metadata = { title: "Your order" };

export default function OrderPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <Suspense fallback={<p role="status">Loading your order</p>}>
      {params.then(({ id }) => (
        <OrderDetails id={id} />
      ))}
    </Suspense>
  );
}
