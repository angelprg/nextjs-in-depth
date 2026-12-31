"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

const createClient = () =>
  // The default is 0. Then a component that appears one second later would ask again.
  new QueryClient({ defaultOptions: { queries: { staleTime: 5000 } } });

/** One memory for all answers that the browser has fetched. */
export function QueryProvider({ children }: { children: ReactNode }) {
  // In the state, and not next to the function. On the server, a variable of the file would be
  // shared by all visitors.
  const [client] = useState(createClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
