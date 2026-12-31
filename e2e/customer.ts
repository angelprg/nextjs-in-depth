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

/** Puts pieces into the cart of a customer without our website. */
export async function fillCart(
  request: APIRequestContext,
  { email, password }: Customer,
  { slug, variant, quantity = 1 }: { slug: string; variant: string; quantity?: number },
) {
  const login = await request.post(`${SHOP_API}/auth/token`, {
    form: { username: email, password },
  });
  const { access_token: token } = (await login.json()) as { access_token: string };
  const found = await request.get(`${SHOP_API}/products/by-slug/${slug}`);
  const { variants } = (await found.json()) as { variants: { id: string; name: string }[] };

  const response = await request.post(`${SHOP_API}/cart/items`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { variant_id: variants.find(({ name }) => name === variant)?.id, quantity },
  });
  if (!response.ok()) throw new Error(await response.text());
}
