import type { Metadata } from "next";
import { Suspense } from "react";
import { AddToCart } from "@/cart";
import { findProduct, ProductDetails } from "@/catalog";
import { WithStock } from "@/inventory";
import { StockNotice } from "@/inventory/client";

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  // The page asks for the same product. `cache` makes that a single request.
  const product = await findProduct((await params).slug);
  return { title: product?.name, description: product?.description };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  // Which product it is, is only known when somebody asks. So the build stops here.
  return (
    <Suspense
      fallback={
        <p role="status" className="text-muted">
          Loading product
        </p>
      }
    >
      {params.then(({ slug }) => (
        <ProductDetails slug={slug}>
          <WithStock slug={slug}>
            <StockNotice />
            <AddToCart slug={slug} />
          </WithStock>
        </ProductDetails>
      ))}
    </Suspense>
  );
}
