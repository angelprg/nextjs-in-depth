import type { Metadata } from "next";
import { Suspense } from "react";
import { CartView } from "@/cart";
import { requireUser } from "@/session";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Cart</h1>
      <Suspense fallback={<p role="status">Loading your cart</p>}>
        <OwnCart />
      </Suspense>
    </>
  );
}

async function OwnCart() {
  await requireUser("/cart");
  return <CartView />;
}
