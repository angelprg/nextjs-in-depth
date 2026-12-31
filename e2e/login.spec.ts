import { expect, test } from "@playwright/test";
import { createCustomer, logIn } from "./customer";

test("a customer logs in and out", async ({ page, request }) => {
  const customer = await createCustomer(request);
  await page.goto("/");
  await page.getByRole("link", { name: "Log in" }).click();

  await logIn(page, { ...customer, password: "a wrong password" });
  await expect(page.getByRole("main").getByRole("alert")).toContainText("is wrong");
  await expect(page.getByLabel("Email address")).toHaveValue(customer.email);

  await logIn(page, customer);
  await expect(page).toHaveURL("/");
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
});

test("page scripts cannot read the session, and nobody can read the tokens", async ({
  page,
  context,
  request,
}) => {
  const customer = await createCustomer(request);
  await page.goto("/login");
  await logIn(page, customer);
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();

  expect(await page.evaluate(() => document.cookie)).toBe("");
  const [cookie] = await context.cookies();
  expect(cookie).toMatchObject({ name: "session", httpOnly: true, sameSite: "Lax", secure: true });
  // Each JSON Web Token begins with these letters.
  expect(cookie?.value).not.toContain("eyJ");
});

test("a changed cookie is no session", async ({ page, context }) => {
  await context.addCookies([{ name: "session", value: "made-up", url: "http://localhost:3100" }]);
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
});
