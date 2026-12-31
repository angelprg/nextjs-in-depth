import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <nav aria-label="Main" className="mx-auto flex max-w-5xl items-baseline gap-6 px-4 py-4">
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
    </header>
  );
}
