import { expect, test } from "@playwright/test";

test("a product has a page with a readable address", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Wool Midi Dress" }).click();

  await expect(page).toHaveURL("/products/wool-midi-dress");
  await expect(page).toHaveTitle("Wool Midi Dress | Shop");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wool Midi Dress");
});

for (const slug of ["no-such-product", "Not%20a%20slug"]) {
  test(`/products/${slug} is not found, and search engines ignore it`, async ({ page }) => {
    await page.goto(`/products/${slug}`);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page does not exist");
    // The status is 200, because the first part of the page was sent before we knew.
    await expect(page.locator('meta[name="robots"][content="noindex"]').first()).toBeAttached();
  });
}

test("the price follows the chosen variant", async ({ page }) => {
  await page.goto("/products/wool-midi-dress");
  await page.getByText("XL", { exact: true }).click();

  await expect(page.getByText("€114.00")).toBeVisible();
});
