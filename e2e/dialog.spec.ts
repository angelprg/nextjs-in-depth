import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/products/wool-midi-dress");
  await page.getByRole("button", { name: "Find your size" }).click();
  await expect(page.getByRole("dialog", { name: "Find your size" })).toBeVisible();
});

test("the dialog finds a size and chooses it", async ({ page }) => {
  await page.getByLabel("Your chest in cm").fill("100");
  await page.getByRole("button", { name: "Choose M" }).click();

  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("radio", { name: "M", exact: true })).toBeChecked();
});

test("Escape closes it, and the focus returns to the button", async ({ page }) => {
  await page.keyboard.press("Escape");

  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("button", { name: "Find your size" })).toBeFocused();

  // If only the browser had closed it, React would still think that it is open.
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("a click beside the dialog closes it", async ({ page }) => {
  await page.getByRole("dialog").getByLabel("Your chest in cm").click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.mouse.click(5, 5);
  await expect(page.getByRole("dialog")).toBeHidden();
});
