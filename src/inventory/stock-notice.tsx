"use client";

import { useChosenVariant } from "@/catalog/client";
import { useStock } from "./use-stock";

const FEW = 5;

/** Tells how many pieces of the chosen variant are left, if that matters. */
export function StockNotice() {
  const available = useStock(useChosenVariant()?.id);

  let text = "";
  if (available === 0) text = "Sold out";
  else if (available && available <= FEW) text = `Only ${String(available)} left`;
  else if (available) text = "In stock";

  return (
    <p role="status" className="min-h-6 text-muted">
      {text}
    </p>
  );
}
