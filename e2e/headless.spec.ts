import { expect, test } from "@playwright/test";

test("the menu works with the keyboard", async ({ page }) => {
  await page.goto("/products/wool-midi-dress");
  const share = page.getByRole("button", { name: "Share" });
  await share.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Copy the link" })).toBeFocused();

  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Send by email" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(share).toBeFocused();
});

test("the menu copies the address", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/products/wool-midi-dress");
  await page.getByRole("button", { name: "Share" }).click();
  await page.getByRole("menuitem", { name: "Copy the link" }).click();

  await expect(page.getByText("Link copied.")).toBeVisible();
  await expect(page.getByRole("menu")).toBeHidden();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());
});

test("the header leads to a product without the mouse", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Go to a product" }).pressSequentially("cardigan");
  await expect(page.getByRole("option")).toHaveCount(3);

  await page.keyboard.press("ArrowDown");
  const chosen = await page.getByRole("option", { selected: true }).textContent();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Cardigan/);
  expect(chosen).toContain(await page.getByRole("heading", { level: 1 }).textContent());
  await expect(page.getByRole("combobox")).toHaveValue("");
});
