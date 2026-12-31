import { expect, test } from "@playwright/test";

test("a visitor finds a product by its words", async ({ page }) => {
  await page.goto("/search");
  await page.getByRole("searchbox").pressSequentially("wool cardigan");
  await page.getByRole("link", { name: "Wool Cardigan" }).click();

  await expect(page).toHaveURL("/products/wool-cardigan");
});
