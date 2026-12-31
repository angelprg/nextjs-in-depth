import { NumberField, SelectField } from "@/shared/ui/field";
import { listCategories } from "./categories";
import { FilterFormFrame } from "./filter-form-frame";
import type { Filters } from "./filters";

/** The fields are made on the server. Only the frame around them runs in the browser. */
export async function FilterForm({ filters }: { filters: Filters }) {
  const categories = await listCategories();

  return (
    <FilterFormFrame>
      <SelectField label="Category" name="category" defaultValue={filters.category ?? ""}>
        <option value="">All</option>
        {categories.map(({ slug, name }) => (
          <option key={slug} value={slug}>
            {name}
          </option>
        ))}
      </SelectField>
      <SelectField label="Sort by" name="sort" defaultValue={filters.sort}>
        <option value="newest">Newest</option>
        <option value="oldest">Oldest</option>
        <option value="name">Name</option>
      </SelectField>
      <NumberField label="From €" name="min" min={0} defaultValue={filters.min} />
      <NumberField label="To €" name="max" min={0} defaultValue={filters.max} />
    </FilterFormFrame>
  );
}
