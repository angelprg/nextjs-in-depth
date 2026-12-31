import { readCart } from "@/cart";
import { requireUser } from "@/session";
import { formatPrice } from "@/shared/money";
import { Checkout } from "./checkout";

export async function CheckoutPage() {
  await requireUser("/checkout");
  const { lines, total } = await readCart();

  // Also for an empty cart: after the order, this component stands around the "thank you".
  return (
    <Checkout canOrder={lines.length > 0}>
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((line) => (
          <li key={line.variantId} className="flex justify-between gap-4 py-3">
            <span>
              {line.quantity} × {line.name}
            </span>
            <span>{formatPrice(line.total)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-right text-xl font-semibold">Total {formatPrice(total)}</p>
    </Checkout>
  );
}
