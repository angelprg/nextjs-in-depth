import type { APIRequestContext, Page } from "@playwright/test";

const SHOP_API = "http://localhost:8000";

export interface Customer {
  email: string;
  password: string;
}

/** Each test has a customer of its own, so that tests can run at the same time. */
export async function createCustomer(request: APIRequestContext): Promise<Customer> {
  const customer = { email: `${crypto.randomUUID()}@example.com`, password: "a long password" };
  const response = await request.post(`${SHOP_API}/users`, { data: customer });
  if (!response.ok()) throw new Error(await response.text());
  return customer;
}

/** Fills in the form of the login page, on which `page` has to be. */
export async function logIn(page: Page, { email, password }: Customer) {
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("main").getByRole("button", { name: "Log in" }).click();
}
