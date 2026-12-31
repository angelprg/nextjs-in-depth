import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/", "/products", "/size-guide"]) {
  test(`axe finds no problems on ${path}`, async ({ page }) => {
    await page.goto(path);

    const { violations } = await new AxeBuilder({ page }).analyze();

    // Only the parts that help to find the mistake. The full report is very long.
    expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((n) => n.html) }))).toEqual(
      [],
    );
  });
}
