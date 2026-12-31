import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { FailureBoundary } from "@/shared/failure";
import { listCategories } from "./categories";
import { addressOf } from "./list-address";
import { ProductGrid } from "./product-grid";
import { ProductGridSkeleton } from "./product-grid-skeleton";
import { listProducts } from "./products";

/** Each section loads its own data, appears when it is ready, and fails on its own. */
export function HomeSections() {
  return (
    <div className="mt-12 space-y-12">
      <FailureBoundary title="We cannot show the categories.">
        <Suspense fallback={<Section title="Categories">Loading categories</Section>}>
          <Categories />
        </Suspense>
      </FailureBoundary>
      <Section title="New in the shop">
        <FailureBoundary title="We cannot show the newest products.">
          <Suspense fallback={<ProductGridSkeleton count={4} />}>
            <NewestProducts />
          </Suspense>
        </FailureBoundary>
      </Section>
      <FailureBoundary title="We cannot show the newest knitwear.">
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <NewInCategory slug="knitwear" />
        </Suspense>
      </FailureBoundary>
    </div>
  );
}

async function Categories() {
  const categories = await listCategories();
  return (
    <Section title="Categories">
      <ul className="flex flex-wrap gap-3">
        {categories.map(({ slug, name }) => (
          <li key={slug}>
            <Link
              href={addressOf({ category: slug })}
              className="block rounded border border-line bg-surface px-4 py-2 no-underline"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

async function NewestProducts() {
  const { products } = await listProducts({ limit: 4 });
  return <ProductGrid products={products} />;
}

export async function NewInCategory({ slug }: { slug: string }) {
  // Both requests start before we wait for the first answer.
  const [categories, { products }] = await Promise.all([
    listCategories(),
    listProducts({ category: slug, limit: 4 }),
  ]);
  const category = categories.find((candidate) => candidate.slug === slug);
  if (!category) return null;

  return (
    <Section title={`New in ${category.name}`}>
      <ProductGrid products={products} />
    </Section>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
