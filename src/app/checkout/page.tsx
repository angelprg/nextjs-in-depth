import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutPage } from "@/orders";

export const metadata: Metadata = { title: "Checkout" };

export default function Page() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Checkout</h1>
      <Suspense fallback={<p role="status">Loading your cart</p>}>
        <CheckoutPage />
      </Suspense>
    </>
  );
}
