import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Photo } from "@/catalog/photo";
import { findProduct } from "@/catalog/products";

type Props = PageProps<"/products/[slug]/photos/[number]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, number } = await params;
  const product = await findProduct(slug);
  return { title: product && `${product.name}, picture ${number}` };
}

/** For visitors who open the address directly, such as a link from a friend. */
export default function PhotoPage({ params }: Props) {
  return (
    <Suspense fallback={<p role="status">Loading picture</p>}>
      {params.then(({ slug, number }) => (
        <div className="mx-auto max-w-lg">
          <h1 className="mb-6 text-3xl font-semibold">Pictures</h1>
          <Photo slug={slug} number={number} />
          <p className="mt-6">
            <Link href={`/products/${slug}`}>To the product</Link>
          </p>
        </div>
      ))}
    </Suspense>
  );
}
