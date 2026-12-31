import { type Browser, expect, test } from "@playwright/test";
import { createCustomer, type Customer, logIn } from "./customer";

/** Somebody somewhere else. A server in front of the shop would add this header. */
async function visitorFrom(browser: Browser, address: string) {
  const context = await browser.newContext({ extraHTTPHeaders: { "X-Forwarded-For": address } });
  return context.newPage();
}

/** Tries wrong passwords until the shop API stops it. It allows five in 15 minutes. */
async function failFrom(browser: Browser, customer: Customer, address: string) {
  const stranger = await visitorFrom(browser, address);
  await stranger.goto("/login");
  for (let attempt = 1; attempt <= 6; attempt++) {
    // The message of the last attempt is still there, so wait for the answer to this one.
    const answer = stranger.waitForResponse((response) => response.request().method() === "POST");
    await logIn(stranger, { ...customer, password: `guess number ${String(attempt)}` });
    await answer;
    // React empties the form a moment later, together with what we would have typed by then.
    await expect(stranger.getByRole("button", { name: "Log in" })).toBeEnabled();
  }
  await expect(stranger.getByText("Too many attempts")).toBeVisible();
}

test("a stranger cannot lock the owner out of an account", async ({ browser, request }) => {
  const customer = await createCustomer(request);

  await failFrom(browser, customer, "203.0.113.7");

  const owner = await visitorFrom(browser, "198.51.100.4");
  await owner.goto("/login");
  await logIn(owner, customer);
  await expect(owner.getByRole("button", { name: "Log out" })).toBeVisible();
});

test("a visitor cannot escape the limit with a header", async ({ browser, request }) => {
  const customer = await createCustomer(request);
  await failFrom(browser, customer, "192.0.2.1, 203.0.113.8");

  // The first address was sent by the visitor. Only the last one was added by our server.
  const again = await visitorFrom(browser, "192.0.2.2, 203.0.113.8");
  await again.goto("/login");
  await logIn(again, customer);
  await expect(again.getByText("Too many attempts")).toBeVisible();
});
