import { listCategories } from "./categories";
import { FilterFormFrame } from "./filter-form-frame";
import type { Filters } from "./filters";

const FIELD = "mt-1 block h-11 w-full rounded border border-muted bg-surface px-3";

/** The fields are made on the server. Only the frame around them runs in the browser. */
export async function FilterForm({ filters }: { filters: Filters }) {
  const categories = await listCategories();

  return (
    <FilterFormFrame>
      <label>
        Category
        <select name="category" defaultValue={filters.category ?? ""} className={FIELD}>
          <option value="">All</option>
          {categories.map(({ slug, name }) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Sort by
        <select name="sort" defaultValue={filters.sort} className={FIELD}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="name">Name</option>
        </select>
      </label>
      <label>
        From €
        <input type="number" name="min" min={0} defaultValue={filters.min} className={FIELD} />
      </label>
      <label>
        To €
        <input type="number" name="max" min={0} defaultValue={filters.max} className={FIELD} />
      </label>
    </FilterFormFrame>
  );
}
