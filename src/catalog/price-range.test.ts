import { expect, it } from "vitest";
import { cents } from "@/shared/money";
import { priceRange } from "./price-range";

it.each([
  { prices: [3900], expected: "€39.00" },
  { prices: [3900, 3900], expected: "€39.00" },
  { prices: [4400, 3900], expected: "from €39.00" },
  { prices: [], expected: "Not available" },
])("shows $prices as $expected", ({ prices, expected }) => {
  expect(priceRange(prices.map(cents))).toBe(expected);
});
