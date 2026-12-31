import Link from "next/link";
import { formatPrice } from "@/shared/money";
import { type CartLine, readCart } from "./cart";
import { QuantityControl } from "./quantity-control";

export async function CartView() {
  const { lines, total } = await readCart();
  if (lines.length === 0) {
    return (
      <p>
        Your cart is empty. <Link href="/products">Look around</Link>
      </p>
    );
  }

  return (
    <>
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((line) => (
          <Line key={line.variantId} line={line} />
        ))}
      </ul>
      <p className="mt-6 text-right text-xl font-semibold">Total {formatPrice(total)}</p>
    </>
  );
}

function Line({ line }: { line: CartLine }) {
  const { name, unitPrice, quantity, total, available } = line;
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 py-4">
      <div>
        <p className="font-medium">{name}</p>
        <p className="text-muted">{formatPrice(unitPrice)} each</p>
        {available < quantity && <p className="text-danger">{shortage(available)}</p>}
      </div>
      <QuantityControl line={line} />
      <p className="min-w-24 text-right">{formatPrice(total)}</p>
    </li>
  );
}

const shortage = (available: number) =>
  available === 0 ? "Sold out" : `Only ${String(available)} left`;
