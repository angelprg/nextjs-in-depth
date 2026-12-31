import { expect, test } from "@playwright/test";
import { createCustomer, logIn } from "./customer";

test("the account page asks for a login, and then continues", async ({ page, request }) => {
  const customer = await createCustomer(request);

  await page.goto("/account");
  await expect(page).toHaveURL("/login?next=%2Faccount");
  await logIn(page, customer);

  await expect(page).toHaveURL("/account");
  await expect(page.getByText(customer.email)).toBeVisible();
});

test("nobody gets sent to another website after the login", async ({ page, request }) => {
  await page.goto("/login?next=//evil.example/login");
  await logIn(page, await createCustomer(request));

  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
  await expect(page).toHaveURL("/");
});

test("the answer for strangers contains nothing private", async ({ request }) => {
  const answer = await request.get("/account");
  expect(await answer.text()).not.toContain("Customer since");
});
