// Fills an empty shop with products, through the same public API that the staff area
// will use. Run it with `pnpm api:sample-data`. Running it again changes nothing.
import { execFileSync } from "node:child_process";

const API = process.env.SHOP_API_URL ?? "http://localhost:8000";

// An account for this laptop only.
const STAFF = { email: "staff@example.com", password: "staff-password-1" };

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

async function call<Answer>(method: string, path: string, body?: unknown): Promise<Answer> {
  const response = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${method} ${path}: ${String(response.status)} ${await response.text()}`);
  }
  return (await response.json()) as Answer;
}

async function logInAsStaff(): Promise<string> {
  const registration = await fetch(`${API}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(STAFF),
  });
  // 409: the account exists already.
  if (!registration.ok && registration.status !== 409) throw new Error(await registration.text());

  // The API has no endpoint for this on purpose. It is a command on its server.
  const command = ["compose", "exec", "-T", "api", "python", "-m", "shop.make_staff", STAFF.email];
  execFileSync("docker", command);

  const login = await fetch(`${API}/auth/token`, {
    method: "POST",
    body: new URLSearchParams({ username: STAFF.email, password: STAFF.password }),
  });
  if (!login.ok) throw new Error(await login.text());
  return ((await login.json()) as { access_token: string }).access_token;
}

const slugOf = (name: string) => name.toLowerCase().replaceAll(" ", "-");

const existing = await fetch(`${API}/products?limit=1`);
if (((await existing.json()) as { items: unknown[] }).items.length > 0) {
  console.log("The shop already has products.");
  process.exit();
}

const token = await logInAsStaff();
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
