import { expect, test } from "@playwright/test";

test("the frame of the product page is sent before the products", async ({ request }) => {
  // The whole answer as text, in the order in which it was sent.
  const html = await (await request.get("/products")).text();

  const title = html.indexOf("Products</h1>");
  const placeholder = html.indexOf("Loading products");
  const product = html.indexOf("Wool Midi Dress");

  expect(title).toBeGreaterThan(-1);
  expect(placeholder).toBeGreaterThan(title);
  expect(product).toBeGreaterThan(placeholder);
});
