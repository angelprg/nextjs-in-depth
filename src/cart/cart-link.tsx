import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { Optional } from "@/shared/optional";
import { countPieces, readCart } from "./cart";

/** The link is the same for everybody. Only the number has to wait for the shop API. */
export function CartLink() {
  return (
    <Link href="/cart">
      Cart
      <Optional>
        <Suspense>
          <Count />
        </Suspense>
      </Optional>
    </Link>
  );
}

async function Count(): Promise<ReactNode> {
  const pieces = countPieces(await readCart());
  // The space is part of the text, so a screen reader says "Cart (2)".
  return pieces > 0 && ` (${String(pieces)})`;
}
