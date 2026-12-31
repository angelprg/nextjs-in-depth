import { type APIRequestContext, expect, type Page, test } from "@playwright/test";
import { createCustomer, fillCart, logIn } from "./customer";
import { stockUp } from "./stock";

const DRESS = { slug: "linen-midi-dress", variant: "Black / M" };

async function goToCheckout(page: Page, request: APIRequestContext, quantity = 1) {
  const customer = await createCustomer(request);
  await fillCart(request, customer, { ...DRESS, quantity });
  await page.goto("/login?next=/cart");
  await logIn(page, customer);
  await page.getByRole("link", { name: "Go to checkout" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Checkout");
  return customer;
}

test("a customer orders, and the cart is empty", async ({ page, request }) => {
  await stockUp(DRESS.slug, DRESS.variant);
  await goToCheckout(page, request, 2);
  await expect(page.getByText("2 × Linen Midi Dress, Black / M")).toBeVisible();

  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Thank you. We have your order.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart", exact: true })).toBeVisible();
});

test("a customer orders a second time", async ({ page, request }) => {
  await stockUp(DRESS.slug, DRESS.variant);
  const customer = await goToCheckout(page, request);
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Thank you. We have your order.")).toBeVisible();

  // Without `page.goto`, because a new page would have forgotten everything.
  await fillCart(request, customer, DRESS);
  await page.getByRole("link", { name: "Cart", exact: true }).click();
  await page.getByRole("button", { name: "One more" }).click();
  await page.getByRole("link", { name: "Go to checkout" }).click();
  await expect(page.getByText("2 × Linen Midi Dress, Black / M")).toBeVisible();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Thank you. We have your order.")).toBeVisible();
});

test("the shop refuses more than it has", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await fillCart(request, customer, { slug: DRESS.slug, variant: "Black / L", quantity: 99 });
  await page.goto("/login?next=/checkout");
  await logIn(page, customer);

  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByText("Somebody was faster.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart (99)" })).toBeVisible();
});
