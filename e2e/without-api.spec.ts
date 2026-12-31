import { expect, test } from "@playwright/test";

// These tests use a copy of the application that cannot reach the shop API.

test("the home page keeps everything that does not need the shop API", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clothes that last");
  // Next.js has an alert of its own on each page, for screen readers. It has no button.
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(3);
});

test("the product page says that something is wrong, and offers another attempt", async ({
  page,
}) => {
  await page.goto("/products");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Something went wrong");

  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Something went wrong");
});
