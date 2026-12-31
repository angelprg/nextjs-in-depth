import { expect, test } from "@playwright/test";
import { createCustomer, fillCart, logIn } from "./customer";

const DRESS = { slug: "wool-midi-dress", variant: "Sand / M" };

test("a customer sees the cart and its total, also in the header", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await fillCart(request, customer, { ...DRESS, quantity: 2 });

  await page.goto("/login?next=/cart");
  await logIn(page, customer);

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cart");
  await expect(page.getByRole("main").getByRole("listitem")).toContainText("€109.00 each");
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

test("a customer puts a product into the cart, and changes the quantity", async ({
  page,
  request,
}) => {
  await page.goto(`/login?next=/products/${DRESS.slug}`);
  await logIn(page, await createCustomer(request));

  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("Please choose a size first.")).toBeVisible();
  await page.getByText("M", { exact: true }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("In your cart.")).toBeVisible();

  await page.getByRole("link", { name: "Cart (1)" }).click();
  await page.getByRole("button", { name: "One more" }).click();
  await expect(page.getByText("Total €218.00")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart (2)" })).toBeVisible();

  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
});

test("the cart does not take more than 99 pieces", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await fillCart(request, customer, { ...DRESS, quantity: 99 });
  await page.goto("/login?next=/cart");
  await logIn(page, customer);

  await page.getByRole("button", { name: "One more" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cart (99)" })).toBeVisible();
});

test("a visitor has a cart, and takes it into the account", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await fillCart(request, customer, { ...DRESS, variant: "Sand / L" });

  await page.goto(`/products/${DRESS.slug}`);
  await page.getByText("M", { exact: true }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("In your cart.")).toBeVisible();
  await page.getByRole("link", { name: "Cart (1)" }).click();
  await page.getByRole("button", { name: "One more" }).click();
  await expect(page.getByRole("link", { name: "Cart (2)" })).toBeVisible();
  await expect(page.getByText("Total €218.00")).toBeVisible();

  await page.goto("/login?next=/cart");
  await logIn(page, customer);
  await expect(page.getByRole("link", { name: "Cart (3)" })).toBeVisible();
  // Now it belongs to the account, and not to everybody who uses this browser.
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("link", { name: "Cart", exact: true })).toBeVisible();
});

test("a cookie with nonsense is an empty cart", async ({ page, context }) => {
  const value = JSON.stringify([{ variantId: "1", slug: "x", quantity: -5 }]);
  await context.addCookies([{ name: "cart", value, url: "http://localhost:3100" }]);
  await page.goto("/cart");
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
});

test("the cart reacts before the shop has answered", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await fillCart(request, customer, DRESS);
  await page.goto("/login?next=/cart");
  await logIn(page, customer);
  await expect(page.getByText("Total €109.00")).toBeVisible();

  // Holds the requests back, until the test opens the gate.
  const gate = Promise.withResolvers<undefined>();
  await page.route("**/cart", async (route) => {
    await gate.promise;
    await route.continue();
  });
  const more = page.getByRole("button", { name: "One more" });
  await more.click();
  await more.click();
  await expect(page.getByText("Total €327.00")).toBeVisible();

  gate.resolve(undefined);
  // The number in the header comes from the shop API.
  await expect(page.getByRole("link", { name: "Cart (3)" })).toBeVisible();
  await expect(page.getByText("Total €327.00")).toBeVisible();
});

test("the cart goes back if the change did not arrive", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await fillCart(request, customer, DRESS);
  await page.goto("/login?next=/cart");
  await logIn(page, customer);
  await expect(page.getByText("Total €109.00")).toBeVisible();

  await page.route("**/cart", (route) => route.abort());
  await page.getByRole("button", { name: "Remove" }).click();

  await expect(page.getByText("Nothing has changed.")).toBeVisible();
  await expect(page.getByText("Total €109.00")).toBeVisible();
});

test("a cart that did not move at the login moves with the next change", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/login?next=/products/wool-midi-dress");
  await logIn(page, await createCustomer(request));
  await expect(page).toHaveURL("/products/wool-midi-dress");

  // As if the shop API had not answered during the login: the cookie is still there.
  const found = await request.get("http://localhost:8000/products/by-slug/linen-midi-dress");
  const { variants } = (await found.json()) as { variants: { id: string }[] };
  const left = [{ variantId: variants[0]?.id, slug: "linen-midi-dress", quantity: 2 }];
  const value = encodeURIComponent(JSON.stringify(left));
  await context.addCookies([{ name: "cart", value, url: "http://localhost:3100" }]);

  await page.getByText("M", { exact: true }).click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("link", { name: "Cart (3)" })).toBeVisible();
});
