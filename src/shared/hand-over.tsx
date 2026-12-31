import "server-only";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

/** Puts answers into a memory, under the same keys that the browser uses. */
type Fill = (client: QueryClient) => void;

/** Hands answers that the server has already to React Query in the browser. */
export function HandOver({ fill, children }: { fill: Fill; children: ReactNode }) {
  return <HydrationBoundary state={pack(fill)}>{children}</HydrationBoundary>;
}

function pack(fill: Fill) {
  // A new one for each request. Visitors must not share it, and nobody needs it afterwards.
  const client = new QueryClient();
  fill(client);
  return dehydrate(client);
}
