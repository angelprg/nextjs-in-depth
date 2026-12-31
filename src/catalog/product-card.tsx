import Link from "next/link";
import { priceRange } from "./price-range";
import { ProductImage } from "./product-image";
import type { ListedProduct } from "./products";

export function ProductCard({ product }: { product: ListedProduct }) {
  return (
    <Link href={`/products/${product.slug}`} className="block text-ink no-underline">
      <ProductImage
        address={product.image}
        // The name is right below, so describing the picture would only repeat it.
        alt=""
        sizes="(min-width: 1024px) 232px, (min-width: 768px) 25vw, 50vw"
      />
      <p className="mt-3 font-medium">{product.name}</p>
      <p className="text-muted">{priceRange(product.variants.map(({ price }) => price))}</p>
    </Link>
  );
}
