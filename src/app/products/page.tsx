import type { Metadata } from "next";
import { Suspense } from "react";
import { addressOf, FilterForm, parseFilters, ProductGridSkeleton, ProductList } from "@/catalog";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  const filters = searchParams.then(parseFilters);

  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Products</h1>
      {/* Everything outside is sent at once. The rest depends on the address. */}
      <Suspense fallback={<ProductGridSkeleton />}>
        {/* A new key makes a new form, and so its fields show what the address says. */}
        {filters.then((filters) => (
          <FilterForm key={addressOf(filters)} filters={filters} />
        ))}
        {filters.then((filters) => (
          <ProductList filters={filters} />
        ))}
      </Suspense>
    </>
  );
}
