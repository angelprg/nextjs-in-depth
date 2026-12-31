import { expect, test } from "@playwright/test";
import { stockUp } from "./stock";

const DRESS = { slug: "linen-midi-dress", variant: "Navy / XL" };

// Both tests set the same number, so they must not run at the same time.
test.describe.configure({ mode: "serial" });

test("the number changes while the page is open", async ({ page }) => {
  await stockUp(DRESS.slug, DRESS.variant, 2);
  await page.clock.install();
  await page.goto(`/products/${DRESS.slug}`);
  await page.getByText("Navy", { exact: true }).click();
  await page.getByText("XL", { exact: true }).click();
  await expect(page.getByText("Only 2 left")).toBeVisible();

  await stockUp(DRESS.slug, DRESS.variant, 0);
  await page.clock.runFor(10_000);
  await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
});

test("the number is there from the beginning, without a request", async ({ page }) => {
  await stockUp(DRESS.slug, DRESS.variant, 3);
  // The browser cannot ask. What it knows has come with the page.
  await page.route("**/api/stock/**", (route) => route.abort());
  await page.goto(`/products/${DRESS.slug}`);
  await page.getByText("Navy", { exact: true }).click();
  await page.getByText("XL", { exact: true }).click();
  await expect(page.getByText("Only 3 left")).toBeVisible();
});
