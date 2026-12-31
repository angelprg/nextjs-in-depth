import { describe, expect, it } from "vitest";

import { findSize, sizes } from "./sizes";

describe("findSize", () => {
  // The same test for each row of the table.
  it.each([
    { chest: 88, expected: "S" },
    { chest: 95, expected: "S" },
    { chest: 95.5, expected: "M" },
    { chest: 96, expected: "M" },
    { chest: 119, expected: "XL" },
  ])("finds $expected for $chest cm", ({ chest, expected }) => {
    expect(findSize(sizes, chest)?.name).toBe(expected);
  });

  it.each([87, 120])("finds nothing for %d cm", (chest) => {
    expect(findSize(sizes, chest)).toBeUndefined();
  });
});

describe("sizes", () => {
  it("leaves no gap between one size and the next", () => {
    for (const [index, size] of sizes.entries()) {
      const next = sizes[index + 1];
      if (next) expect(next.from).toBe(size.to + 1);
    }
  });
});
