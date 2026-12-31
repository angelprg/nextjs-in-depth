"use client";

import Link from "next/link";
import { useOptimistic, useState } from "react";
import { formatPrice } from "@/shared/money";
import { Button } from "@/shared/ui/button";
import { changeQuantity } from "./actions";
import type { Cart, CartLine } from "./cart";
import { QuantityControl } from "./quantity-control";
import { withQuantity } from "./with-quantity";

/** `saved` is the cart as the shop API knows it. */
export function CartLines({ saved }: { saved: Cart }) {
  const [cart, showChange] = useOptimistic(saved, withQuantity);
  const [error, setError] = useState<string>();

  // React calls this as the action of a form. What we show with `showChange` stays until it
  // has ended, and disappears then. By that time, `saved` is the new cart, or still the old.
  async function change(variantId: string, quantity: number) {
    showChange({ variantId, quantity });
    setError(undefined);
    try {
      setError(await changeQuantity({ variantId, quantity }));
    } catch {
      setError("We could not reach the shop. Nothing has changed.");
    }
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 text-danger">
          {error}
        </p>
      )}
      {cart.lines.length === 0 ? (
        <p>
          Your cart is empty. <Link href="/products">Look around</Link>
        </p>
      ) : (
        <>
          <ul className="divide-y divide-line border-y border-line">
            {cart.lines.map((line) => (
              <Line key={line.variantId} line={line} onChange={change} />
            ))}
          </ul>
          <p className="mt-6 text-right text-xl font-semibold">Total {formatPrice(cart.total)}</p>
          <p className="mt-6 text-right">
            <Button as={Link} href="/checkout">
              Go to checkout
            </Button>
          </p>
        </>
      )}
    </>
  );
}

interface LineProps {
  line: CartLine;
  onChange: (variantId: string, quantity: number) => Promise<void>;
}

function Line({ line, onChange }: LineProps) {
  const { variantId, name, unitPrice, quantity, total, available } = line;
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 py-4">
      <div>
        <p className="font-medium">{name}</p>
        <p className="text-muted">{formatPrice(unitPrice)} each</p>
        {available < quantity && <p className="text-danger">{shortage(available)}</p>}
      </div>
      <QuantityControl
        name={name}
        quantity={quantity}
        action={(wanted) => onChange(variantId, wanted)}
      />
      <p className="min-w-24 text-right">{formatPrice(total)}</p>
    </li>
  );
}

const shortage = (available: number) =>
  available === 0 ? "Sold out" : `Only ${String(available)} left`;
