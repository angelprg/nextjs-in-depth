import Link from "next/link";
import type { ProductPicture } from "./images";
import { ProductImage } from "./product-image";
import type { Product } from "./products";

/** The first picture in full width, and small ones for the others. Each has an address. */
export function ProductGallery({
  product,
  images,
}: {
  product: Product;
  images: ProductPicture[];
}) {
  const [first, ...others] = images;
  if (!first) return <ProductImage address={undefined} alt="" sizes="100vw" />;

  const address = (position: number) =>
    `/products/${product.slug}/photos/${String(position)}` as const;

  return (
    <div>
      {/* `scroll` would jump to the top of the page behind the dialog. */}
      <Link href={address(1)} scroll={false} className="block">
        {/* The largest thing on the page, so the browser should not wait with it. */}
        <ProductImage
          address={first.url}
          alt={product.name}
          sizes="(min-width: 1024px) 480px, (min-width: 768px) 50vw, 100vw"
          loading="eager"
          fetchPriority="high"
        />
      </Link>
      {others.length > 0 && (
        <ul aria-label="More pictures" className="mt-3 grid grid-cols-4 gap-3">
          {others.map((image, index) => (
            <li key={image.id}>
              <Link href={address(index + 2)} scroll={false} className="block">
                <ProductImage
                  address={image.url}
                  alt={`${product.name}, picture ${String(index + 2)}`}
                  sizes="120px"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
