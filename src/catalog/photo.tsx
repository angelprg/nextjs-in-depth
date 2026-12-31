import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/shared/ui/button";
import { listImages } from "./images";
import { ProductImage } from "./product-image";
import { findProduct } from "./products";

/** One large picture, and the way to the others. For a page and for a dialog. */
export async function Photo({ slug, number }: { slug: string; number: string }) {
  const product = await findProduct(slug);
  const images = product ? await listImages(product.id) : [];
  const position = Number(number);
  const image = images[position - 1];
  if (!product || !image) notFound();

  const others = [
    { label: "Previous picture", position: position - 1 },
    { label: "Next picture", position: position + 1 },
  ].filter((other) => other.position >= 1 && other.position <= images.length);

  return (
    <figure>
      <ProductImage
        address={image.url}
        alt={product.name}
        sizes="(min-width: 512px) 464px, 100vw"
        loading="eager"
      />
      <figcaption className="mt-4 flex flex-wrap items-center gap-3">
        <span className="grow">
          {product.name}, picture {position} of {images.length}
        </span>
        {others.map((other) => (
          <Button
            key={other.label}
            as={Link}
            look="secondary"
            // TypeScript cannot check addresses with parameters through `as={Link}`.
            href={`/products/${slug}/photos/${String(other.position)}` as Route}
            // Looking at five pictures should not mean pressing "back" five times.
            replace
          >
            {other.label}
          </Button>
        ))}
      </figcaption>
    </figure>
  );
}
