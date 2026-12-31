import { notFound } from "next/navigation";
import { listImages } from "./images";
import { ProductGallery } from "./product-gallery";
import { findProduct } from "./products";
import { ShareMenu } from "./share-menu";
import { toOptions } from "./variant-options";
import { VariantPicker } from "./variant-picker";

export async function ProductDetails({ slug }: { slug: string }) {
  const product = await findProduct(slug);
  // Leaves this component, and shows src/app/not-found.tsx instead of the page.
  if (!product) notFound();

  return (
    <article className="grid gap-8 md:grid-cols-2">
      <ProductGallery product={product} images={await listImages(product.id)} />
      <div>
        <p className="text-muted">{product.category?.name}</p>
        <h1 className="text-3xl font-semibold">{product.name}</h1>
        <p className="mt-4">{product.description}</p>
        <VariantPicker options={toOptions(product.variants)} />
        <div className="mt-6">
          <ShareMenu name={product.name} />
        </div>
      </div>
    </article>
  );
}
