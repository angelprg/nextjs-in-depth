import { notFound } from "next/navigation";
import { priceRange } from "./price-range";
import { findProduct } from "./products";

export async function ProductDetails({ slug }: { slug: string }) {
  const product = await findProduct(slug);
  // Leaves this component, and shows src/app/not-found.tsx instead of the page.
  if (!product) notFound();

  return (
    <article className="max-w-prose">
      <p className="text-muted">{product.category?.name}</p>
      <h1 className="text-3xl font-semibold">{product.name}</h1>
      <p className="mt-2 text-xl">{priceRange(product.variants.map(({ price }) => price))}</p>
      <p className="mt-6">{product.description}</p>
    </article>
  );
}
