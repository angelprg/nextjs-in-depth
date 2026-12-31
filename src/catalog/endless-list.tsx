"use client";

import { useSuspenseInfiniteQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { Button } from "@/shared/ui/button";
import { useWhenVisible } from "@/shared/use-when-visible";
import type { Filters } from "./filters";
import { addressOf } from "./list-address";
import { ProductGrid } from "./product-grid";
import { productPagesQuery } from "./product-pages";

/** After so many pages, the list waits for a click. Otherwise nobody would reach the footer. */
const AUTOMATIC_PAGES = 3;

export function EndlessList({ filters }: { filters: Filters }) {
  const { data, fetchNextPage, isFetchingNextPage, isFetchNextPageError } =
    useSuspenseInfiniteQuery(productPagesQuery(filters));
  const products = data.pages.flatMap((page) => page.products);
  const nextCursor = data.pages.at(-1)?.nextCursor;

  const end = useRef<HTMLDivElement>(null);
  const isAutomatic = data.pages.length < AUTOMATIC_PAGES && !isFetchNextPageError;
  useWhenVisible(end, isAutomatic && nextCursor !== undefined && !isFetchingNextPage, () => {
    void fetchNextPage();
  });

  if (products.length === 0) return <p>Nothing matches these filters.</p>;

  return (
    <>
      <ProductGrid products={products} />
      <div ref={end} className="mt-10 grid justify-items-center gap-3">
        <p role="status" className="text-muted">
          {isFetchingNextPage ? "Loading more" : `${String(products.length)} products`}
        </p>
        {isFetchNextPageError && (
          <p role="alert" className="text-danger">
            We could not load more products.
          </p>
        )}
        {nextCursor && (
          // A real address, for search engines and for a click before this code has arrived.
          <Button
            as="a"
            look="secondary"
            href={addressOf({ ...filters, cursor: nextCursor })}
            onClick={(event) => {
              // With a key, somebody wants a new tab.
              if (event.metaKey || event.ctrlKey || event.shiftKey) return;
              event.preventDefault();
              void fetchNextPage();
            }}
          >
            Show more
          </Button>
        )}
      </div>
    </>
  );
}
