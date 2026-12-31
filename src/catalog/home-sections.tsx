import { listCategories } from "./categories";
import { ProductGrid } from "./product-grid";
import { listProducts } from "./products";

export async function HomeSections() {
  // Each line waits for the one before it, although none needs its answer.
  const categories = await listCategories();
  const newest = await listProducts({ limit: 4 });
  const knitwear = await listProducts({ category: "knitwear", limit: 4 });

  return (
    <div className="mt-12 space-y-12">
      <section>
        <h2 className="mb-4 text-xl font-semibold">Categories</h2>
        <ul className="flex flex-wrap gap-3">
          {categories.map(({ slug, name }) => (
            <li key={slug} className="rounded border border-line bg-surface px-4 py-2">
              {name}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-4 text-xl font-semibold">New in the shop</h2>
        <ProductGrid products={newest} />
      </section>
      <section>
        <h2 className="mb-4 text-xl font-semibold">New in Knitwear</h2>
        <ProductGrid products={knitwear} />
      </section>
    </div>
  );
}
