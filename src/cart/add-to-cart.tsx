"use client";

import { useActionState } from "react";
import { useChosenVariant } from "@/catalog/client";
import { useStock } from "@/inventory/client";
import { Button } from "@/shared/ui/button";
import { addToCart } from "./actions";

export function AddToCart({ slug }: { slug: string }) {
  const variant = useChosenVariant();
  const isSoldOut = useStock(variant?.id) === 0;
  const [state, action, isPending] = useActionState(addToCart, {});

  return (
    <form action={action}>
      {variant && <input type="hidden" name="variantId" value={variant.id} />}
      <input type="hidden" name="slug" value={slug} />
      <Button type="submit" disabled={isPending || isSoldOut} className="w-full sm:w-auto">
        {isSoldOut ? "Sold out" : "Add to cart"}
      </Button>
      {/* Always there, because a screen reader only notices changes inside of it. */}
      <p role="status" className={`mt-2 min-h-6 ${state.isError ? "text-danger" : ""}`}>
        {isPending ? "" : state.message}
      </p>
    </form>
  );
}
