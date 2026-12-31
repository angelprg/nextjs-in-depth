import { expect, type Page, test } from "@playwright/test";

const newAddress = () => `${crypto.randomUUID()}@example.com`;

async function register(page: Page, email: string, password: string) {
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
}

test("a visitor creates an account", async ({ page }) => {
  await page.goto("/register");

  await register(page, "ana", "a long password");
  const email = page.getByLabel("Email address");
  await expect(email).toHaveAccessibleDescription("Write an address such as ana@example.com.");
  await expect(email).toBeFocused();
  await expect(email).toHaveValue("ana");

  await register(page, newAddress(), "a long password");
  await expect(page.getByRole("status")).toContainText("is ready");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the form works as well, with all messages", async ({ page }) => {
    const address = newAddress();
    await page.goto("/register");

    await register(page, address, "short");
    await expect(page.getByText("Use at least 12 characters.")).toBeVisible();
    await expect(page.getByLabel("Email address")).toHaveValue(address);

    await register(page, address, "a long password");
    await expect(page.getByText("is ready")).toBeVisible();

    await page.goto("/register");
    await register(page, address, "a long password");
    await expect(page.getByText("already an account")).toBeVisible();
  });
});
