import Link from "next/link";
import { listImages } from "./images";
import { priceRange } from "./price-range";
import type { Product } from "./products";

export async function ProductCard({ product }: { product: Product }) {
  // One more request, for each card. Step 25 gets rid of it.
  const [image] = await listImages(product.id);

  return (
    <Link href={`/products/${product.slug}`} className="block text-ink no-underline">
      {/* The name is right below, so describing the picture would only repeat it. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- Step 25 explains the better way. */}
      {image && <img src={image.url} alt="" className="mb-3 w-full rounded" />}
      <p className="font-medium">{product.name}</p>
      <p className="text-muted">{priceRange(product.variants.map(({ price }) => price))}</p>
    </Link>
  );
}
