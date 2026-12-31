import { ProductGrid } from "./product-grid";
import { listProducts } from "./products";

export async function ProductList() {
  return <ProductGrid products={await listProducts()} />;
}
