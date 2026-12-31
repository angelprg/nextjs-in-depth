import { expect, test } from "@playwright/test";

const PRODUCT = "/products/wool-midi-dress";

test("a picture opens above the product, and has an address", async ({ page }) => {
  await page.goto(PRODUCT);
  await page.getByText("XL", { exact: true }).click();
  await page.getByRole("link", { name: "Wool Midi Dress", exact: true }).click();

  const dialog = page.getByRole("dialog", { name: "Pictures" });
  await expect(dialog.getByText("picture 1 of 2")).toBeVisible();
  await expect(page).toHaveURL(`${PRODUCT}/photos/1`);

  await dialog.getByRole("link", { name: "Next picture" }).click();
  await expect(dialog.getByText("picture 2 of 2")).toBeVisible();

  // One step back, although two pictures were open. The chosen size is still there.
  await page.goBack();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(PRODUCT);
  await expect(page.getByRole("radio", { name: "XL" })).toBeChecked();
});

test("Escape closes the picture and brings the address back", async ({ page }) => {
  await page.goto(PRODUCT);
  await page.getByRole("link", { name: "picture 2" }).click();
  await expect(page.getByText("picture 2 of 2")).toBeVisible();
  await page.keyboard.press("Escape");

  await expect(page).toHaveURL(PRODUCT);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the same address is a page for whoever opens it directly", async ({ page }) => {
  await page.goto(`${PRODUCT}/photos/2`);

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pictures");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByText("picture 2 of 2")).toBeVisible();
  await page.getByRole("link", { name: "To the product" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wool Midi Dress");
});

test("there is no picture 99", async ({ page }) => {
  await page.goto(`${PRODUCT}/photos/99`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page does not exist");
});
