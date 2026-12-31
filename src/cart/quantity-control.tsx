"use client";

import { useActionState } from "react";
import { Button } from "@/shared/ui/button";
import { changeQuantity } from "./actions";
import type { CartLine } from "./cart";

/** One form with three buttons. The browser sends the value of the one that was pressed. */
export function QuantityControl({ line }: { line: CartLine }) {
  const { variantId, name, quantity } = line;
  const [error, action, isPending] = useActionState(changeQuantity, undefined);

  const button = (label: string, text: string, value: number) => (
    <Button
      type="submit"
      look="secondary"
      name="quantity"
      value={value}
      aria-label={`${label}: ${name}`}
      disabled={isPending}
    >
      {text}
    </Button>
  );

  return (
    <form action={action}>
      <input type="hidden" name="variantId" value={variantId} />
      <div className="flex items-center gap-3">
        {button("One less", "−", quantity - 1)}
        <span>{quantity}</span>
        {button("One more", "+", quantity + 1)}
        {button("Remove", "Remove", 0)}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
