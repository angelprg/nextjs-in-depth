import { expect, test } from "@playwright/test";
import { createCustomer, logIn } from "./customer";

/** On this server, each access token is too old. Cookies are the same for all ports. */
const ACCOUNT = "http://localhost:3102/account";

test("a session outlives its access token", async ({ page, context, request }) => {
  const customer = await createCustomer(request);
  await page.goto("/login?next=/account");
  await logIn(page, customer);
  await expect(page.getByText(customer.email)).toBeVisible();

  for (let visit = 1; visit <= 3; visit++) {
    const answer = await context.request.get(ACCOUNT);
    expect(await answer.text()).toContain(customer.email);
  }
});

test("a copy of the cookie is worth nothing after logging out", async ({
  page,
  context,
  request,
}) => {
  await page.goto("/login?next=/account");
  await logIn(page, await createCustomer(request));
  await expect(page).toHaveURL("/account");
  const [copy] = await context.cookies();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();

  // Somebody has a copy of the cookie from before.
  if (copy) await context.addCookies([copy]);
  const answer = await context.request.get(ACCOUNT);

  expect(await answer.text()).toContain("url=/login?next=%2Faccount");
});

test("a browser that sends several requests at once stays logged in", async ({
  page,
  context,
  request,
}) => {
  const customer = await createCustomer(request);
  await page.goto("/login?next=/account");
  await logIn(page, customer);
  await expect(page.getByText(customer.email)).toBeVisible();

  // Like three tabs that are opened again in the morning. Several rounds, because the shop
  // API gives the same access token twice within a second, which once confused us.
  for (let round = 1; round <= 5; round++) {
    const answers = await Promise.all([1, 2, 3].map(() => context.request.get(ACCOUNT)));
    for (const answer of answers) expect(await answer.text()).toContain(customer.email);
  }
});
