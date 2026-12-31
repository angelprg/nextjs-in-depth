import { expect, test } from "@playwright/test";

test("an unknown address leads to a helpful page with the status 404", async ({ page }) => {
  const response = await page.goto("/no-such-page");

  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle("Page not found | Shop");
  await page.getByRole("link", { name: "all products" }).click();
  await expect(page).toHaveURL("/products");
});
