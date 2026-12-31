import Link from "next/link";
import { priceRange } from "./price-range";
import type { Product } from "./products";

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul aria-label="Products" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <Link href={`/products/${product.slug}`} className="font-medium text-ink no-underline">
            {product.name}
          </Link>
          <p className="text-muted">{priceRange(product.variants.map(({ price }) => price))}</p>
        </li>
      ))}
    </ul>
  );
}
