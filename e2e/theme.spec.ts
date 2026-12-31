import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const background = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const DARK = "rgb(22, 22, 20)";

test("the page follows the device, also without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: "dark", javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3100/size-guide");

  await expect(page.locator("body")).toHaveCSS("background-color", DARK);
  await context.close();
});

test("a choice is kept, and reaches other windows", async ({ page, context }) => {
  await page.goto("/size-guide");
  const other = await context.newPage();
  await other.goto("/size-guide");
  await other.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "Colours" }).click();
  await page.getByRole("menuitemradio", { name: "Dark" }).click();

  await expect.poll(() => background(page)).toBe(DARK);
  await expect.poll(() => background(other)).toBe(DARK);
  await page.reload();
  await page.getByRole("button", { name: "Colours" }).click();
  await expect(page.getByRole("menuitemradio", { name: "Dark" })).toBeChecked();
});

test("the first picture already has the chosen colours", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "dark");
  });
  // No script file arrives, so React cannot repair anything later.
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/size-guide");

  expect(await background(page)).toBe(DARK);
});

test("axe finds no problems in the dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/products/wool-midi-dress");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((n) => n.html) }))).toEqual([]);
});
