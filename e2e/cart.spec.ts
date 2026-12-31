import { expect, test } from "@playwright/test";
import { createCustomer, fillCart, logIn } from "./customer";

const DRESS = { slug: "wool-midi-dress", variant: "Sand / M" };

test("a customer sees the cart and its total, also in the header", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await fillCart(request, customer, { ...DRESS, quantity: 2 });

  await page.goto("/login?next=/cart");
  await logIn(page, customer);

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cart");
  await expect(page.getByRole("main").getByRole("listitem")).toContainText("2 × €109.00");
  await expect(page.getByText("Total €218.00")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart (2)" })).toBeVisible();
});

test("the cart says when the shop has fewer pieces", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await fillCart(request, customer, { ...DRESS, quantity: 99 });

  await page.goto("/login?next=/cart");
  await logIn(page, customer);
  await expect(page.getByText(/^Only \d+ left$/)).toBeVisible();
});
