import Link from "next/link";

export function SiteHeader() {
  return (
    <header>
      <nav aria-label="Main">
        <Link href="/">Shop</Link> <Link href="/size-guide">Size guide</Link>
      </nav>
    </header>
  );
}
