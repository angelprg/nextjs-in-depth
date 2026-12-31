import { expect, test } from "@playwright/test";

test("a visitor finds the products from the home page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "all products" }).click();

  await expect(page).toHaveURL("/products");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Products");

  // This one is part of the sample data.
  const product = page.getByRole("listitem").filter({ hasText: "Wool Midi Dress" });
  await expect(product).toContainText("from €109.00");
});
