import type { Metadata } from "next";
import { ProductList } from "@/catalog/product-list";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Products</h1>
      <ProductList />
    </>
  );
}
