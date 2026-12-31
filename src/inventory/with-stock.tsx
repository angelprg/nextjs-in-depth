import type { ReactNode } from "react";
import { findProduct } from "@/catalog";
import { HandOver } from "@/shared/hand-over";
import { readStock } from "./stock";
import { stockQuery } from "./stock-query";

/** Inside of this, `useStock` knows the numbers of a product from the beginning. */
export async function WithStock({ slug, children }: { slug: string; children: ReactNode }) {
  const product = await findProduct(slug);
  if (!product || product.variants.length === 0) return children;

  // Without the numbers, the page is still useful. The browser will ask again anyway.
  const stock = await readStock(product.variants.map(({ id }) => id)).catch((error: unknown) => {
    console.error("Could not read the stock", error);
  });

  return (
    <HandOver
      fill={(client) => {
        stock?.forEach((available, id) => {
          client.setQueryData(stockQuery(id).queryKey, available);
        });
      }}
    >
      {children}
    </HandOver>
  );
}
