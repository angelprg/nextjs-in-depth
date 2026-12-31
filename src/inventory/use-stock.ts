"use client";

import { useEffect, useState } from "react";
import type { VariantId } from "@/shared/brand";

export const STOCK_INTERVAL_MS = 10_000;

// TODO: step 53 replaces this. It has at least three mistakes, see use-stock.test.tsx.
export function useStock(variantId: VariantId | undefined): number | undefined {
  const [available, setAvailable] = useState<number>();

  useEffect(() => {
    if (!variantId) return;

    async function load() {
      const response = await fetch(`/api/stock/${variantId ?? ""}`);
      if (response.ok) setAvailable((await response.json()) as number);
    }
    void load();
    setInterval(() => void load(), STOCK_INTERVAL_MS);
  }, [variantId]);

  return available;
}
