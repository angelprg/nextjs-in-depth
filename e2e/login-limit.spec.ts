import { type Browser, expect, test } from "@playwright/test";
import { createCustomer, logIn } from "./customer";

/** Somebody somewhere else. A server in front of the shop would add this header. */
async function visitorFrom(browser: Browser, address: string) {
  const context = await browser.newContext({ extraHTTPHeaders: { "X-Forwarded-For": address } });
  return context.newPage();
}

// TODO: step 41 repairs this.
test.fail("a stranger cannot lock the owner out of an account", async ({ browser, request }) => {
  const customer = await createCustomer(request);

  const stranger = await visitorFrom(browser, "203.0.113.7");
  await stranger.goto("/login");
  // The shop API allows five attempts in 15 minutes.
  for (let attempt = 1; attempt <= 6; attempt++) {
    // The message of the last attempt is still there, so wait for the answer to this one.
    const answer = stranger.waitForResponse((response) => response.request().method() === "POST");
    await logIn(stranger, { ...customer, password: `guess number ${String(attempt)}` });
    await answer;
    // React empties the form a moment later, together with what we would have typed by then.
    await expect(stranger.getByRole("button", { name: "Log in" })).toBeEnabled();
  }
  await expect(stranger.getByText("Too many attempts")).toBeVisible();

  const owner = await visitorFrom(browser, "198.51.100.4");
  await owner.goto("/login");
  await logIn(owner, customer);
  await expect(owner.getByRole("button", { name: "Log out" })).toBeVisible();
});
