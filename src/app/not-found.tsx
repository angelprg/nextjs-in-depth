import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFoundPage() {
  return (
    <>
      <h1 className="mb-4 text-3xl font-semibold">This page does not exist</h1>
      <p className="text-muted">
        The address may be wrong, or we no longer sell this. See{" "}
        <Link href="/products">all products</Link>.
      </p>
    </>
  );
}
