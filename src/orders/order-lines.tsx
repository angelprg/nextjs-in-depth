import { type Cents, formatPrice } from "@/shared/money";

interface Props {
  lines: { variantId: string; name: string; quantity: number; total: Cents }[];
  total: Cents;
}

/** What somebody orders, or has ordered. */
export function OrderLines({ lines, total }: Props) {
  return (
    <>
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
    </>
  );
}
