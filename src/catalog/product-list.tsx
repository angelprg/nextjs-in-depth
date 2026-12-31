import { priceRange } from "./price-range";
import { listProducts } from "./products";

export async function ProductList() {
  const products = await listProducts();

  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <h2 className="font-medium">{product.name}</h2>
          <p className="text-muted">{priceRange(product.variants.map(({ price }) => price))}</p>
        </li>
      ))}
    </ul>
  );
}
