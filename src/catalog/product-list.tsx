import Link from "next/link";
import { Button } from "@/shared/ui/button";
import type { Filters } from "./filters";
import { addressOf } from "./list-address";
import { ProductGrid } from "./product-grid";
import { listProducts } from "./products";

export async function ProductList({ filters }: { filters: Filters }) {
  const { products, nextCursor } = await listProducts(filters);
  if (products.length === 0) return <p>Nothing matches these filters.</p>;

  return (
    <>
      <ProductGrid products={products} />
      <nav aria-label="Pages" className="mt-10 flex gap-3">
        {filters.cursor && (
          <Button as={Link} look="secondary" href={addressOf({ ...filters, cursor: undefined })}>
            First page
          </Button>
        )}
        {nextCursor && (
          <Button as={Link} look="secondary" href={addressOf({ ...filters, cursor: nextCursor })}>
            Next page
          </Button>
        )}
      </nav>
    </>
  );
}
