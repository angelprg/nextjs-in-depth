import Link from "next/link";
import { addressOf, type Filters } from "./filters";
import { ProductGrid } from "./product-grid";
import { listProducts } from "./products";

export async function ProductList({ filters }: { filters: Filters }) {
  const { products, nextCursor } = await listProducts(filters);
  if (products.length === 0) return <p>Nothing matches these filters.</p>;

  return (
    <>
      <ProductGrid products={products} />
      <nav aria-label="Pages" className="mt-10 flex gap-6">
        {filters.cursor && (
          <Link href={addressOf({ ...filters, cursor: undefined })}>First page</Link>
        )}
        {nextCursor && <Link href={addressOf({ ...filters, cursor: nextCursor })}>Next page</Link>}
      </nav>
    </>
  );
}
