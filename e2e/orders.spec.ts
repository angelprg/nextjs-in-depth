import { expect, test } from "@playwright/test";
import { createCustomer, fillCart, logIn, placeOrder } from "./customer";
import { decide } from "./decide";
import { stockUp } from "./stock";

const DRESS = { slug: "linen-midi-dress", variant: "Navy / M" };

test("a customer finds an order, and sees what the shop has decided", async ({ page, request }) => {
  await stockUp(DRESS.slug, DRESS.variant);
  const customer = await createCustomer(request);
  await fillCart(request, customer, DRESS);
  const id = await placeOrder(request, customer);

  await page.goto("/login?next=/account");
  await logIn(page, customer);
  await page.getByRole("link", { name: "Your orders" }).click();
  await expect(page.getByText("Waiting for the shop")).toBeVisible();
  await page.getByRole("link", { name: /^Order from/ }).click();
  await expect(page.getByText("1 × Linen Midi Dress, Navy / M")).toBeVisible();

  // Without a reload.
  await decide(id, "confirm");
  await expect(page.getByText("The shop has accepted your order.")).toBeVisible();
});

test("nobody sees the order of somebody else", async ({ page, request }) => {
  await stockUp(DRESS.slug, DRESS.variant);
  const customer = await createCustomer(request);
  await fillCart(request, customer, DRESS);
  const id = await placeOrder(request, customer);

  await page.goto(`/login?next=/orders/${id}`);
  await logIn(page, await createCustomer(request));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page does not exist");
});

test("the page keeps listening after an answer that failed", async ({ page, request }) => {
  await stockUp(DRESS.slug, DRESS.variant);
  const customer = await createCustomer(request);
  await fillCart(request, customer, DRESS);
  const id = await placeOrder(request, customer);

  const isAsked = page.waitForResponse("**/events");
  await page.route("**/events", (route) => route.fulfill({ status: 502 }), { times: 1 });
  await page.goto(`/login?next=/orders/${id}`);
  await logIn(page, customer);
  expect((await isAsked).status()).toBe(502);

  await decide(id, "cancel");
  await expect(page.getByText("The shop could not accept your order.")).toBeVisible({
    timeout: 10_000,
  });
});
