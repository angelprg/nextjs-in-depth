import { type ReactNode, Suspense } from "react";
import { listCategories } from "./categories";
import { ProductGrid } from "./product-grid";
import { ProductGridSkeleton } from "./product-grid-skeleton";
import { listProducts } from "./products";

/** Each section loads its own data, and appears as soon as it is ready. */
export function HomeSections() {
  return (
    <div className="mt-12 space-y-12">
      <Suspense fallback={<Section title="Categories">Loading categories</Section>}>
        <Categories />
      </Suspense>
      <Section title="New in the shop">
        <Suspense fallback={<ProductGridSkeleton count={4} />}>
          <NewestProducts />
        </Suspense>
      </Section>
      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <NewInCategory slug="knitwear" />
      </Suspense>
    </div>
  );
}

async function Categories() {
  const categories = await listCategories();
  return (
    <Section title="Categories">
      <ul className="flex flex-wrap gap-3">
        {categories.map(({ slug, name }) => (
          <li key={slug} className="rounded border border-line bg-surface px-4 py-2">
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

async function NewestProducts() {
  return <ProductGrid products={await listProducts({ limit: 4 })} />;
}

export async function NewInCategory({ slug }: { slug: string }) {
  // Both requests start before we wait for the first answer.
  const [categories, products] = await Promise.all([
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
