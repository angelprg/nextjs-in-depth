import Link from "next/link";
import type { ReactNode } from "react";

/** `children` appear on the right. This module knows nothing about a catalog or a cart. */
export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <nav aria-label="Main" className="flex items-baseline gap-6">
          <Link href="/" className="text-lg font-semibold text-ink no-underline">
            Shop
          </Link>
          <Link href="/products" className="text-muted no-underline hover:text-ink">
            Products
          </Link>
          <Link href="/search" className="text-muted no-underline hover:text-ink">
            Search
          </Link>
          <Link href="/size-guide" className="text-muted no-underline hover:text-ink">
            Size guide
          </Link>
        </nav>
        {children}
      </div>
    </header>
  );
}
