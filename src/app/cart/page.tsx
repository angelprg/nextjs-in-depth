import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "@/cart";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Cart</h1>
      <Suspense fallback={<p role="status">Loading your cart</p>}>
        <CartView />
      </Suspense>
    </>
  );
}
