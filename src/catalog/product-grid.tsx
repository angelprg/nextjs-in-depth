import { ProductCard } from "./product-card";
import type { ListedProduct } from "./products";

export function ProductGrid({ products }: { products: ListedProduct[] }) {
  return (
    <ul aria-label="Products" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
