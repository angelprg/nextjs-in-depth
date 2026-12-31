import type { Metadata } from "next";
import { ProductSearch } from "@/catalog/product-search";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Search</h1>
      <ProductSearch />
    </>
  );
}
