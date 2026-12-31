import { expect, type Page, test } from "@playwright/test";

const items = (page: Page) => page.getByRole("list", { name: "Products" }).getByRole("listitem");
const toTheEnd = (page: Page) => page.getByRole("contentinfo").scrollIntoViewIfNeeded();

test("the list continues by itself, and then lets visitors reach the footer", async ({ page }) => {
  await page.goto("/products");
  await expect(items(page)).toHaveCount(12);
  await toTheEnd(page);
  await expect(items(page)).toHaveCount(24);
  await toTheEnd(page);
  await expect(items(page)).toHaveCount(36);

  await toTheEnd(page);
  await expect(page.getByRole("contentinfo")).toBeInViewport();
  await page.getByRole("link", { name: "Show more" }).click();
  // The sample data has 45 products, so this was the last page.
  await expect(items(page)).toHaveCount(45);
  await expect(page.getByRole("link", { name: "Show more" })).toHaveCount(0);
});

test("the way back leads to the same place", async ({ page }) => {
  await page.goto("/products");
  await toTheEnd(page);
  await expect(items(page)).toHaveCount(24);
  const card = items(page).nth(20);
  await card.getByRole("link").first().click();
  await expect(page).toHaveURL(/\/products\/./);

  await page.goBack();
  await expect(card).toBeInViewport();
});

test("a page that did not arrive can be asked for again", async ({ page }) => {
  await page.route("**/api/products**", (route) => route.abort());
  await page.goto("/products");
  await toTheEnd(page);
  await expect(page.getByText("We could not load more products.")).toBeVisible({ timeout: 15_000 });

  await page.unroute("**/api/products**");
  await page.getByRole("link", { name: "Show more" }).click();
  await expect(items(page)).toHaveCount(24);
});
