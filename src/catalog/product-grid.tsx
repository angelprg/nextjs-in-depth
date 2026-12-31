import { priceRange } from "./price-range";
import type { Product } from "./products";

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <p className="font-medium">{product.name}</p>
          <p className="text-muted">{priceRange(product.variants.map(({ price }) => price))}</p>
        </li>
      ))}
    </ul>
  );
}
