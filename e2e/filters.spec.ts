import { expect, test } from "@playwright/test";

const products = '[aria-label="Products"] > li';

test("filters are part of the address and survive a reload", async ({ page }) => {
  await page.goto("/products");
  await page.getByLabel("Category").selectOption("Shirts");
  await page.getByLabel("To €").fill("50");
  await page.getByRole("button", { name: "Apply" }).click();

  // Cotton is the only material below 50 euros, and there are three kinds of shirts.
  await expect(page.locator(products)).toHaveCount(3);
  expect(new URL(page.url()).searchParams.get("category")).toBe("shirts");

  await page.reload();
  await expect(page.locator(products)).toHaveCount(3);
  await expect(page.getByLabel("To €")).toHaveValue("50");
});

test("the address of the next page shows other products", async ({ page }) => {
  await page.goto("/products?sort=name");
  await expect(page.locator(products).first()).toContainText("Cotton Blazer");

  const next = await page.getByRole("link", { name: "Show more" }).getAttribute("href");
  await page.goto(next ?? "");
  await expect(page.getByRole("link", { name: "To the beginning" })).toBeVisible();
  await expect(page.getByText("Cotton Blazer")).toHaveCount(0);
});

test("nonsense in the address leads to the plain list", async ({ page }) => {
  await page.goto("/products?sort=cheapest&min=lots&category=%3F&cursor=broken");
  await expect(page.locator(products)).toHaveCount(12);
});
