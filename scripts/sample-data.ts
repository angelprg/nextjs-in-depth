// Fills an empty shop with products, through the same public API that the staff area
// will use. Run it with `pnpm api:sample-data`. Running it again changes nothing.
import { API, logInAsStaff } from "./staff.ts";

const MATERIALS = [
  { name: "Cotton", price: 0, text: "Soft organic cotton that gets better with each wash." },
  { name: "Linen", price: 1500, text: "Washed linen, light enough for the hottest days." },
  { name: "Wool", price: 3000, text: "Fine merino wool that keeps you warm and does not itch." },
];

const CATEGORIES = [
  { name: "Shirts", price: 3900, items: ["T-Shirt", "Oxford Shirt", "Polo Shirt"] },
  { name: "Knitwear", price: 5900, items: ["Crew Neck Jumper", "Cardigan", "Turtleneck"] },
  { name: "Trousers", price: 6900, items: ["Chinos", "Drawstring Trousers", "Shorts"] },
  { name: "Jackets", price: 11900, items: ["Overshirt", "Blazer", "Bomber Jacket"] },
  { name: "Dresses", price: 7900, items: ["Shirt Dress", "Wrap Dress", "Midi Dress"] },
];

const COLOURS = ["Navy", "Sand", "Olive", "Black", "White"];
const SIZES = ["S", "M", "L", "XL"];

const slugOf = (name: string) => name.toLowerCase().replaceAll(" ", "-");

const existing = await fetch(`${API}/products?limit=1`);
if (((await existing.json()) as { items: unknown[] }).items.length > 0) {
  console.log("The shop already has products.");
  process.exit();
}

const call = await logInAsStaff();
let count = 0;

for (const category of CATEGORIES) {
  const { id: category_id } = await call<{ id: string }>("POST", "/categories", {
    name: category.name,
    slug: slugOf(category.name),
  });

  for (const item of category.items) {
    for (const material of MATERIALS) {
      const name = `${material.name} ${item}`;
      const product = await call<{ id: string }>("POST", "/products", {
        name,
        slug: slugOf(name),
        description: material.text,
        category_id,
      });

      // Two colours for each product. The numbers follow from its position, so everybody
      // gets the same shop. Some variants are sold out, and some nearly.
      for (const offset of [0, 2]) {
        const colour = COLOURS[(count + offset) % COLOURS.length] ?? "Navy";
        for (const [index, size] of SIZES.entries()) {
          const variant = await call<{ id: string }>("POST", `/products/${product.id}/variants`, {
            sku: `${slugOf(name)}-${colour}-${size}`.toUpperCase(),
            name: `${colour} / ${size}`,
            price_minor: category.price + material.price + (size === "XL" ? 500 : 0),
          });
          await call("PUT", `/stock/${variant.id}`, { on_hand: ((count + index) * 7) % 25 });
        }
      }
      count += 1;
    }
  }
}

console.log(`Created ${String(count)} products.`);
