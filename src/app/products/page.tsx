import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductList } from "@/catalog/product-list";
import { ProductGridSkeleton } from "@/catalog/product-grid-skeleton";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Products</h1>
      {/* Everything outside is sent at once. The list follows when the shop API has answered. */}
      <Suspense fallback={<ProductGridSkeleton />}>
        <ProductList />
      </Suspense>
    </>
  );
}
