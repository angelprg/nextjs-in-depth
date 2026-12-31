import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of [
  "/",
  "/products",
  "/search",
  "/products/wool-midi-dress",
  "/size-guide",
  "/register",
  "/login",
]) {
  test(`axe finds no problems on ${path}`, async ({ page }) => {
    await page.goto(path);
    // Parts of the page may still be on their way. We want to check the finished one.
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/^Loading/)).toHaveCount(0);

    const { violations } = await new AxeBuilder({ page }).analyze();

    // Only the parts that help to find the mistake. The full report is very long.
    expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((n) => n.html) }))).toEqual(
      [],
    );
  });
}
