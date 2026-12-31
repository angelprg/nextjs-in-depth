import Link from "next/link";
import { Suspense } from "react";
import { HomeSections } from "@/catalog/home-sections";

export default function HomePage() {
  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">Clothes that last</h1>
      <p className="mt-4 text-lg text-muted">
        See <Link href="/products">all products</Link>, or{" "}
        <Link href="/size-guide">find your size</Link>.
      </p>
      <Suspense
        fallback={
          <p role="status" className="mt-12 text-muted">
            Loading products
          </p>
        }
      >
        <HomeSections />
      </Suspense>
    </>
  );
}
