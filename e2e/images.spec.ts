import { expect, test } from "@playwright/test";

test("pictures arrive in the size that the page shows", async ({ page }) => {
  await page.goto("/products");
  const picture = page.getByRole("list", { name: "Products" }).locator("img").first();

  // The original is 1600 pixels wide, and the card 232. `currentSrc` is what the browser chose.
  await expect
    .poll(() => picture.evaluate((img: HTMLImageElement) => img.currentSrc))
    .toContain("w=256");
});

test("nobody can load other addresses through our server", async ({ request }) => {
  const other = encodeURIComponent("http://127.0.0.1:8000/products");
  const answer = await request.get(`/_next/image?url=${other}&w=256&q=75`);

  expect(answer.status()).toBe(400);
});
