import Link from "next/link";
import { HandOver } from "@/shared/hand-over";
import { EndlessList } from "./endless-list";
import type { Filters } from "./filters";
import { addressOf } from "./list-address";
import { productPagesQuery } from "./product-pages";
import { listProducts } from "./products";

/** The server sends the first page, and the browser continues from there. */
export async function ProductList({ filters }: { filters: Filters }) {
  const first = await listProducts(filters);

  return (
    <HandOver
      fill={(client) => {
        const { queryKey } = productPagesQuery(filters);
        client.setQueryData(queryKey, { pages: [first], pageParams: [filters.cursor] });
      }}
    >
      {filters.cursor && (
        <p className="mb-6">
          <Link href={addressOf({ ...filters, cursor: undefined })}>To the beginning</Link>
        </p>
      )}
      <EndlessList filters={filters} />
    </HandOver>
  );
}
